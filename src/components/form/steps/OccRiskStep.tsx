import { useState } from 'react';
import { useLanguage } from '../../../i18n/LanguageContext';
import type { StepPartProps } from '../../../utils/stepParts';
import { useScreening } from '../../../context/ScreeningContext';
import { OCC_HAZARD_LABELS } from '../../../data/careRuleTables';
import {
  CHEMICAL_LABELS,
  INDUSTRY_LABELS,
  PHYSICAL_LABELS,
  WORK_SETTING_LABELS,
} from '../../../data/occupationLabels';
import { FormField } from '../../common/FormField';
import { CheckboxGroup } from '../../common/CheckboxGroup';
import { RadioGroup } from '../../common/RadioGroup';
import { withExclusiveNone } from '../../../utils/exclusiveNone';
import { FormNumber } from '../../common/FormNumber';
import type {
  OccChemical,
  OccHazardCategory,
  OccIndustry,
  OccPhysical,
  OccWorkSetting,
} from '../../../types/screening';

const HAZARD_KEYS: OccHazardCategory[] = ['none', 'chemical', 'biological', 'radiation', 'physical', 'other_env'];
const WORK_SETTING_KEYS: OccWorkSetting[] = ['factory', 'agriculture', 'construction', 'healthcare', 'service', 'other'];
const INDUSTRY_KEYS: OccIndustry[] = [
  'metal',
  'can_food_beverage',
  'plastic_rubber',
  'chemical_paint_print',
  'textile_leather',
  'automotive',
  'electronics',
  'mineral_glass_cement',
  'wood_furniture',
  'auto_repair_laundry',
  'recycling_waste',
  'jewelry',
  'other_industry',
];
const CHEMICAL_KEYS: OccChemical[] = [
  'herbicide',
  'insecticide',
  'fungicide_other_pesticide',
  'solvent_paint',
  'acid_alkali',
  'heavy_metal',
  'dust_silica',
  'welding_fume',
  'formaldehyde',
  'other_chemical',
];
const PHYSICAL_KEYS: OccPhysical[] = ['noise', 'heat', 'vibration', 'cold'];

/**
 * Occupational risk sheet. The more precisely the person describes the work
 * (setting, factory product group, the chemicals handled), the more exactly the
 * plan can recommend tests, instead of one generic "work check".
 */
export function OccRiskStep({ part = 0 }: StepPartProps) {
  const { language, t } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';
  const hasChemical = d.occHazards.includes('chemical');
  const hasPhysical = d.occHazards.includes('physical');
  const [askedInTriage] = useState(() => d.occHazards.some((h) => h !== 'none'));

  return (
    <div>
      {part === 0 && (
        <>
          <FormField label={isTh ? 'ลักษณะงาน/ตำแหน่ง' : 'Job title / role'}>
            <input
              type="text"
              className="text-input"
              value={d.occJobTitle}
              onChange={(e) => updateField('occJobTitle', e.target.value)}
            />
          </FormField>

          <FormField label={isTh ? 'ทำงานในลักษณะใด' : 'What kind of work setting?'}>
            <RadioGroup
              name="occWorkSetting"
              vertical
              value={d.occWorkSetting}
              onChange={(v) => updateField('occWorkSetting', v)}
              options={WORK_SETTING_KEYS.map((key) => ({ value: key, label: WORK_SETTING_LABELS[key][language] }))}
            />
          </FormField>

          {d.occWorkSetting === 'factory' && (
            <>
              <FormField
                label={isTh ? 'โรงงานผลิตสินค้าประเภทใด (เลือกได้หลายข้อ)' : 'What does the factory make? (select all that apply)'}
                hint={isTh ? 'ใช้เลือกการตรวจสุขภาพให้ตรงกับงาน เช่น ตรวจการได้ยิน ตรวจปอด ตรวจสารเคมีในร่างกาย' : 'Used to match tests to the work, such as hearing, lung and chemical exposure tests'}
              >
                <CheckboxGroup
                  vertical
                  value={d.occIndustries}
                  onChange={(v) => updateField('occIndustries', v)}
                  options={INDUSTRY_KEYS.map((key) => ({ value: key, label: INDUSTRY_LABELS[key][language] }))}
                />
              </FormField>
              {d.occIndustries.includes('other_industry') && (
                <FormField label={isTh ? 'ระบุประเภทสินค้า/งาน' : 'Specify the product / work'}>
                  <input
                    type="text"
                    className="text-input"
                    value={d.occIndustryOther}
                    onChange={(e) => updateField('occIndustryOther', e.target.value)}
                  />
                </FormField>
              )}
            </>
          )}

          <FormNumber
            label={isTh ? 'ทำงานนี้มาแล้ว (ปี)' : 'Years in this role'}
            value={d.occYears}
            onChange={(v) => updateField('occYears', v)}
            min={0}
            startAt={5}
          />
        </>
      )}

      {part === 1 && (
        <>
          {/* Already answered in triage 9.3; asked here only when that was skipped
              (e.g. sent here because they came through an employer contract). */}
          {!askedInTriage && (
          <FormField label={isTh ? 'ในงานปัจจุบัน ท่านสัมผัสสิ่งต่อไปนี้เป็นประจำหรือไม่ (เลือกได้หลายข้อ)' : 'Do you regularly encounter any of these at work? (select all)'}>
            <CheckboxGroup
              vertical
              value={d.occHazards}
              onChange={(v) => updateField('occHazards', withExclusiveNone(d.occHazards, v, 'none'))}
              options={HAZARD_KEYS.map((key) => ({ value: key, label: OCC_HAZARD_LABELS[key][language] }))}
            />
          </FormField>
          )}

          {hasChemical && (
            <FormField
              label={isTh ? 'สารเคมีที่สัมผัสคืออะไร (เลือกได้หลายข้อ)' : 'Which chemicals? (select all that apply)'}
              hint={isTh ? 'เช่น ยาฆ่าหญ้า ยาฆ่าแมลง ตัวทำละลาย โลหะหนัก' : 'For example weed killer, insecticide, solvents, heavy metals'}
            >
              <CheckboxGroup
                vertical
                value={d.occChemicals}
                onChange={(v) => updateField('occChemicals', v)}
                options={CHEMICAL_KEYS.map((key) => ({ value: key, label: CHEMICAL_LABELS[key][language] }))}
              />
            </FormField>
          )}
          {hasChemical && d.occChemicals.includes('other_chemical') && (
            <FormField label={isTh ? 'ระบุชื่อสารเคมีอื่น ๆ' : 'Name the other chemical'}>
              <input
                type="text"
                className="text-input"
                value={d.occChemicalOther}
                onChange={(e) => updateField('occChemicalOther', e.target.value)}
              />
            </FormField>
          )}

        </>
      )}

      {part === 2 && (
        <>
          {hasPhysical && (
            <FormField label={isTh ? 'สิ่งแวดล้อมทางกายภาพที่สัมผัส' : 'Which physical conditions?'}>
              <CheckboxGroup
                vertical
                value={d.occPhysical}
                onChange={(v) => updateField('occPhysical', v)}
                options={PHYSICAL_KEYS.map((key) => ({ value: key, label: PHYSICAL_LABELS[key][language] }))}
              />
            </FormField>
          )}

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
        </>
      )}
    </div>
  );
}
