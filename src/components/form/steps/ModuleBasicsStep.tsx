import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { FormField } from '../../common/FormField';
import { RadioGroup } from '../../common/RadioGroup';
import { SCHEME_LABELS } from '../../../data/planItems';
import type { CoverageScheme } from '../../../types/screening';
import { AreaFields } from '../shared/AreaFields';

const SCHEME_KEYS: CoverageScheme[] = ['uc', 'sss', 'csmbs', 'kmitl_group', 'self', 'unknown'];

/**
 * Short "basics" step for a stand-alone module test (Targeted pathway): only what
 * the module's rules need - age and sex for everyone, education for the memory
 * module (MMSE cut-off), pregnancy for vaccines / weight & sugar, plus the area
 * (planning only) and coverage (cost wording). Everything typed here is kept if
 * the person continues to the whole-health screening.
 */
export function ModuleBasicsStep() {
  const { language, t } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';
  const module = state.targetedModule;
  const asksPregnancy = module === 'vaccines' || module === 'metabolic';

  return (
    <div>
      <FormField label={t.fields.age} required>
        <input
          type="number"
          className="number-input"
          min={15}
          max={120}
          value={d.ageYears ?? ''}
          onChange={(e) => updateField('ageYears', e.target.value === '' ? null : Number(e.target.value))}
        />
      </FormField>

      <FormField label={t.fields.sex} required>
        <RadioGroup
          name="sex"
          value={d.sex}
          onChange={(v) => updateField('sex', v)}
          options={[
            { value: 'male', label: t.fields.male },
            { value: 'female', label: t.fields.female },
          ]}
        />
      </FormField>

      {asksPregnancy && d.sex === 'female' && (
        <FormField label={t.fields.pregnant}>
          <RadioGroup
            name="pregnant"
            value={d.pregnant}
            onChange={(v) => updateField('pregnant', v)}
            options={[
              { value: 'no', label: t.common.no },
              { value: 'yes', label: t.common.yes },
            ]}
          />
        </FormField>
      )}
      {asksPregnancy && d.sex === 'female' && d.pregnant === 'yes' && (
        <FormField label={t.fields.gestationalWeeks}>
          <input
            type="number"
            className="number-input"
            min={1}
            max={45}
            value={d.gestationalWeeks ?? ''}
            onChange={(e) => updateField('gestationalWeeks', e.target.value === '' ? null : Number(e.target.value))}
          />
        </FormField>
      )}

      {module === 'memory' && (
        <>
          <FormField label={t.fields.educationLevel}>
            <RadioGroup
              name="educationLevel"
              vertical
              value={d.educationLevel}
              onChange={(v) => updateField('educationLevel', v)}
              options={[
                { value: 'none', label: isTh ? 'ไม่ได้เรียนหนังสือ' : 'No formal education' },
                { value: 'primary_1_4', label: isTh ? 'ประถม 1-4' : 'Primary 1-4' },
                { value: 'primary_5_6', label: isTh ? 'ประถม 5-6' : 'Primary 5-6' },
                { value: 'above_primary', label: isTh ? 'สูงกว่าประถม' : 'Above primary' },
              ]}
            />
          </FormField>
          <FormField
            label={
              isTh
                ? 'ท่านหรือคนใกล้ชิดสังเกตว่าความจำของท่านแย่ลงกว่าเดิมหรือไม่'
                : 'Have you or someone close noticed your memory getting worse?'
            }
          >
            <RadioGroup
              name="memoryGateAnswer"
              value={d.memoryGateAnswer}
              onChange={(v) => updateField('memoryGateAnswer', v)}
              options={[
                { value: 'no', label: t.common.no },
                { value: 'yes', label: t.common.yes },
                { value: 'unsure', label: isTh ? 'ไม่แน่ใจ' : 'Not sure' },
              ]}
            />
          </FormField>
        </>
      )}

      <AreaFields />

      <FormField
        label={isTh ? 'สิทธิการรักษาของท่าน' : 'Your health coverage'}
        hint={isTh ? 'ไม่บังคับ · ใช้บอกค่าใช้จ่ายในคำแนะนำเท่านั้น' : 'Optional · used only to explain costs'}
      >
        <RadioGroup
          name="coverageScheme"
          vertical
          value={d.coverageScheme}
          onChange={(v) => updateField('coverageScheme', v)}
          options={SCHEME_KEYS.map((key) => ({
            value: key,
            label: key === 'unknown' ? (isTh ? 'ไม่ทราบ / ไม่แน่ใจ' : 'Not sure') : SCHEME_LABELS[key][language],
          }))}
        />
      </FormField>
    </div>
  );
}
