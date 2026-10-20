// Pure, side-effect-free clinical rule engine translating a filled-in
// ScreeningFormData into the C1-C10 characteristic levels, risk flags,
// red-flag escalations, and SV1-SV12 care plan items described in
// KMCH_Risk_Screening_Care_Plan_IOC_v1.3 (sections 3-4) and the Hospital
// Review criteria document. Simplifications made for this PoC (e.g. the
// weight-for-height z-score table for 15-19y, and MMSE/Mini-Cog which are
// staff-administered) are called out inline with TODO/MOCK comments.

import {
  AUDIT_ZONES,
  AUDIT_C_GATE,
  BARTHEL_BANDS,
  PHQ9_BANDS,
} from '../data/careRuleTables';
import { SERVICE_CATALOG } from '../data/serviceCatalog';
import type {
  CarePlan,
  CarePlanItem,
  CharacteristicResult,
  ClinicalDomain,
  RedFlagAlert,
  RiskFlag,
  ScreeningFormData,
  TimeWindowCode,
} from '../types/screening';
import { TIME_WINDOW_ORDER } from '../types/screening';
import {
  computeAuditFullTotal,
  computeBarthelTotal,
  computeBmi,
  computePhq9Total,
  computeThaiDrs,
  computeWaistHeightRatio,
} from './calculations';

type PingpongColor =
  | 'white' | 'light_green' | 'dark_green' | 'yellow' | 'orange' | 'red' | 'black' | 'not_assessed';

const PINGPONG_LABELS: Record<PingpongColor, { th: string; en: string }> = {
  white: { th: 'ขาว', en: 'White' },
  light_green: { th: 'เขียวอ่อน', en: 'Light green' },
  dark_green: { th: 'เขียวเข้ม', en: 'Dark green' },
  yellow: { th: 'เหลือง', en: 'Yellow' },
  orange: { th: 'ส้ม', en: 'Orange' },
  red: { th: 'แดง', en: 'Red' },
  black: { th: 'ดำ', en: 'Black' },
  not_assessed: { th: 'ยังไม่ได้ประเมิน', en: 'Not assessed' },
};

const COLOR_SEVERITY: Record<Exclude<PingpongColor, 'not_assessed'>, number> = {
  white: 0,
  light_green: 1,
  dark_green: 2,
  yellow: 3,
  orange: 4,
  red: 5,
  black: 6,
};

/** Section 3.2 cut points; HbA1c only breaks ties when FBS is unavailable. */
function classifyFromFbs(fbs: number): Exclude<PingpongColor, 'not_assessed' | 'black'> {
  if (fbs < 100) return 'white';
  if (fbs <= 125) return 'light_green';
  if (fbs <= 154) return 'yellow';
  if (fbs <= 182) return 'orange';
  return 'red';
}

function classifyFromBp(sbp: number, dbp: number): Exclude<PingpongColor, 'not_assessed' | 'black'> {
  if (sbp < 120 && dbp < 80) return 'white';
  if (sbp <= 139 && dbp <= 89) return 'light_green';
  if (sbp <= 159 && dbp <= 99) return 'yellow';
  if (sbp <= 179 && dbp <= 109) return 'orange';
  return 'red';
}

function classifyFromHba1c(hba1c: number): Exclude<PingpongColor, 'not_assessed' | 'black' | 'white' | 'light_green'> {
  if (hba1c < 7) return 'yellow';
  if (hba1c <= 8) return 'orange';
  return 'red';
}

interface PingpongResult {
  color: PingpongColor;
  hasNewOrUnmanagedComplication: boolean;
  fbsUsable: boolean;
}

