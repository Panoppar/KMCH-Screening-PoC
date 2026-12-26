import { useLanguage } from '../../../i18n/LanguageContext';
import type { StepPartProps } from 'kmch-screening-engine/utils/stepParts';
import { useScreening } from '../../../context/ScreeningContext';
import { FormField } from '../../common/FormField';
import { RadioGroup } from '../../common/RadioGroup';
import { AreaFields } from '../shared/AreaFields';
import { CheckboxGroup } from '../../common/CheckboxGroup';
import { withExclusiveNone } from 'kmch-screening-engine/utils/exclusiveNone';
import { SCHEME_LABELS } from 'kmch-screening-engine/data/planItems';
import type { CoverageScheme } from 'kmch-screening-engine/types/screening';
import { FormNumber } from '../../common/FormNumber';
import { GraduationCap, Mars, Stethoscope, Users, Venus } from 'lucide-react';
import { SuggestInput } from '../../common/SuggestInput';

/** Suggested occupations (free text is still allowed). Stored as the words the person picked or typed. */
const OCCUPATIONS = [
  { th: 'รับจ้าง/ลูกจ้าง', en: 'Employee / hired worker' },
  { th: 'ค้าขาย', en: 'Trader / seller' },
  { th: 'รับราชการ/ข้าราชการบำนาญ', en: 'Civil servant / retired civil servant' },
  { th: 'ธุรกิจส่วนตัว', en: 'Own business' },
  { th: 'เกษตรกร', en: 'Farmer' },
  { th: 'รัฐวิสาหกิจ', en: 'State enterprise' },
];

const SCHEME_KEYS: CoverageScheme[] = ['uc', 'sss', 'csmbs', 'self', 'unknown'];

/**
 * Feature 3 demo: fields are hidden rather than just disabled when not
 * relevant - pregnancy only appears for sex=female, gestational age only
 * appears once pregnant=yes, and the employer name field only appears once
 * the user says they are visiting through a contract/employer.
 */
export function DemographicsStep({ part = 0 }: StepPartProps) {
  const { language, t } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';
  return (
    <div>
      {part === 0 && (
        <>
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
                { value: 'male', label: t.fields.male, icon: <Mars size={18} /> },
                { value: 'female', label: t.fields.female, icon: <Venus size={18} /> },
              ]}
            />
          </FormField>

          {d.sex === 'female' && (
            <FormField required label={t.fields.pregnant}>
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

          {d.sex === 'female' && d.pregnant === 'yes' && (
            <FormNumber
              label={t.fields.gestationalWeeks}
              value={d.gestationalWeeks}
              onChange={(v) => updateField('gestationalWeeks', v)}
              min={1}
              max={45}
              startAt={20}
            />
          )}

          <FormField required label={t.fields.personType}>
            <RadioGroup
              name="personType"
              value={d.personType}
              onChange={(v) => updateField('personType', v)}
              options={[
                { value: 'student', label: isTh ? 'นักศึกษา สจล.' : 'KMITL student', icon: <GraduationCap size={18} /> },
                { value: 'staff', label: isTh ? 'บุคลากร สจล.' : 'KMITL staff', icon: <Stethoscope size={18} /> },
                { value: 'general', label: isTh ? 'บุคคลทั่วไป (รวมผู้มาตามสัญญาหน่วยงาน)' : 'General public (incl. contract partners)', icon: <Users size={18} /> },
              ]}
            />
          </FormField>
        </>
      )}

      {part === 1 && (
        <>
          <FormField required
            label={isTh ? 'สิทธิการรักษาของท่าน (เลือกได้มากกว่า 1)' : 'Your health coverage (choose all that apply)'}
            hint={isTh ? 'ใช้บอกค่าใช้จ่ายในแผนดูแลสุขภาพเท่านั้น ไม่มีผลต่อการประเมินความเสี่ยง' : 'Used only to explain costs in your plan; it does not change your risk assessment'}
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

          {/* Stored as throughContract (yes = through an employer / contract partner) for the
              engine; the API sends it as arrival_route = self | employer plus employer_name. */}
          <FormField required label={t.fields.throughContract}>
            <RadioGroup
              name="arrivalRoute"
              value={d.throughContract}
              onChange={(v) => updateField('throughContract', v)}
              options={[
                // No tick/cross pictures: the stored yes/no is not what these answers mean.
                { value: 'no', label: isTh ? 'มาด้วยตนเอง' : 'On my own', icon: null },
                {
                  value: 'yes',
                  label: isTh
                    ? 'มาตามสัญญาของนายจ้างหรือหน่วยงานคู่สัญญา'
                    : 'Under a contract of my employer or a partner organisation',
                  icon: null,
                },
              ]}
            />
          </FormField>

          {d.throughContract === 'yes' && (
            <FormField
              required
              label={t.fields.employerName}
              hint={isTh ? 'ใช้จับคู่กับสัญญาและแพ็กเกจตรวจสุขภาพตามความเสี่ยงจากงาน' : 'Used to match your contract and work-related check-up package'}
            >
              <input
                type="text"
                className="text-input"
                autoComplete="organization"
                value={d.employerName}
                onChange={(e) => updateField('employerName', e.target.value)}
              />
            </FormField>
          )}
        </>
      )}

      {part === 2 && (
        <>
          <AreaFields />

          <FormField
            label={t.fields.occupation}
            hint={isTh ? 'เลือกจากรายการ หรือพิมพ์เองหากไม่มีในรายการ' : 'Pick one, or type your own if it is not listed'}
          >
            <SuggestInput
              value={d.occupation}
              onChange={(v) => updateField('occupation', v)}
              suggestions={OCCUPATIONS.map((o) => o[language])}
              listLabel={isTh ? 'อาชีพที่พบบ่อย' : 'Common occupations'}
              autoComplete="organization-title"
            />
          </FormField>
        </>
      )}
    </div>
  );
}
