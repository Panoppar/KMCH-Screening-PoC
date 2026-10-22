import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { OCC_HAZARD_LABELS } from '../../../data/careRuleTables';
import { FormField } from '../../common/FormField';
import { CheckboxGroup } from '../../common/CheckboxGroup';
import { RadioGroup } from '../../common/RadioGroup';
import { withExclusiveNone } from '../../../utils/exclusiveNone';
import type { OccHazardCategory } from '../../../types/screening';

const HAZARD_KEYS: OccHazardCategory[] = ['none', 'chemical', 'biological', 'radiation', 'physical', 'other_env'];

export function OccRiskStep() {
  const { language, t } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';

  return (
    <div>
      <FormField label={isTh ? 'ลักษณะงาน/ตำแหน่ง' : 'Job title / role'}>
        <input
          type="text"
          className="text-input"
          value={d.occJobTitle}
          onChange={(e) => updateField('occJobTitle', e.target.value)}
        />
      </FormField>
      <FormField label={isTh ? 'ทำงานนี้มาแล้ว (ปี)' : 'Years in this role'}>
        <input
          type="number"
          className="number-input"
          min={0}
          value={d.occYears ?? ''}
          onChange={(e) => updateField('occYears', e.target.value === '' ? null : Number(e.target.value))}
        />
      </FormField>
      <FormField label={isTh ? 'ในงานปัจจุบัน ท่านสัมผัสสิ่งต่อไปนี้เป็นประจำหรือไม่ (เลือกได้หลายข้อ)' : 'Do you regularly encounter any of these at work? (select all)'}>
        <CheckboxGroup
          vertical
          value={d.occHazards}
          onChange={(v) => updateField('occHazards', withExclusiveNone(d.occHazards, v, 'none'))}
          options={HAZARD_KEYS.map((key) => ({ value: key, label: OCC_HAZARD_LABELS[key][language] }))}
        />
      </FormField>
      <FormField label={isTh ? 'นายจ้างแจ้งระดับความเสี่ยงของงานหรือไม่' : 'Employer-declared risk level'}>
        <RadioGroup
          name="occRiskLevelEmployer"
          vertical
          value={d.occRiskLevelEmployer}
          onChange={(v) => updateField('occRiskLevelEmployer', v)}
          options={[
            { value: 'acceptable', label: isTh ? 'ยอมรับได้' : 'Acceptable' },
            { value: 'low', label: isTh ? 'ต่ำ' : 'Low' },
            { value: 'medium', label: isTh ? 'ปานกลาง' : 'Medium' },
            { value: 'high', label: isTh ? 'สูง' : 'High' },
            { value: 'very_high', label: isTh ? 'สูงมาก' : 'Very high' },
            { value: 'unknown', label: t.common.unknown },
          ]}
        />
      </FormField>
    </div>
  );
}
