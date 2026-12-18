import { useLanguage } from '../../../i18n/LanguageContext';
import { hasDmHtFollowup, historyPartSlugs, type StepPartProps } from '../../../utils/stepParts';
import { useScreening } from '../../../context/ScreeningContext';
import { CHRONIC_LABELS } from '../../../data/formOptionLabels';
import { FormField } from '../../common/FormField';
import { CheckboxGroup } from '../../common/CheckboxGroup';
import { RadioGroup } from '../../common/RadioGroup';
import { withExclusiveNone } from '../../../utils/exclusiveNone';
import type { ChronicGroup, Complication, FamilyCondition, VaccineAffectingCondition } from '../../../types/screening';
import { Counter } from '../../kq/Counter';
import { BedDouble, Bean, Brain, Eye, Footprints, Heart, Pill, Siren } from 'lucide-react';
import { BodyMap } from '../../kq';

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

export const FAMILY_OPTIONS: Array<{ value: FamilyCondition; th: string; en: string }> = [
  { value: 'none', th: 'ไม่มีโรคประจำตัว', en: 'No conditions' },
  { value: 'diabetes', th: 'เบาหวาน', en: 'Diabetes' },
  { value: 'hypertension', th: 'ความดันโลหิตสูง', en: 'High blood pressure' },
  { value: 'heart', th: 'โรคหัวใจ', en: 'Heart disease' },
  { value: 'cancer', th: 'มะเร็ง', en: 'Cancer' },
  { value: 'thalassemia', th: 'ธาลัสซีเมีย / พาหะธาลัสซีเมีย', en: 'Thalassemia / thalassemia carrier' },
  { value: 'g6pd', th: 'ภาวะพร่องเอนไซม์ G6PD (จี-ซิกส์-พีดี)', en: 'G6PD deficiency' },
  { value: 'color_blind', th: 'ตาบอดสี', en: 'Colour blindness' },
  { value: 'other', th: 'อื่น ๆ', en: 'Other' },
];

