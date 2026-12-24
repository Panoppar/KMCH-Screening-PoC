import { useLanguage } from '../../../i18n/LanguageContext';
import type { StepPartProps } from 'kmch-screening-engine/utils/stepParts';
import { useScreening } from '../../../context/ScreeningContext';
import { OCC_HAZARD_LABELS } from 'kmch-screening-engine/data/careRuleTables';
import {
  CHEMICAL_LABELS,
  INDUSTRY_LABELS,
  PHYSICAL_LABELS,
  WORK_SETTING_LABELS,
} from 'kmch-screening-engine/data/occupationLabels';
import { FormField } from '../../common/FormField';
import { CheckboxGroup } from '../../common/CheckboxGroup';
import { RadioGroup } from '../../common/RadioGroup';
import { FormNumber } from '../../common/FormNumber';
import type {
  OccChemical,
  OccHazardCategory,
  OccIndustry,
  OccPhysical,
  OccWorkSetting,
} from 'kmch-screening-engine/types/screening';

type WorkChoice = 'not_working' | OccHazardCategory;
const HAZARD_KEYS: OccHazardCategory[] = ['chemical', 'biological', 'radiation', 'physical', 'other_env'];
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
 * Work step: asked once. Part 0 (everyone) - which hazards the person meets at
 * work; parts 1-2 (only when they meet one, or came through an employer
 * contract) - job, workplace and the hazard details. The more precisely the person describes the work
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

  // The one work question everyone answers (part 0). Details follow only for
  // someone who meets a hazard or came through an employer contract.
  const workValue: WorkChoice[] =
    d.workGateAnswer === 'not_working'
      ? ['not_working']
      : d.workGateAnswer === 'no_exposure'
        ? ['none']
        : d.occHazards.filter((h) => h !== 'none');

  function setWork(next: WorkChoice[]) {
    const added = next.filter((v) => !workValue.includes(v));
    if (added.includes('not_working')) {
      updateField('workGateAnswer', 'not_working');
      updateField('occHazards', []);
    } else if (added.includes('none')) {
      updateField('workGateAnswer', 'no_exposure');
      updateField('occHazards', ['none']);
    } else {
      const hazards = next.filter((v): v is OccHazardCategory => v !== 'not_working' && v !== 'none');
      updateField('workGateAnswer', hazards.length ? 'exposed' : null);
      updateField('occHazards', hazards);
    }
  }

  return (
    <div>
      {part === 1 && (
        <>
          <FormField label={isTh ? 'ลักษณะงาน/ตำแหน่ง' : 'Job title / role'}>
            <input
              type="text"
              className="text-input"
              value={d.occJobTitle}
              onChange={(e) => updateField('occJobTitle', e.target.value)}
            />
          </FormField>

          <FormField required label={isTh ? 'ทำงานในลักษณะใด' : 'What kind of work setting?'}>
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
              <FormField required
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
                <FormField required label={isTh ? 'ระบุประเภทสินค้า/งาน' : 'Specify the product / work'}>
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

      {part === 0 && (
        <FormField required
          label={isTh ? 'ในงานปัจจุบัน ท่านเจอสิ่งเหล่านี้เป็นประจำหรือไม่ (เลือกได้หลายข้อ)' : 'At your current job, which of these do you regularly meet? (select all that apply)'}
          hint={
            isTh
              ? 'สารเคมี/ฝุ่น · เชื้อโรค · รังสี · เสียงดัง/ความร้อน/ความเย็น/เครื่องสั่น · ที่สูง/ที่อับอากาศ/ยกของหนัก'
              : 'Chemicals/dust · pathogens · radiation · noise/heat/cold/vibration · heights/confined spaces/heavy lifting'
          }
        >
          <CheckboxGroup<WorkChoice>
            vertical
            value={workValue}
            onChange={setWork}
            options={[
              { value: 'not_working', label: isTh ? 'ไม่ได้ทำงาน' : 'Not currently working' },
              { value: 'none', label: isTh ? 'ทำงาน แต่ไม่เจอสิ่งเหล่านี้' : 'Working, none of these' },
              ...HAZARD_KEYS.map((key) => ({ value: key, label: OCC_HAZARD_LABELS[key][language] })),
            ]}
          />
        </FormField>
      )}

      {part === 2 && (
        <>
          {hasChemical && (
            <FormField required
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
            <FormField required label={isTh ? 'ระบุชื่อสารเคมีอื่น ๆ' : 'Name the other chemical'}>
              <input
                type="text"
                className="text-input"
                value={d.occChemicalOther}
                onChange={(e) => updateField('occChemicalOther', e.target.value)}
              />
            </FormField>
          )}

          {hasPhysical && (
            <FormField required label={isTh ? 'สิ่งแวดล้อมทางกายภาพที่สัมผัส' : 'Which physical conditions?'}>
              <CheckboxGroup
                vertical
                value={d.occPhysical}
                onChange={(v) => updateField('occPhysical', v)}
                options={PHYSICAL_KEYS.map((key) => ({ value: key, label: PHYSICAL_LABELS[key][language] }))}
              />
            </FormField>
          )}

          <FormField required label={isTh ? 'นายจ้างแจ้งระดับความเสี่ยงของงานหรือไม่' : 'Employer-declared risk level'}>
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
