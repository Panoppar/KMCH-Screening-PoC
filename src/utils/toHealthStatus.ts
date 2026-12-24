// Adapter: engine output (buildPatientSummary) -> HealthStatusPanel data.
// DISPLAY ONLY. Tone/text/readings come from patientSummary.ts unchanged;
// this file only regroups them for the wheel + cards. No thresholds here.

import { buildPatientSummary, type SummaryRow, type Tone } from 'kmch-screening-engine/utils/patientSummary';
import type { CarePlan, ScreeningFormData } from 'kmch-screening-engine/types/screening';
import type {
  DomainIconKey,
  DomainState,
  DomainSubItem,
  HealthDomain,
  HealthStatusData,
  RecipientProfile,
} from '../components/results/status/types';

type Lang = 'th' | 'en';

/** good -> ✓ · watch/act -> ! · info (not assessed / incomplete) -> ? */
const TONE_TO_STATE: Record<Tone, DomainState> = {
  good: 'good',
  watch: 'attn',
  act: 'attn',
  info: 'none',
};

const ICON_BY_KEY: Record<string, DomainIconKey> = {
  glucose: 'sugar',
  bp: 'bp',
  hr: 'hr',
  complication: 'complication',
  adl: 'adl',
  support: 'caregiver',
  medicines: 'meds',
  selfcare: 'selfcare',
  memory: 'memory',
  mood: 'mood',
  weight: 'weight',
  smoking: 'smoking',
  alcohol: 'alcohol',
};

/** Placeholder shown on the card when a measurement is still missing. */
const EMPTY_READING: Record<string, { big: string; unit: string }> = {
  glucose: { big: '—', unit: 'ตรวจที่ รพ.' },
  bp: { big: '—/—', unit: 'วัดที่จุดคัดกรอง' },
};

/** "BMI 28.2" -> {big:"28.2", unit:"BMI"} · "128 mg/dL" -> {big:"128", unit:"mg/dL"} */
function splitReading(reading?: string): { big?: string; unit?: string } {
  if (!reading) return {};
  const lead = reading.match(/^([A-Za-z][A-Za-z0-9]*)\s+(.+)$/);
  if (lead) return { big: lead[2], unit: lead[1] };
  const [big, ...rest] = reading.split(/\s+/);
  return { big, unit: rest.join(' ') || undefined };
}

const HELP_TEXT: Record<string, string> = { always: 'ประจำ', sometimes: 'บางเวลา', none: 'ไม่มี' };

/**
 * Sub-items built only from fields the engine already exposes.
 * Add more rows here as the form grows; keep them as facts (state 'info')
 * unless the engine itself gives a judgement.
 */
function buildSubs(row: SummaryRow, plan: CarePlan, data: ScreeningFormData): DomainSubItem[] {
  const s = plan.signals;
  const st = TONE_TO_STATE[row.tone];
  switch (row.key) {
    case 'glucose': {
      const subs: DomainSubItem[] = [
        s.fbs != null
          ? { label: 'น้ำตาลหลังงดอาหาร', value: `${s.fbs} mg/dL`, state: st }
          : { label: 'น้ำตาลหลังงดอาหาร', value: 'ยังไม่มีผล', state: 'none', note: 'งดอาหาร 8 ชม. แล้วเจาะเลือดที่ รพ. ผลจะขึ้นในหน้านี้' },
      ];
      if (data.lastHba1cPercent != null) subs.push({ label: 'HbA1c ล่าสุด', value: `${data.lastHba1cPercent}%`, state: 'info' });
      subs.push({ label: 'แจ้งว่าเป็นเบาหวาน', value: data.chronicConditions.includes('diabetes') ? 'ใช่' : 'ไม่', state: 'info' });
      return subs;
    }
    case 'bp':
      return [
        s.sbp != null && s.dbp != null
          ? { label: 'ความดันวันนี้', value: `${s.sbp}/${s.dbp} mmHg`, state: st }
          : { label: 'ความดันวันนี้', value: 'ยังไม่ได้วัด', state: 'none', note: 'วัดได้ที่จุดคัดกรองเมื่อมาโรงพยาบาล' },
      ];
    case 'hr':
      return data.lastHr != null ? [{ label: 'ชีพจรล่าสุด', value: `${data.lastHr} bpm`, state: st }] : [];
    case 'weight':
      return s.bmi != null ? [{ label: 'BMI', value: s.bmi.toFixed(1), state: st, note: 'คำนวณจากน้ำหนักและส่วนสูงที่กรอก' }] : [];
    case 'medicines':
      return data.medCount != null ? [{ label: 'ยาที่ใช้ประจำ', value: `${data.medCount} รายการ`, state: st, note: 'รวมสมุนไพรและอาหารเสริมที่กินทุกวัน' }] : [];
    case 'support':
      return data.helpWhenSick ? [{ label: 'คนช่วยเมื่อป่วย', value: HELP_TEXT[data.helpWhenSick] ?? '—', state: st }] : [];
    case 'selfcare':
      return [{ label: 'ทำได้เองหรือไม่', value: data.selfcareAbility === 'can' ? 'ทำได้' : 'ยังไม่มั่นใจ', state: st }];
    case 'smoking':
      return [{ label: 'สูบบุหรี่', value: 'ยังสูบ', state: st, note: 'สายด่วนเลิกบุหรี่ 1600 โทรปรึกษาฟรี' }];
    case 'mood':
      return [{ label: 'คำถามอารมณ์', value: row.tone === 'good' ? 'เรียบร้อย' : 'ควรติดตาม', state: st, note: 'อยากคุยกับใคร โทรสายด่วนสุขภาพจิต 1323 ได้ตลอด 24 ชม.' }];
    default:
      return [];
  }
}

const thaiDate = (d: Date) =>
  d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' });

export interface ToHealthStatusOptions {
  language: Lang;
  /** From LIFF getProfile() when opened in LINE. */
  profile?: RecipientProfile;
  assessedAt?: Date;
  assessmentNo?: number;
}

export function toHealthStatus(
  plan: CarePlan,
  data: ScreeningFormData,
  { language, profile, assessedAt = new Date(), assessmentNo = 1 }: ToHealthStatusOptions,
): HealthStatusData {
  const rows = buildPatientSummary(plan, data);

  // "overall" is not a wheel segment: it is the centre / locked card.
  const domains: HealthDomain[] = rows
    .filter((r) => r.key !== 'overall')
    .map((r) => {
      const state = TONE_TO_STATE[r.tone];
      const fromReading = splitReading(r.reading);
      const empty =
        state === 'none'
          ? EMPTY_READING[r.key]
          : r.key === 'medicines' && data.medCount != null
            ? { big: String(data.medCount), unit: 'รายการประจำ' }
            : undefined;
      return {
        id: r.key,
        name: r.title[language],
        icon: ICON_BY_KEY[r.key] ?? 'other',
        state,
        big: fromReading.big ?? empty?.big,
        unit: fromReading.unit ?? empty?.unit,
        resultLabel: r.result[language],
        summary: r.text[language],
        subs: buildSubs(r, plan, data),
      };
    });

  return {
    profile: profile ?? { displayName: language === 'th' ? 'ผู้รับบริการ' : 'You' },
    assessedAtText: thaiDate(assessedAt),
    assessmentNo,
    domains,
  };
}
