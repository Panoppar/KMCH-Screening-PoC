import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { CHRONIC_LABELS } from '../../../data/formOptionLabels';
import { FormField } from '../../common/FormField';
import { CheckboxGroup } from '../../common/CheckboxGroup';
import { RadioGroup } from '../../common/RadioGroup';
import { withExclusiveNone } from '../../../utils/exclusiveNone';
import type { ChronicGroup, Complication, VaccineAffectingCondition } from '../../../types/screening';

const CHRONIC_KEYS: ChronicGroup[] = [
  'none',
  'diabetes',
  'hypertension',
  'ckd',
  'ihd',
  'stroke',
  'copd_asthma',
  'cancer',
  'other',
];

export function HistoryStep() {
  const { language, t } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';

  const hasDmOrHt = d.chronicConditions.includes('diabetes') || d.chronicConditions.includes('hypertension');
  const vaccineConditionLabels: Record<VaccineAffectingCondition, string> = {
    none: isTh ? 'ไม่มี' : 'None of these',
    immunocompromised: isTh ? 'ภูมิคุ้มกันต่ำ (เช่น ใช้ยากดภูมิ ติดเชื้อเอชไอวี)' : 'Weak immunity (e.g. immune-suppressing drugs, HIV)',
    asplenia: isTh ? 'ไม่มีม้าม / ตัดม้ามออก' : 'No spleen / spleen removed',
    thalassemia: isTh ? 'ธาลัสซีเมีย' : 'Thalassemia',
  };

  return (
    <div>
      <FormField label={isTh ? 'โรคประจำตัว (เลือกได้หลายข้อ)' : 'Chronic conditions (select all that apply)'}>
        <CheckboxGroup
          vertical
          value={d.chronicConditions}
          onChange={(v) => updateField('chronicConditions', withExclusiveNone(d.chronicConditions, v, 'none'))}
          options={CHRONIC_KEYS.map((key) => ({ value: key, label: CHRONIC_LABELS[key][language] }))}
        />
      </FormField>

      {d.chronicConditions.includes('other') && (
        <FormField
          label={isTh ? 'โรคอื่น ๆ คือโรคอะไร' : 'Which other condition?'}
          hint={isTh ? 'เจ้าหน้าที่จะช่วยจัดกลุ่มโรคให้ภายหลัง' : 'Staff will help classify it later'}
        >
          <input
            type="text"
            className="text-input"
            value={d.chronicOtherText}
            onChange={(e) => updateField('chronicOtherText', e.target.value)}
          />
        </FormField>
      )}

      <FormField
        label={isTh ? 'มีภาวะต่อไปนี้หรือไม่ (มีผลต่อการแนะนำวัคซีน)' : 'Do you have any of these? (affects vaccine advice)'}
      >
        <CheckboxGroup
          vertical
          value={d.vaccineAffectingConditions}
          onChange={(v) =>
            updateField('vaccineAffectingConditions', withExclusiveNone(d.vaccineAffectingConditions, v, 'none'))
          }
          options={(['none', 'immunocompromised', 'asplenia', 'thalassemia'] as VaccineAffectingCondition[]).map((key) => ({
            value: key,
            label: vaccineConditionLabels[key],
          }))}
        />
      </FormField>

      {/* Feature 3: the whole DM/HT follow-up block is hidden unless relevant. */}
      {hasDmOrHt && (
        <div className="card" style={{ background: 'var(--accent-light-blue)', borderStyle: 'dashed' }}>
          <p className="text-muted mb-0">
            {isTh
              ? 'สำหรับผู้ที่เป็นเบาหวานหรือความดันโลหิตสูง'
              : 'For those with diabetes or hypertension'}
          </p>
          <FormField label={isTh ? 'ตอนนี้กินยาเบาหวาน/ความดันอยู่หรือไม่' : 'Currently taking DM/HT medication?'}>
            <RadioGroup
              name="onDmHtMed"
              value={d.onDmHtMed}
              onChange={(v) => updateField('onDmHtMed', v)}
              options={[
                { value: 'no', label: t.common.no },
                { value: 'yes', label: t.common.yes },
              ]}
            />
          </FormField>
          <FormField label={isTh ? 'ใน 6 เดือนที่ผ่านมาได้พบแพทย์ตามนัดหรือไม่' : 'Seen a doctor per appointment in the last 6 months?'}>
            <RadioGroup
              name="dmHtFollowup6m"
              value={d.dmHtFollowup6m}
              onChange={(v) => updateField('dmHtFollowup6m', v)}
              options={[
                { value: 'no', label: t.common.no },
                { value: 'yes', label: t.common.yes },
              ]}
            />
          </FormField>
          <FormField label={isTh ? 'แพทย์เคยบอกว่ามีโรคแทรกซ้อนที่ส่วนใดหรือไม่' : 'Has a doctor told you about complications?'}>
            <CheckboxGroup
              vertical
              value={d.complications}
              onChange={(v) => updateField('complications', withExclusiveNone<Complication>(d.complications, v, 'none'))}
              options={[
                { value: 'none', label: isTh ? 'ไม่มีโรคแทรกซ้อน' : 'No complications' },
                { value: 'eye', label: isTh ? 'ตา' : 'Eye' },
                { value: 'kidney', label: isTh ? 'ไต' : 'Kidney' },
                { value: 'foot', label: isTh ? 'เท้า/แผล' : 'Foot/wound' },
                { value: 'heart', label: isTh ? 'หัวใจ' : 'Heart' },
                { value: 'brain', label: isTh ? 'หลอดเลือดสมอง' : 'Cerebrovascular' },
                { value: 'unknown', label: t.common.unknown },
              ]}
            />
          </FormField>
          {d.complications.some((c) => c !== 'unknown' && c !== 'none') && (
            <FormField label={isTh ? 'เพิ่งทราบว่ามีโรคแทรกซ้อนในช่วง 1 เดือนนี้หรือไม่' : 'Complication newly found within the last month?'}>
              <RadioGroup
                name="complicationNewThisMonth"
                value={d.complicationNewThisMonth}
                onChange={(v) => updateField('complicationNewThisMonth', v)}
                options={[
                  { value: 'no', label: t.common.no },
                  { value: 'yes', label: t.common.yes },
                ]}
              />
            </FormField>
          )}
        </div>
      )}

      <FormField label={isTh ? 'พ่อ แม่ พี่ หรือน้อง เป็นเบาหวานหรือไม่' : 'Parent or sibling with diabetes?'}>
        <RadioGroup
          name="familyHxDiabetes"
          value={d.familyHxDiabetes}
          onChange={(v) => updateField('familyHxDiabetes', v)}
          options={[
            { value: 'no', label: t.common.no },
            { value: 'yes', label: t.common.yes },
            { value: 'unknown', label: t.common.unknown },
          ]}
        />
      </FormField>

      <FormField label={isTh ? 'ยาที่ใช้ประจำ (จำนวนรายการ นับรวมสมุนไพร/อาหารเสริมที่กินทุกวัน)' : 'Regular medications (count, incl. daily herbs/supplements)'}>
        <input
          type="number"
          className="number-input"
          min={0}
          value={d.medCount ?? ''}
          onChange={(e) => updateField('medCount', e.target.value === '' ? null : Number(e.target.value))}
        />
      </FormField>

      <div className="flex-row">
        <FormField label={isTh ? 'นอนโรงพยาบาลใน 12 เดือนที่ผ่านมา (ครั้ง)' : 'Hospital admissions in last 12 months'}>
          <input
            type="number"
            className="number-input"
            min={0}
            value={d.admit12m ?? 0}
            onChange={(e) => updateField('admit12m', Number(e.target.value))}
          />
        </FormField>
        <FormField label={isTh ? 'ไปห้องฉุกเฉินใน 12 เดือนที่ผ่านมา (ครั้ง)' : 'ER visits in last 12 months'}>
          <input
            type="number"
            className="number-input"
            min={0}
            value={d.er12m ?? 0}
            onChange={(e) => updateField('er12m', Number(e.target.value))}
          />
        </FormField>
      </div>
    </div>
  );
}
