import { useLanguage } from '../../../i18n/LanguageContext';
import { EDUCATION_OPTIONS } from '../../../data/educationOptions';
import { useScreening } from '../../../context/ScreeningContext';
import { FormField } from '../../common/FormField';
import { RadioGroup } from '../../common/RadioGroup';
import { SCHEME_LABELS } from '../../../data/planItems';
import type { CoverageScheme } from '../../../types/screening';
import { AreaFields } from '../shared/AreaFields';
import { CheckboxGroup } from '../../common/CheckboxGroup';
import { withExclusiveNone } from '../../../utils/exclusiveNone';
import { FormNumber } from '../../common/FormNumber';

const SCHEME_KEYS: CoverageScheme[] = ['uc', 'sss', 'csmbs', 'kmitl_group', 'self', 'unknown'];

/**
 * Short "basics" step for a stand-alone module test (Targeted pathway): only what
 * the module's rules need - age and sex for everyone, education for the memory
 * module (recorded only), pregnancy for vaccines / weight & sugar, plus the area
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
      <FormNumber
        label={t.fields.age}
        required
        value={d.ageYears}
        onChange={(v) => updateField('ageYears', v)}
        min={15}
        max={120}
        startAt={30}
      />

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
        <FormNumber
          label={t.fields.gestationalWeeks}
          value={d.gestationalWeeks}
          onChange={(v) => updateField('gestationalWeeks', v)}
          min={1}
          max={45}
          startAt={20}
        />
      )}

      {module === 'memory' && (
        <>
          <FormField label={t.fields.educationLevel} wide>
            <RadioGroup
              name="educationLevel"
              columns={4}
              value={d.educationLevel}
              onChange={(v) => updateField('educationLevel', v)}
              options={EDUCATION_OPTIONS.map((o) => ({ value: o.value, label: o.label[language] }))}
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
        label={isTh ? 'สิทธิการรักษาของท่าน (เลือกได้มากกว่า 1)' : 'Your health coverage (choose all that apply)'}
        hint={isTh ? 'ไม่บังคับ · ใช้บอกค่าใช้จ่ายในคำแนะนำเท่านั้น' : 'Optional · used only to explain costs'}
      >
        <CheckboxGroup
          vertical
          value={d.coverageSchemes}
          onChange={(v) => updateField('coverageSchemes', withExclusiveNone(d.coverageSchemes, v, 'unknown'))}
          options={SCHEME_KEYS.map((key) => ({
            value: key,
            label: key === 'unknown' ? (isTh ? 'ไม่ทราบ / ไม่แน่ใจ' : 'Not sure') : SCHEME_LABELS[key][language],
          }))}
        />
      </FormField>
    </div>
  );
}
