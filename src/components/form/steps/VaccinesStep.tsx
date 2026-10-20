import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { VACCINE_LABELS } from '../../../data/careRuleTables';
import { RadioGroup } from '../../common/RadioGroup';
import type { VaccineScreeningKey } from '../../../types/screening';

/** Feature 3: age/sex-specific rows (e.g. cervical screening) only render
 * for the people they actually apply to, instead of showing N/A clutter. */
function applicableKeys(ageYears: number | null, sex: string | null): VaccineScreeningKey[] {
  const keys: VaccineScreeningKey[] = ['influenza', 'td_tdap', 'hpv_hepb'];
  if ((ageYears ?? 0) >= 50) keys.push('pneumococcal', 'shingles');
  if (sex === 'female' && (ageYears ?? 0) >= 30 && (ageYears ?? 0) <= 59) keys.push('cervical_cancer');
  if ((ageYears ?? 0) >= 50 && (ageYears ?? 0) <= 70) keys.push('fit_colon');
  if ((ageYears ?? 0) >= 40) keys.push('oral_screening');
  if ((ageYears ?? 0) >= 35) keys.push('annual_dm_ht');
  return keys;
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
      <p className="text-muted">
        {isTh ? 'ตอบตามที่ทราบ รายการนี้ปรับตามอายุและเพศของท่าน' : 'Answer as best you know - this list adapts to your age and sex'}
      </p>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>{isTh ? 'รายการ' : 'Item'}</th>
              <th>{isTh ? 'เคยได้ / ไม่เคย / ไม่ทราบ' : 'Done / Never / Unknown'}</th>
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
                      { value: 'done', label: isTh ? 'เคยได้' : 'Done' },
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