function classifyPingpong(data: ScreeningFormData): PingpongResult {
  const hasComplication = data.complications.some((c) => c !== 'unknown');
  const fbsUsable = data.lastFbs != null && data.lastFastingAtLeast8h === 'yes';
  const candidates: Exclude<PingpongColor, 'not_assessed' | 'black'>[] = [];

  if (fbsUsable && data.lastFbs != null) candidates.push(classifyFromFbs(data.lastFbs));
  if (data.lastSbp != null && data.lastDbp != null) {
    candidates.push(classifyFromBp(data.lastSbp, data.lastDbp));
  }
  if (!fbsUsable && data.lastHba1cPercent != null) {
    candidates.push(classifyFromHba1c(data.lastHba1cPercent));
  }

  // "On medication and controlled" overrides light_green with dark_green (same numeric band).
  let color: PingpongColor;
  if (candidates.length === 0) {
    color = 'not_assessed';
  } else {
    const worst = candidates.reduce((a, b) => (COLOR_SEVERITY[b] > COLOR_SEVERITY[a] ? b : a));
    color = worst === 'light_green' && data.onDmHtMed === 'yes' ? 'dark_green' : worst;
  }

  if (hasComplication) color = 'black';

  const hasNewOrUnmanagedComplication =
    hasComplication &&
    (data.complicationNewThisMonth === 'yes' || data.dmHtFollowup6m === 'no');

  return { color, hasNewOrUnmanagedComplication, fbsUsable };
}

type BarthelLevel = 'social' | 'home_bound' | 'bed_bound' | 'not_assessed' | 'not_eligible';

function classifyBarthel(
  data: ScreeningFormData,
  eligible: boolean,
): { level: BarthelLevel; total: number } {
  if (!eligible) return { level: 'not_eligible', total: 0 };
  const { total, allAnswered } = computeBarthelTotal(data.barthelItems);
  if (!allAnswered) return { level: 'not_assessed', total };
  if (total <= BARTHEL_BANDS.bedBoundMax) return { level: 'bed_bound', total };
  if (total <= BARTHEL_BANDS.homeBoundMax) return { level: 'home_bound', total };
  return { level: 'social', total };
}

type AuditZone = 'I' | 'II' | 'III' | 'IV' | 'not_assessed';

function classifyAuditZone(data: ScreeningFormData, gateTriggered: boolean): { zone: AuditZone; total: number } {
  const total = computeAuditFullTotal(data.auditC, gateTriggered ? data.auditFull : []);
  if (!gateTriggered) return { zone: 'I', total }; // below AUDIT-C gate => Zone I by definition
  if (total <= AUDIT_ZONES.zoneIMax) return { zone: 'I', total };
  if (total <= AUDIT_ZONES.zoneIIMax) return { zone: 'II', total };
  if (total <= AUDIT_ZONES.zoneIIIMax) return { zone: 'III', total };
  return { zone: 'IV', total };
}

type C9Level = 'L0' | 'L1' | 'L2' | 'L3' | 'L4' | 'not_assessed';

function classifyC9(
  data: ScreeningFormData,
  phq9Administered: boolean,
): { level: C9Level; selfHarmFlag: boolean } {
  const moodPositive = data.mood2Q.some((a) => a === 'yes');
  if (!moodPositive && data.mood2Q.every((a) => a != null)) {
    return { level: 'L0', selfHarmFlag: false };
  }
  if (!phq9Administered) return { level: 'not_assessed', selfHarmFlag: false };

  const { total, allAnswered } = computePhq9Total(data.phq9);
  if (!allAnswered) return { level: 'not_assessed', selfHarmFlag: false };

  const selfHarmItem = data.phq9[8]; // 9th item: self-harm ideation
  const selfHarmFlag = selfHarmItem >= 1;

  let level: C9Level;
  if (total <= PHQ9_BANDS.mildMax) level = 'L1';
  else if (total <= PHQ9_BANDS.moderateMax) level = 'L2';
  else if (total <= PHQ9_BANDS.moderateSevereMax) level = 'L3';
  else level = 'L4';

  return { level, selfHarmFlag };
}

type C1Status = 'S0' | 'S1' | 'S2' | 'S3' | 'S4';

function classifyC1(chronicCount: number, pingpong: PingpongColor, barthel: BarthelLevel): C1Status {
  const dependent = barthel === 'home_bound' || barthel === 'bed_bound';
  if (dependent) return 'S4';
  const complex = pingpong === 'orange' || pingpong === 'red' || pingpong === 'black' || chronicCount >= 2;
  if (complex) return 'S3';
  const controlled = chronicCount >= 1 && (pingpong === 'dark_green' || pingpong === 'yellow');
  if (controlled) return 'S2';
  const healthy = chronicCount === 0 && (pingpong === 'white' || pingpong === 'light_green');
  if (healthy) return 'S1';
  return 'S0';
}

