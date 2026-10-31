import {
  FlaskConical,
  HeartPulse,
  Microscope,
  ShieldPlus,
  Smile,
  Syringe,
  Thermometer,
  Wind,
  Zap,
  Droplets,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { CollectibleCard, CollectionMeter, InfoRow } from '../../kq';
import { useScreening } from '../../../context/ScreeningContext';
import { VACCINE_LABELS } from '../../../data/careRuleTables';
import type { VaccineScreeningKey } from '../../../types/screening';

/** Feature 3: age/sex-specific rows (e.g. cervical screening) only render
 * for the people they actually apply to, instead of showing N/A clutter. */
function applicableKeys(ageYears: number | null, sex: string | null): VaccineScreeningKey[] {
  const keys: VaccineScreeningKey[] = ['influenza', 'td_tdap'];
  if ((ageYears ?? 0) <= 45) keys.push('hpv', 'hepb');
  if ((ageYears ?? 0) >= 50) keys.push('pneumococcal', 'shingles');
  if (sex === 'female' && (ageYears ?? 0) >= 30 && (ageYears ?? 0) <= 59) keys.push('cervical_cancer');
  if ((ageYears ?? 0) >= 50 && (ageYears ?? 0) <= 70) keys.push('fit_colon');
  if ((ageYears ?? 0) >= 40) keys.push('oral_screening');
  if ((ageYears ?? 0) >= 35) keys.push('annual_dm_ht');
  return keys;
}

const VACCINE_KEYS: VaccineScreeningKey[] = ['influenza', 'td_tdap', 'pneumococcal', 'shingles', 'hpv', 'hepb'];

/** Picture per item (presentation only). */
const ICONS: Record<string, ReactNode> = {
  influenza: <Thermometer size={22} />,
  td_tdap: <Syringe size={22} />,
  pneumococcal: <Wind size={22} />,
  shingles: <Zap size={22} />,
  hpv: <ShieldPlus size={22} />,
  hepb: <Droplets size={22} />,
  cervical_cancer: <Microscope size={22} />,
  fit_colon: <FlaskConical size={22} />,
  oral_screening: <Smile size={22} />,
  annual_dm_ht: <HeartPulse size={22} />,
};

/** "Had it" reads differently for a vaccine than for a test. */
function doneLabel(key: VaccineScreeningKey, isTh: boolean): string {
  if (VACCINE_KEYS.includes(key)) return isTh ? 'เคยฉีดแล้ว' : 'Had it';
  return isTh ? 'เคยตรวจแล้ว' : 'Had it';
}

export function VaccinesStep() {
  const { language, t } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';
  const keys = applicableKeys(d.ageYears, d.sex);

  function getStatus(key: VaccineScreeningKey) {
    return d.vaccineHistory.find((v) => v.key === key)?.status ?? 'unknown';
  }

  function setStatus(key: VaccineScreeningKey, status: 'done' | 'never' | 'unknown') {
    const existing = d.vaccineHistory.filter((v) => v.key !== key);
    updateField('vaccineHistory', [...existing, { key, status }]);
  }

  const done = keys.filter((k) => getStatus(k) === 'done').length;

  return (
    <div>
      <div className="stack">
        <div className="collect-head">
          <InfoRow title={isTh ? 'ตอบตามที่ทราบ' : 'Answer as best you know'} label={isTh ? 'ข้อมูลเพิ่มเติม' : 'More information'}>
            {isTh ? 'รายการนี้ปรับตามอายุและเพศของท่าน' : 'This list adapts to your age and sex'}
          </InfoRow>
          <CollectionMeter done={done} total={keys.length} label={isTh ? 'ทำแล้ว' : 'Done'} />
        </div>
      </div>
      <div className="collect-grid stack">
        {keys.map((key) => (
          <CollectibleCard
            key={key}
            icon={ICONS[key]}
            name={VACCINE_LABELS[key][language]}
            status={getStatus(key)}
            onChange={(s) => setStatus(key, s)}
            labels={{ done: doneLabel(key, isTh), never: isTh ? 'ไม่เคย' : 'Never', unknown: t.common.unknown }}
          />
        ))}
      </div>
    </div>
  );
}
