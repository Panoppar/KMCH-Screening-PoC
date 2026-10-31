import { useState } from 'react';
import { useLanguage } from '../../../i18n/LanguageContext';
import type { StepPartProps } from '../../../utils/stepParts';
import { useScreening } from '../../../context/ScreeningContext';
import { FormField } from '../../common/FormField';
import { RadioGroup } from '../../common/RadioGroup';
import { CheckboxGroup } from '../../common/CheckboxGroup';
import { CERT_LABELS } from '../../../data/occupationLabels';
import { withExclusiveNone } from '../../../utils/exclusiveNone';
import { Button } from '../../common/Button';
import { AreaFields } from '../shared/AreaFields';
import { SCHEME_LABELS } from '../../../data/planItems';
import type { CertPurpose, ChildInCare, CoverageScheme } from '../../../types/screening';
import { FormNumber } from '../../common/FormNumber';
import { GraduationCap, Mars, Stethoscope, Users, Venus } from 'lucide-react';

const SCHEME_KEYS: CoverageScheme[] = ['uc', 'sss', 'csmbs', 'kmitl_group', 'self', 'unknown'];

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
  const [hasChildren, setHasChildren] = useState<'yes' | 'no' | null>(
    d.childrenInCare.length > 0 ? 'yes' : null,
  );

  function addChild() {
    const child: ChildInCare = { id: `c-${Date.now()}`, ageYears: null };
    updateField('childrenInCare', [...d.childrenInCare, child]);
  }

  function updateChildAge(id: string, age: number | null) {
    updateField(
      'childrenInCare',
      d.childrenInCare.map((c) => (c.id === id ? { ...c, ageYears: age } : c)),
    );
  }

  function removeChild(id: string) {
    updateField('childrenInCare', d.childrenInCare.filter((c) => c.id !== id));
  }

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

          <FormField label={t.fields.personType}>
            <RadioGroup
              name="personType"
              value={d.personType}
              onChange={(v) => updateField('personType', v)}
              options={[
                { value: 'student', label: isTh ? 'นักศึกษา สจล.' : 'KMITL student', icon: <GraduationCap size={18} /> },
                { value: 'staff', label: isTh ? 'บุคลากร สจล./รพ.' : 'KMITL/hospital staff', icon: <Stethoscope size={18} /> },
                { value: 'general', label: isTh ? 'บุคคลทั่วไป' : 'General public', icon: <Users size={18} /> },
              ]}
            />
          </FormField>
        </>
      )}

      {part === 1 && (
        <>
          <FormField
            label={isTh ? 'สิทธิการรักษาของท่าน' : 'Your health coverage'}
            hint={isTh ? 'ใช้บอกค่าใช้จ่ายในแผนดูแลสุขภาพเท่านั้น ไม่มีผลต่อการประเมินความเสี่ยง' : 'Used only to explain costs in your plan; it does not change your risk assessment'}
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

          <FormField label={t.fields.throughContract}>
            <RadioGroup
              name="throughContract"
              value={d.throughContract}
              onChange={(v) => updateField('throughContract', v)}
              options={[
                { value: 'no', label: t.common.no },
                { value: 'yes', label: t.common.yes },
              ]}
            />
          </FormField>

          {d.throughContract === 'yes' && (
            <FormField label={t.fields.employerName}>
              <input
                type="text"
                className="text-input"
                value={d.employerName}
                onChange={(e) => updateField('employerName', e.target.value)}
              />
            </FormField>
          )}

          <AreaFields />

          <FormField label={t.fields.occupation}>
            <input
              type="text"
              className="text-input"
              value={d.occupation}
              onChange={(e) => updateField('occupation', e.target.value)}
            />
          </FormField>
        </>
      )}

      {part === 2 && (
        <>
          <FormField
            label={isTh ? 'ตอนนี้ต้องใช้ใบรับรองแพทย์หรือผลตรวจสุขภาพเพื่อเรื่องใดหรือไม่ (เลือกได้หลายข้อ)' : 'Do you need a medical certificate or health-check result for any of these? (select all)'}
            hint={isTh ? 'เช่น ทำใบขับขี่ สมัครเรียนต่อ ฝึกงาน สมัครงาน — เพื่อแนะนำการตรวจที่ตรงกับสิ่งที่ต้องใช้' : 'For example a driving licence, study, internship or job — so we can suggest the right check'}
          >
            <CheckboxGroup
              vertical
              value={d.healthCertPurposes}
              onChange={(v) => updateField('healthCertPurposes', withExclusiveNone<CertPurpose>(d.healthCertPurposes, v, 'none'))}
              options={(['none', 'driving_license', 'study', 'job'] as CertPurpose[]).map((key) => ({
                value: key,
                label: CERT_LABELS[key][language],
              }))}
            />
          </FormField>

          <FormField label={isTh ? 'มีเด็กอายุ 0-14 ปีที่ท่านดูแลหรือไม่' : 'Do you care for any children aged 0-14?'}>
            <RadioGroup
              name="hasChildren"
              value={hasChildren}
              onChange={(v) => {
                setHasChildren(v);
                if (v === 'no') updateField('childrenInCare', []);
                if (v === 'yes' && d.childrenInCare.length === 0) addChild();
              }}
              options={[
                { value: 'no', label: isTh ? 'ไม่มี' : 'No' },
                { value: 'yes', label: isTh ? 'มี' : 'Yes' },
              ]}
            />
            {hasChildren === 'yes' && d.childrenInCare.map((child, index) => (
              <div key={child.id} className="flex-row mt-1">
                <FormNumber
                  label={isTh ? `อายุเด็กคนที่ ${index + 1} (ปี)` : `Child ${index + 1} age (years)`}
                  value={child.ageYears}
                  onChange={(v) => updateChildAge(child.id, v)}
                  min={0}
                  max={14}
                  startAt={5}
                />
                <Button variant="ghost" size="sm" onClick={() => removeChild(child.id)}>
                  {t.common.remove}
                </Button>
              </div>
            ))}
            {hasChildren === 'yes' && (
              <Button variant="outline" size="sm" onClick={addChild} className="mt-2">
                + {isTh ? 'เพิ่มเด็กอีกคน' : 'Add another child'}
              </Button>
            )}
          </FormField>
        </>
      )}
    </div>
  );
}
