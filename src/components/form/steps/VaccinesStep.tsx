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
import { VACCINE_LABELS } from 'kmch-screening-engine/data/careRuleTables';
import type { VaccineScreeningKey } from 'kmch-screening-engine/types/screening';
import type { StepPartProps } from 'kmch-screening-engine/utils/stepParts';
import { applicableVaccineKeys, VACCINE_ITEMS_PER_PAGE } from 'kmch-screening-engine/utils/vaccineEligibility';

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

export function VaccinesStep({ part = 0 }: StepPartProps) {
  const { language, t } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';
  const allKeys = applicableVaccineKeys(d.ageYears, d.sex);
  // Paginated so an older person's longer list (6-7 items) doesn't turn into
  // one very long scrolling page - see partCount() in utils/stepParts.ts.
  const pageKeys = allKeys.slice(part * VACCINE_ITEMS_PER_PAGE, (part + 1) * VACCINE_ITEMS_PER_PAGE);

  function getStatus(key: VaccineScreeningKey) {
    return d.vaccineHistory.find((v) => v.key === key)?.status ?? 'unknown';
  }

  function setStatus(key: VaccineScreeningKey, status: 'done' | 'never' | 'unknown') {
    const existing = d.vaccineHistory.filter((v) => v.key !== key);
    updateField('vaccineHistory', [...existing, { key, status }]);
  }

  // The "collected" meter always reflects the whole list, even on page 1 of 2.
  const done = allKeys.filter((k) => getStatus(k) === 'done').length;

  return (
    <div>
      <div className="stack">
        <div className="collect-head">
          <InfoRow title={isTh ? 'ตอบตามที่ทราบ' : 'Answer as best you know'} label={isTh ? 'ข้อมูลเพิ่มเติม' : 'More information'}>
            {isTh ? 'รายการนี้ปรับตามอายุและเพศของท่าน' : 'This list adapts to your age and sex'}
          </InfoRow>
          <CollectionMeter done={done} total={allKeys.length} label={isTh ? 'ทำแล้ว' : 'Done'} />
        </div>
      </div>
      <div className="collect-grid stack">
        {pageKeys.map((key) => (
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
