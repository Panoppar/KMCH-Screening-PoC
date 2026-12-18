import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { FormField } from '../../common/FormField';
import { RadioGroup } from '../../common/RadioGroup';

/** 2Q, asked after ST-5. A positive answer recommends a counselor; 9Q is not asked in the system. */
export function Mood2QStep() {
  const { language, t } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';

  function setMood(index: 0 | 1, value: 'yes' | 'no') {
    const next = [...d.mood2Q] as typeof d.mood2Q;
    next[index] = value;
    updateField('mood2Q', next);
  }

  return (
    <div>
      <h2 className="section-heading">{isTh ? 'ใน 2 สัปดาห์ที่ผ่านมา รวมวันนี้' : 'In the last 2 weeks, including today'}</h2>
      <FormField label={isTh ? 'ท่านรู้สึกหดหู่ เศร้า หรือท้อแท้สิ้นหวัง หรือไม่' : 'Have you felt down, depressed, or hopeless?'}>
        <RadioGroup
          name="mood2Q0"
          value={d.mood2Q[0]}
          onChange={(v) => setMood(0, v)}
          options={[
            { value: 'no', label: t.common.no },
            { value: 'yes', label: t.common.yes },
          ]}
        />
      </FormField>
      <FormField label={isTh ? 'ท่านรู้สึกเบื่อ ทำอะไรก็ไม่เพลิดเพลิน หรือไม่' : 'Little interest or pleasure in doing things?'}>
        <RadioGroup
          name="mood2Q1"
          value={d.mood2Q[1]}
          onChange={(v) => setMood(1, v)}
          options={[
            { value: 'no', label: t.common.no },
            { value: 'yes', label: t.common.yes },
          ]}
        />
      </FormField>
    </div>
  );
}