function classifyObesity(data: ScreeningFormData, bmi: number | null, whtr: number | null) {
  if (data.pregnant === 'yes') return { flagged: false, basis: [] as string[] };
  if (data.ageYears == null) return { flagged: false, basis: [] as string[] };

  if (data.ageYears >= 15 && data.ageYears <= 19) {
    // MOCK/TODO: real rule uses the Dept. of Health weight-for-height-for-age
    // z-score tables (ref/weight_for_height_th2564.csv). Approximated here
    // with the adult BMI>=25 heuristic so the PoC still produces a flag.
    const flagged = bmi != null && bmi >= 25;
    return { flagged, basis: flagged ? ['bmi_approx_adolescent'] : [] };
  }

  const basis: string[] = [];
  if (bmi != null && bmi >= 25) basis.push('bmi');
  if (whtr != null && whtr > 0.5) basis.push('whtr');
  if (
    data.waistCm != null &&
    data.sex != null &&
    ((data.sex === 'male' && data.waistCm >= 90) || (data.sex === 'female' && data.waistCm >= 80))
  ) {
    basis.push('waist');
  }
  return { flagged: basis.length > 0, basis };
}

function isDmScreenDue(data: ScreeningFormData, bmi: number | null, whtr: number | null): boolean {
  const hasRiskFactor =
    data.chronicConditions.includes('hypertension') ||
    (bmi != null && bmi >= 27.5 && data.familyHxDiabetes === 'yes');
  if (data.ageYears != null && data.ageYears >= 35) return true;
  if (hasRiskFactor) return true;
  const drs = computeThaiDrs(data.ageYears, bmi, whtr, data.lastSbp, data.lastDbp, data.familyHxDiabetes);
  return drs >= 8;
}

let itemCounter = 0;
function nextId(): string {
  itemCounter += 1;
  return `item-${itemCounter}`;
}

function makeItem(
  svCode: string,
  timeWindow: TimeWindowCode,
  intervalTh: string,
  intervalEn: string,
  ruleId: string,
  domain: ClinicalDomain,
  nameOverride?: { th: string; en: string },
): CarePlanItem {
  const svc = SERVICE_CATALOG[svCode];
  return {
    id: nextId(),
    svCode,
    serviceNameTh: nameOverride?.th ?? svc?.nameTh ?? svCode,
    serviceNameEn: nameOverride?.en ?? svc?.nameEn ?? svCode,
    unitTh: svc?.unitTh ?? '',
    unitEn: svc?.unitEn ?? '',
    timeWindow,
    intervalTh,
    intervalEn,
    triggeredBy: [ruleId],
    domain,
    kmchAvailable: svc?.kmchAvailable ?? true,
    referralTo: svc?.referralTo,
    secondTier: undefined,
  };
}

/** P1/P2: union of services; same svCode collapses into one item using the
 * fastest time window and the union of triggering rule_ids. */
function mergeItem(items: CarePlanItem[], candidate: CarePlanItem) {
  const existing = items.find((i) => i.svCode === candidate.svCode);
  if (!existing) {
    items.push(candidate);
    return;
  }
  const faster =
    TIME_WINDOW_ORDER.indexOf(candidate.timeWindow) < TIME_WINDOW_ORDER.indexOf(existing.timeWindow);
  if (faster) {
    existing.timeWindow = candidate.timeWindow;
    existing.intervalTh = candidate.intervalTh;
    existing.intervalEn = candidate.intervalEn;
  }
  existing.triggeredBy = Array.from(new Set([...existing.triggeredBy, ...candidate.triggeredBy]));
}

export interface EngineInputFlags {
  phq9Administered: boolean;
  auditFullAdministered: boolean;
  barthelEligible: boolean;
}

