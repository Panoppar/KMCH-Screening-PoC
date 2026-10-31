import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { FormField } from '../../common/FormField';
import { RadioGroup } from '../../common/RadioGroup';
import { Alert } from '../../common/Alert';

/** 2Q on its own, for the stand-alone mental-health module (9Q follows only if positive). */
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

  const answered = d.mood2Q.every((a) => a != null);
  const positive = d.mood2Q.some((a) => a === 'yes');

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
      {positive && (
        <Alert variant="info">
          {isTh ? 'ขั้นต่อไปเป็นแบบประเมิน 9 คำถาม (9Q)' : 'Next comes the 9-question assessment (9Q).'}
        </Alert>
      )}
      {answered && (
        <p className="text-muted">
          {isTh
            ? 'ถ้าตอนนี้รู้สึกไม่สบายใจ หรือต้องการคุยกับใคร โทรสายด่วนสุขภาพจิต 1323 ได้ตลอด 24 ชั่วโมง'
            : 'If you feel distressed or want to talk to someone, call the mental health hotline 1323 (24 hours).'}
        </p>
      )}
    </div>
  );
}