export function HistoryStep({ part = 0 }: StepPartProps) {
  const { language, t } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';

  const hasDmOrHt = hasDmHtFollowup(d);
  const slugs = historyPartSlugs(hasDmOrHt);
  const slug = slugs[part] ?? slugs[slugs.length - 1];
  const vaccineConditionLabels: Record<VaccineAffectingCondition, string> = {
    none: isTh ? 'ไม่มี' : 'None of these',
    immunocompromised: isTh ? 'ภูมิคุ้มกันต่ำ (เช่น ใช้ยากดภูมิ ติดเชื้อเอชไอวี)' : 'Weak immunity (e.g. immune-suppressing drugs, HIV)',
    asplenia: isTh ? 'ไม่มีม้าม / ตัดม้ามออก' : 'No spleen / spleen removed',
    thalassemia: isTh ? 'โรคธาลัสซีเมีย (หากเป็นพาหะตอบ "ไม่มี")' : 'Thalassemia disease (if only a carrier, answer "None")',
  };

  return (
    <div>
      {slug === 'chronic' && (
        <>
          <FormField required label={isTh ? 'ท่านมีโรคประจำตัว อาการ หรือ ภาวะต่อไปนี้หรือไม่ (เลือกตอบได้หลายข้อ)' : 'Do you have any of the following conditions, symptoms or states? (select all that apply)'}>
            <CheckboxGroup
              vertical
              value={d.chronicConditions}
              onChange={(v) => updateField('chronicConditions', withExclusiveNone(d.chronicConditions, v, 'none'))}
              options={CHRONIC_KEYS.map((key) => ({ value: key, label: CHRONIC_LABELS[key][language] }))}
            />
          </FormField>

          {d.chronicConditions.includes('other') && (
            <FormField required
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
        </>
      )}

      {slug === 'vaccineConditions' && (
        <FormField required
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
      )}

      {slug === 'dmHt' && (
        <div className="card" style={{ background: 'var(--accent-light-blue)', borderStyle: 'dashed' }}>
          <p className="text-muted mb-0">
            {isTh ? 'สำหรับผู้ที่เป็นเบาหวานหรือความดันโลหิตสูง' : 'For those with diabetes or hypertension'}
          </p>
          <FormField required label={isTh ? 'ตอนนี้กินยาเบาหวาน/ความดันอยู่หรือไม่' : 'Currently taking DM/HT medication?'}>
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
          <FormField required label={isTh ? 'ใน 6 เดือนที่ผ่านมาได้พบแพทย์ตามนัดหรือไม่' : 'Seen a doctor per appointment in the last 6 months?'}>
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
          <FormField required label={isTh ? 'แพทย์เคยบอกว่ามีโรคแทรกซ้อนที่ส่วนใดหรือไม่' : 'Has a doctor told you about complications?'}>
            <BodyMap
              selected={d.complications}
              onToggle={(id) => {
                const c = id as Complication;
                const next = d.complications.includes(c)
                  ? d.complications.filter((x) => x !== c)
                  : [...d.complications, c];
                updateField('complications', withExclusiveNone<Complication>(d.complications, next, 'none'));
              }}
              parts={[
                { id: 'brain', label: isTh ? 'หลอดเลือดสมอง' : 'Cerebrovascular', icon: <Brain size={18} />, x: 180, y: 32, side: 'left' },
                { id: 'heart', label: isTh ? 'หัวใจ' : 'Heart', icon: <Heart size={18} />, x: 192, y: 132, side: 'left' },
                { id: 'eye', label: isTh ? 'ตา' : 'Eye', icon: <Eye size={18} />, x: 188, y: 54, side: 'right' },
                { id: 'kidney', label: isTh ? 'ไต' : 'Kidney', icon: <Bean size={18} />, x: 200, y: 188, side: 'right' },
                { id: 'foot', label: isTh ? 'เท้า/แผล' : 'Foot/wound', icon: <Footprints size={18} />, x: 198, y: 362, side: 'right' },
              ]}
            />
            <CheckboxGroup
              value={d.complications}
              onChange={(v) => updateField('complications', withExclusiveNone<Complication>(d.complications, v, 'none'))}
              options={[
                { value: 'none', label: isTh ? 'ไม่มีโรคแทรกซ้อน' : 'No complications' },
                { value: 'unknown', label: t.common.unknown },
              ]}
            />
          </FormField>
          {d.complications.some((c) => c !== 'unknown' && c !== 'none') && (
            <FormField required label={isTh ? 'เพิ่งทราบว่ามีโรคแทรกซ้อนในช่วง 1 เดือนนี้หรือไม่' : 'Complication newly found within the last month?'}>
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

      {slug === 'family' && (
        <>
          <FormField
            required
            label={
              isTh
                ? 'ประวัติโรคของครอบครัวโดยตรง (พ่อ แม่ พี่ น้อง) เลือกได้หลายข้อ'
                : 'Conditions in your direct family (parents, siblings) - select all that apply'
            }
          >
            <CheckboxGroup
              vertical
              value={d.familyHistory}
              onChange={(v: FamilyCondition[]) => {
                const next = withExclusiveNone<FamilyCondition>(d.familyHistory, v, 'none');
                updateField('familyHistory', next);
                // Thai DRS reads the diabetes answer from here.
                updateField('familyHxDiabetes', next.includes('diabetes') ? 'yes' : next.length ? 'no' : null);
                if (!next.includes('other')) updateField('familyHistoryOther', '');
              }}
              options={FAMILY_OPTIONS.map((o) => ({ value: o.value, label: isTh ? o.th : o.en }))}
            />
          </FormField>
          {d.familyHistory.includes('other') && (
            <FormField required label={isTh ? 'โรคอื่น ๆ ในครอบครัวคือโรคอะไร' : 'Which other condition in the family?'}>
              <input
                type="text"
                className="text-input"
                value={d.familyHistoryOther}
                onChange={(e) => updateField('familyHistoryOther', e.target.value)}
              />
            </FormField>
          )}

          <div className="field-group stack">
            <Counter
              icon={<Pill size={20} />}
              label={isTh ? 'ยาที่ใช้ประจำ' : 'Regular medications'}
              description={isTh ? 'จำนวนรายการ รวมสมุนไพร/อาหารเสริมที่กินทุกวัน' : 'Count, incl. daily herbs/supplements'}
              value={d.medCount ?? 0}
              onChange={(v) => updateField('medCount', v)}
              incrementLabel={isTh ? 'เพิ่มจำนวนยา' : 'More medications'}
              decrementLabel={isTh ? 'ลดจำนวนยา' : 'Fewer medications'}
            />
            <Counter
              icon={<BedDouble size={20} />}
              label={isTh ? 'นอนโรงพยาบาล' : 'Hospital stays'}
              description={isTh ? 'ใน 12 เดือนที่ผ่านมา (ครั้ง)' : 'In the last 12 months'}
              value={d.admit12m ?? 0}
              onChange={(v) => updateField('admit12m', v)}
              incrementLabel={isTh ? 'เพิ่มจำนวนครั้งที่นอน รพ.' : 'More hospital stays'}
              decrementLabel={isTh ? 'ลดจำนวนครั้งที่นอน รพ.' : 'Fewer hospital stays'}
            />
            <Counter
              icon={<Siren size={20} />}
              label={isTh ? 'ไปห้องฉุกเฉิน' : 'ER visits'}
              description={isTh ? 'ใน 12 เดือนที่ผ่านมา (ครั้ง)' : 'In the last 12 months'}
              value={d.er12m ?? 0}
              onChange={(v) => updateField('er12m', v)}
              incrementLabel={isTh ? 'เพิ่มจำนวนครั้งที่ไปห้องฉุกเฉิน' : 'More ER visits'}
              decrementLabel={isTh ? 'ลดจำนวนครั้งที่ไปห้องฉุกเฉิน' : 'Fewer ER visits'}
            />
          </div>
        </>
      )}

    </div>
  );
}