export function buildCarePlan(data: ScreeningFormData, flags: EngineInputFlags): CarePlan {
  const bmi = computeBmi(data.weightKg, data.heightCm);
  const whtr = computeWaistHeightRatio(data.waistCm, data.heightCm);
  const chronicCount = data.chronicConditions.length;

  const pingpong = classifyPingpong(data);
  const barthel = classifyBarthel(data, flags.barthelEligible);
  const auditGateTriggered =
    computeAuditFullTotal(data.auditC, []) >= (data.sex === 'male' ? AUDIT_C_GATE.male : AUDIT_C_GATE.female);
  const audit = classifyAuditZone(data, auditGateTriggered && flags.auditFullAdministered);
  const c9 = classifyC9(data, flags.phq9Administered);
  const c1Status = classifyC1(chronicCount, pingpong.color, barthel.level);
  const obesity = classifyObesity(data, bmi, whtr);
  const dmScreenDue = isDmScreenDue(data, bmi, whtr);

  const items: CarePlanItem[] = [];
  const redFlags: RedFlagAlert[] = [];
  const flagsOut: RiskFlag[] = [];

  // ---- C1 health status ----
  if (c1Status === 'S2') {
    mergeItem(items, makeItem('SV4', 'U0', 'ตามนัดคลินิก', 'Per clinic appointment', 'CR-C1-1', 'chronic'));
  } else if (c1Status === 'S3') {
    mergeItem(items, makeItem('SV4', 'U2', 'ตามแพทย์', 'As directed by physician', 'CR-C1-2', 'chronic'));
    mergeItem(
      items,
      makeItem('SV10', 'U2', 'ตามแพทย์', 'As directed by physician', 'CR-C1-2', 'care_coordination'),
    );
  } else if (c1Status === 'S4') {
    mergeItem(items, makeItem('SV10', 'U2', 'ทุก 3 เดือน', 'Every 3 months', 'CR-C1-3', 'care_coordination'));
  } else if (c1Status === 'S0') {
    mergeItem(
      items,
      makeItem('NA-C1', 'U1', 'ประเมินให้ครบ', 'Complete pending assessments', 'CR-NA', 'other', {
        th: 'ประเมินให้ครบ (สถานะสุขภาพ)',
        en: 'Complete pending assessment (health status)',
      }),
    );
  }

  // ---- C2 pingpong ----
  if (pingpong.color === 'not_assessed') {
    mergeItem(
      items,
      makeItem('NA-C2', 'U1', 'วัดความดัน/น้ำตาลที่สถานี', 'BP/glucose check at station', 'CR-NA', 'other', {
        th: 'วัดความดัน/น้ำตาลที่สถานีเจ้าหน้าที่',
        en: 'BP/glucose check at the staff station',
      }),
    );
  } else if (pingpong.color === 'black') {
    if (pingpong.hasNewOrUnmanagedComplication) {
      mergeItem(items, makeItem('SV5', 'U4', '-', '-', 'CR-C2-5a', 'chronic'));
      redFlags.push({
        code: 'pingpong_black_new',
        messageTh: 'ปิงปองสีดำ (มีโรคแทรกซ้อน) เพิ่งพบ หรือไม่มีแพทย์ติดตามใน 6 เดือน',
        messageEn: 'Black pingpong (complications) newly found, or no follow-up in 6 months',
        ruleId: 'CR-C2-5a',
      });
    } else {
      mergeItem(items, makeItem('SV5', 'U2', 'ตามระยะภาวะแทรกซ้อน', 'Per complication stage', 'CR-C2-5b', 'chronic'));
    }
  } else if (pingpong.color === 'orange' || pingpong.color === 'red') {
    mergeItem(items, makeItem('SV4', 'U2', 'ตามแพทย์', 'As directed by physician', 'CR-C2-4', 'chronic'));
    mergeItem(items, makeItem('SV10', 'U2', 'เยี่ยมบ้าน', 'Home visit', 'CR-C2-4', 'care_coordination'));
  } else if (pingpong.color === 'yellow') {
    mergeItem(
      items,
      makeItem('SV4', 'U2', 'ตรวจตา/เท้า/ไต ปีละครั้ง', 'Eye/foot/kidney check yearly', 'CR-C2-3', 'chronic'),
    );
  } else if (pingpong.color === 'dark_green') {
    mergeItem(
      items,
      makeItem('SV4', 'U0', 'A1C ทุก 2-6 เดือน', 'A1C every 2-6 months', 'CR-C2-2', 'chronic'),
    );
  } else if (pingpong.color === 'light_green') {
    if (pingpong.fbsUsable && data.lastFbs != null && data.lastFbs >= 110) {
      mergeItem(
        items,
        makeItem('SV1', 'U1', 'ตรวจ OGTT หรือ A1C', 'OGTT or A1C test', 'CR-C2-1b', 'preventive'),
      );
    } else {
      mergeItem(
        items,
        makeItem('SV1', 'U0', 'ตรวจน้ำตาลทุก 1 ปี', 'Glucose check yearly', 'CR-C2-1a', 'lifestyle'),
      );
    }
  }

  // ---- C3 ADL ----
  if (barthel.level === 'home_bound') {
    mergeItem(items, makeItem('SV7', 'U2', 'ทุก 3 เดือน', 'Every 3 months', 'CR-C3-1', 'adl'));
    mergeItem(items, makeItem('SV10', 'U2', 'ทุก 3 เดือน', 'Every 3 months', 'CR-C3-1', 'care_coordination'));
  } else if (barthel.level === 'bed_bound') {
    const noCaregiver = data.liveAlone === 'yes' || data.helpWhenSick === 'none';
    if (noCaregiver) {
      mergeItem(items, makeItem('SV10', 'U4', 'ทุกเดือน', 'Monthly', 'CR-C3-2', 'care_coordination'));
      redFlags.push({
        code: 'bedbound_no_caregiver',
        messageTh: 'ติดเตียงและไม่มีผู้ดูแลประจำ หรืออยู่คนเดียว',
        messageEn: 'Bed-bound with no regular caregiver, or living alone',
        ruleId: 'CR-C3-2',
      });
    } else {
      mergeItem(items, makeItem('SV10', 'U2', 'ทุกเดือน', 'Monthly', 'CR-C3-3', 'care_coordination'));
    }
  } else if (barthel.level === 'not_assessed') {
    mergeItem(
      items,
      makeItem('NA-C3', 'U1', 'ประเมิน Barthel ADL ให้ครบ', 'Complete Barthel ADL assessment', 'CR-NA', 'adl'),
    );
  }

  // ---- C4 caregiver ----
  if (data.liveAlone === 'yes' || data.helpWhenSick === 'none') {
    mergeItem(items, makeItem('SV10', 'U1', 'ปีละครั้ง', 'Yearly', 'CR-C4-1', 'care_coordination'));
  }

  // ---- C5 polypharmacy ----
  if (data.medCount != null && data.medCount >= 10) {
    mergeItem(items, makeItem('SV6', 'U0', 'ตามรอบห้องยา (ลำดับก่อน)', 'Per pharmacy schedule (priority)', 'CR-C5-1', 'chronic'));
  } else if (data.medCount != null && data.medCount >= 5) {
    mergeItem(items, makeItem('SV6', 'U0', 'ตามรอบห้องยา', 'Per pharmacy schedule', 'CR-C5-1', 'chronic'));
  }

  // ---- C6 self-care skill ----
  if (data.selfcareAbility === 'cannot') {
    mergeItem(items, makeItem('SV11', 'U2', 'ตามพยาบาล', 'As directed by nurse', 'CR-C6-1', 'adl'));
  }

  // ---- C7 memory: station-only (Mini-Cog), flagged for follow-up ----
  const c7NeedsStationCheck = (data.ageYears ?? 0) >= 60 || data.memoryGateAnswer === 'yes';

  // ---- C8 nursing need: assessed by clinician only ----

  // ---- C9 mental health ----
  if (c9.level === 'L1') {
    mergeItem(items, makeItem('SV1', 'U1', '3-6 เดือน', 'Every 3-6 months', 'CR-C9-1', 'mental'));
  } else if (c9.level === 'L2') {
    mergeItem(items, makeItem('SV8', 'U3', '9Q ทุกเดือนระหว่างรักษา', 'PHQ-9 monthly during care', 'CR-C9-2', 'mental'));
  } else if (c9.level === 'L3' || c9.level === 'L4') {
    mergeItem(items, makeItem('SV8', 'U3', 'ตามแพทย์', 'As directed by physician', 'CR-C9-3', 'mental'));
  }
  if (c9.selfHarmFlag) {
    mergeItem(items, makeItem('SV8', 'U4', '-', '-', 'CR-C9-4', 'mental'));
    redFlags.push({
      code: 'self_harm_ideation',
      messageTh: 'มีความคิดทำร้ายตนเองในแบบประเมิน 9 คำถาม — ต้องประเมิน 8 คำถามโดยผู้ผ่านการอบรมก่อนกลับ',
      messageEn: 'Self-harm ideation on PHQ-9 - needs trained-staff suicide risk (8Q) check before discharge',
      ruleId: 'CR-C9-4',
    });
  }

  // ---- C10: age-based screening/vaccines ----
  if (dmScreenDue) {
    mergeItem(items, makeItem('SV1', 'U0', 'เจาะที่สถานีได้', 'Can be drawn at the station', 'CR-C10-DM', 'preventive'));
  }
  const dueVaccines = data.vaccineHistory.filter((v) => v.status !== 'done');
  if (dueVaccines.length > 0) {
    mergeItem(items, makeItem('SV3', 'U0', 'ตามรายการที่ยังไม่ครบ', 'Per outstanding items', 'CR-C10-AGE', 'preventive'));
  }

  // ---- C10 occupational ----
  if (data.occHazards.length > 0 || data.workGateAnswer === 'exposed' || data.throughContract === 'yes') {
    const intervalByRisk: Record<string, { th: string; en: string }> = {
      high: { th: 'ทุก 6 เดือน', en: 'Every 6 months' },
      very_high: { th: 'ทุก 3 เดือน', en: 'Every 3 months' },
    };
    const interval =
      (data.occRiskLevelEmployer && intervalByRisk[data.occRiskLevelEmployer]) ?? {
        th: 'ปีละครั้ง',
        en: 'Yearly',
      };
    mergeItem(items, makeItem('SV2', 'U0', interval.th, interval.en, 'CR-C10-OCC', 'preventive'));
  }

  // ---- C10 behavior flags (campaign-only unless a rule maps to a service) ----
  if (data.smoking === 'current') {
    flagsOut.push({
      code: 'smoker',
      labelTh: 'บุหรี่',
      labelEn: 'Smoking',
      valueTh: data.quitReady === 'yes' ? 'สูบ, พร้อมเลิก' : 'สูบ, ยังไม่พร้อมเลิก',
      valueEn: data.quitReady === 'yes' ? 'Smoker, ready to quit' : 'Smoker, not ready to quit',
    });
    if (data.quitReady === 'yes') {
      mergeItem(items, makeItem('SV1', 'U3', 'ตั้งวันเลิก + คำปรึกษา หรือสายด่วน 1600', 'Set quit date + counseling or hotline 1600', 'CR-C10-SMK2', 'lifestyle'));
    } else {
      mergeItem(items, makeItem('SV1', 'U0', 'ถามซ้ำทุกครั้งที่มา', 'Re-ask at every visit', 'CR-C10-SMK1', 'lifestyle'));
    }
  }

  if (audit.zone !== 'not_assessed') {
    const zoneLabels: Record<string, { th: string; en: string }> = {
      I: { th: 'Zone I', en: 'Zone I' },
      II: { th: 'Zone II', en: 'Zone II' },
      III: { th: 'Zone III', en: 'Zone III' },
      IV: { th: 'Zone IV', en: 'Zone IV' },
    };
    flagsOut.push({
      code: 'alcohol_zone',
      labelTh: 'สุรา (AUDIT Zone)',
      labelEn: 'Alcohol (AUDIT Zone)',
      valueTh: zoneLabels[audit.zone].th,
      valueEn: zoneLabels[audit.zone].en,
    });
    if (audit.zone === 'II') {
      mergeItem(items, makeItem('SV1', 'U0', 'ปีละครั้ง', 'Yearly', 'CR-C10-ALC2', 'lifestyle'));
    } else if (audit.zone === 'III') {
      mergeItem(items, makeItem('SV1', 'U1', 'ติดตาม 3-6 เดือน', 'Follow-up in 3-6 months', 'CR-C10-ALC3', 'lifestyle'));
    } else if (audit.zone === 'IV') {
      mergeItem(items, makeItem('SV8', 'U2', 'ตามแพทย์', 'As directed by physician', 'CR-C10-ALC4', 'mental'));
    }
  }

  if (obesity.flagged) {
    flagsOut.push({
      code: 'obesity',
      labelTh: 'ภาวะอ้วน',
      labelEn: 'Obesity',
      valueTh: `พบจาก: ${obesity.basis.join(', ')}`,
      valueEn: `Basis: ${obesity.basis.join(', ')}`,
    });
    mergeItem(items, makeItem('SV1', 'U0', 'ปีละครั้ง', 'Yearly', 'CR-C10-OB', 'lifestyle'));
  }

  if (data.childrenInCare.length > 0) {
    flagsOut.push({
      code: 'child_in_care',
      labelTh: 'เด็กในความดูแล',
      labelEn: 'Children in care',
      valueTh: `${data.childrenInCare.length} คน`,
      valueEn: `${data.childrenInCare.length} child(ren)`,
    });
    mergeItem(items, makeItem('SV12', 'U0', 'ตามตาราง EPI', 'Per EPI schedule', 'CR-C10-CHILD', 'pediatric'));
  }

  // ---- Characteristics summary (ง1 equivalent) ----
  const characteristics: CharacteristicResult[] = [
    {
      code: 'C1',
      labelTh: 'สถานะสุขภาพ',
      labelEn: 'Health status',
      level: c1Status,
      levelLabelTh: c1Status,
      levelLabelEn: c1Status,
      redFlag: false,
    },
    {
      code: 'C2',
      labelTh: 'ปิงปองจราจร 7 สี',
      labelEn: '7-color traffic light',
      level: pingpong.color,
      levelLabelTh: PINGPONG_LABELS[pingpong.color].th,
      levelLabelEn: PINGPONG_LABELS[pingpong.color].en,
      redFlag: pingpong.color === 'black' && pingpong.hasNewOrUnmanagedComplication,
    },
    {
      code: 'C3',
      labelTh: 'ความสามารถในกิจวัตรประจำวัน (ADL)',
      labelEn: 'Activities of daily living (ADL)',
      level: barthel.level,
      levelLabelTh:
        barthel.level === 'social'
          ? 'ติดสังคม'
          : barthel.level === 'home_bound'
            ? 'ติดบ้าน'
            : barthel.level === 'bed_bound'
              ? 'ติดเตียง'
              : barthel.level === 'not_eligible'
                ? 'ไม่เข้าเกณฑ์อายุ'
                : 'ยังไม่ได้ประเมิน',
      levelLabelEn:
        barthel.level === 'social'
          ? 'Independent'
          : barthel.level === 'home_bound'
            ? 'Home-bound'
            : barthel.level === 'bed_bound'
              ? 'Bed-bound'
              : barthel.level === 'not_eligible'
                ? 'Not age-eligible'
                : 'Not assessed',
      redFlag: barthel.level === 'bed_bound' && (data.liveAlone === 'yes' || data.helpWhenSick === 'none'),
    },
    {
      code: 'C4',
      labelTh: 'การมีคนดูแล',
      labelEn: 'Caregiver support',
      level: data.helpWhenSick ?? 'not_assessed',
      levelLabelTh:
        data.helpWhenSick === 'always'
          ? 'มีประจำ'
          : data.helpWhenSick === 'sometimes'
            ? 'บางเวลา'
            : data.helpWhenSick === 'none'
              ? 'ไม่มี/อยู่คนเดียว'
              : 'ยังไม่ได้ประเมิน',
      levelLabelEn:
        data.helpWhenSick === 'always'
          ? 'Regular'
          : data.helpWhenSick === 'sometimes'
            ? 'Sometimes'
            : data.helpWhenSick === 'none'
              ? 'None / lives alone'
              : 'Not assessed',
      redFlag: false,
    },
    {
      code: 'C5',
      labelTh: 'การใช้ยาหลายชนิด',
      labelEn: 'Polypharmacy',
      level: data.medCount == null ? 'not_assessed' : data.medCount >= 10 ? 'L2' : data.medCount >= 5 ? 'L1' : 'L0',
      levelLabelTh: data.medCount == null ? 'ยังไม่ได้ประเมิน' : `${data.medCount} รายการ`,
      levelLabelEn: data.medCount == null ? 'Not assessed' : `${data.medCount} items`,
      redFlag: false,
    },
    {
      code: 'C6',
      labelTh: 'ทักษะการดูแลตัวเอง',
      labelEn: 'Self-care skill',
      level: data.selfcareAbility ?? 'not_assessed',
      levelLabelTh:
        data.selfcareAbility === 'none_needed'
          ? 'ไม่ต้องทำ'
          : data.selfcareAbility === 'can'
            ? 'ทำได้'
            : data.selfcareAbility === 'cannot'
              ? 'ทำไม่ได้/ไม่มั่นใจ'
              : 'ยังไม่ได้ประเมิน',
      levelLabelEn:
        data.selfcareAbility === 'none_needed'
          ? 'Not needed'
          : data.selfcareAbility === 'can'
            ? 'Capable'
            : data.selfcareAbility === 'cannot'
              ? 'Unable / unsure'
              : 'Not assessed',
      redFlag: false,
    },
    {
      code: 'C7',
      labelTh: 'ความจำ/การรู้คิด',
      labelEn: 'Memory / cognition',
      level: 'not_assessed',
      levelLabelTh: c7NeedsStationCheck ? 'นัดทดสอบที่สถานี (Mini-Cog)' : 'ยังไม่เข้าเกณฑ์',
      levelLabelEn: c7NeedsStationCheck ? 'Station Mini-Cog test pending' : 'Not yet eligible',
      redFlag: false,
    },
    {
      code: 'C8',
      labelTh: 'ความต้องการพยาบาลฟื้นฟู',
      labelEn: 'Nursing / rehab needs',
      level: 'not_assessed',
      levelLabelTh: 'ประเมินโดยแพทย์/พยาบาลที่สถานี',
      levelLabelEn: 'Assessed by clinician at the station',
      redFlag: false,
    },
    {
      code: 'C9',
      labelTh: 'สุขภาพจิต',
      labelEn: 'Mental health',
      level: c9.level,
      levelLabelTh: c9.level === 'not_assessed' ? 'ยังไม่ได้ประเมิน' : c9.level,
      levelLabelEn: c9.level === 'not_assessed' ? 'Not assessed' : c9.level,
      redFlag: c9.selfHarmFlag,
    },
    {
      code: 'C10',
      labelTh: 'บริการตามกำหนดและความเสี่ยงเฉพาะ',
      labelEn: 'Scheduled & risk-specific services',
      level: dmScreenDue || dueVaccines.length > 0 ? 'L1' : 'L0',
      levelLabelTh: dmScreenDue || dueVaccines.length > 0 ? 'มีรายการค้าง' : 'ไม่มีรายการค้าง',
      levelLabelEn: dmScreenDue || dueVaccines.length > 0 ? 'Items due' : 'Nothing due',
      redFlag: false,
    },
  ];

  const planTimeWindow = items.reduce<TimeWindowCode>((fastest, item) => {
    return TIME_WINDOW_ORDER.indexOf(item.timeWindow) < TIME_WINDOW_ORDER.indexOf(fastest)
      ? item.timeWindow
      : fastest;
  }, 'U0');

  return {
    hasRedFlag: redFlags.length > 0,
    redFlags,
    planTimeWindow,
    characteristics,
    flags: flagsOut,
    items,
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Feature 4.2 ("Recommendation Engine"): a Targeted pathway strictly filters
 * output to that module's domain, plus any red-flag/critical items from the
 * Core Module regardless of domain. Whole Health returns everything.
 */
export function filterCarePlanForPathway(
  plan: CarePlan,
  pathway: 'whole' | 'targeted',
  targetedModule: 'mental' | 'adl' | null,
): CarePlan {
  if (pathway === 'whole' || !targetedModule) return plan;

  const domainsForModule: ClinicalDomain[] =
    targetedModule === 'mental' ? ['mental'] : ['adl', 'care_coordination'];

  const items = plan.items.filter(
    (item) => domainsForModule.includes(item.domain) || item.timeWindow === 'U4',
  );

  return { ...plan, items };
}
