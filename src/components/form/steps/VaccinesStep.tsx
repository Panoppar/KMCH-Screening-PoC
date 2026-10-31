import { useLanguage } from '../../../i18n/LanguageContext';
import { InfoRow } from '../../kq';
import { useScreening } from '../../../context/ScreeningContext';
import { VACCINE_LABELS } from '../../../data/careRuleTables';
import { RadioGroup } from '../../common/RadioGroup';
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

  return (
    <div>
      <InfoRow title={isTh ? 'ตอบตามที่ทราบ' : 'Answer as best you know'} label={isTh ? 'ข้อมูลเพิ่มเติม' : 'More information'}>
        {isTh ? 'รายการนี้ปรับตามอายุและเพศของท่าน' : 'This list adapts to your age and sex'}
      </InfoRow>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>{isTh ? 'รายการ' : 'Item'}</th>
              <th>{isTh ? 'เคยทำตามช่วงเวลาที่แนะนำหรือไม่' : 'Done within the recommended time?'}</th>
            </tr>
          </thead>
          <tbody>
            {keys.map((key) => (
              <tr key={key}>
                <td>{VACCINE_LABELS[key][language]}</td>
                <td>
                  <RadioGroup
                    name={`vax-${key}`}
                    value={getStatus(key)}
                    onChange={(v) => setStatus(key, v)}
                    options={[
                      { value: 'done', label: doneLabel(key, isTh) },
                      { value: 'never', label: isTh ? 'ไม่เคย' : 'Never' },
                      { value: 'unknown', label: t.common.unknown },
                    ]}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
