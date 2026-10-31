import { useLanguage } from '../../../i18n/LanguageContext';
import type { StepPartProps } from '../../../utils/stepParts';
import { useScreening } from '../../../context/ScreeningContext';
import { FormField } from '../../common/FormField';
import { RadioGroup } from '../../common/RadioGroup';
import { Alert } from '../../common/Alert';

/**
 * Sheet ก §8-9: the 2 mood questions plus the three triage "gates" that
 * decide whether the ADL / memory / occupational-risk modules get added.
 * This step intentionally surfaces the trigger feedback to the user so the
 * dynamic step list isn't a silent surprise later in the flow.
 */
export function TriageGatesStep({ part = 0 }: StepPartProps) {
  const { language, t } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';

  function setMood(index: 0 | 1, value: 'yes' | 'no') {
    const next = [...d.mood2Q] as typeof d.mood2Q;
    next[index] = value;
    updateField('mood2Q', next);
  }

  const moodPositive = d.mood2Q.some((a) => a === 'yes');

  return (
    <div>
      {part === 0 && (
        <>
          <h2 className="section-heading">{isTh ? 'อารมณ์ (ใน 2 สัปดาห์ที่ผ่านมา)' : 'Mood (in the last 2 weeks)'}</h2>
          <FormField label={isTh ? '8.1 ท่านรู้สึกหดหู่ เศร้า หรือท้อแท้สิ้นหวัง หรือไม่' : '8.1 Have you felt down, depressed, or hopeless?'}>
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
          <FormField label={isTh ? '8.2 ท่านรู้สึกเบื่อ ทำอะไรก็ไม่เพลิดเพลิน หรือไม่' : '8.2 Little interest or pleasure in doing things?'}>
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
          {moodPositive && (
            <Alert variant="info">
              {isTh
                ? 'ระบบจะเพิ่มแบบประเมินอาการซึมเศร้า 9 คำถาม (9Q) ให้ท่านทำต่อ'
                : 'The 9-item depression screen (PHQ-9) will be added to your flow.'}
            </Alert>
          )}
        </>
      )}

      {part === 1 && (
        <>
          <h2 className="section-heading mt-3">{isTh ? 'คำถามเพื่อดูว่าต้องทำแบบสอบถามเพิ่มหรือไม่' : 'A few questions to see if extra assessments apply'}</h2>
          <FormField label={isTh ? '9.1 ท่านต้องมีคนช่วยในการกิน อาบน้ำ เข้าห้องน้ำ หรือเดินในบ้าน หรือไม่' : '9.1 Do you need help eating, bathing, toileting, or walking at home?'}>
            <RadioGroup
              name="adlGateAnswer"
              value={d.adlGateAnswer}
              onChange={(v) => updateField('adlGateAnswer', v)}
              options={[
                { value: 'no', label: t.common.no },
                { value: 'yes', label: t.common.yes },
              ]}
            />
          </FormField>

          <FormField label={isTh ? '9.2 ท่านหรือคนใกล้ชิดสังเกตว่าความจำของท่านแย่ลงกว่าเดิมหรือไม่' : '9.2 Have you or someone close noticed your memory getting worse?'}>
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

          <FormField
            label={
              isTh
                ? '9.3 ในงานปัจจุบัน ท่านสัมผัสสิ่งต่อไปนี้เป็นประจำหรือไม่: สารเคมี/ฝุ่น · เชื้อโรค · รังสี · เสียงดัง/ความร้อน/ความเย็น/เครื่องสั่น · ที่สูง/ที่อับอากาศ/ยกของหนัก'
                : '9.3 At your current job, are you regularly exposed to: chemicals/dust · pathogens · radiation · noise/heat/cold/vibration · heights/confined spaces/heavy lifting?'
            }
          >
            <RadioGroup
              name="workGateAnswer"
              vertical
              value={d.workGateAnswer}
              onChange={(v) => updateField('workGateAnswer', v)}
              options={[
                { value: 'not_working', label: isTh ? 'ไม่ได้ทำงาน' : 'Not currently working' },
                { value: 'no_exposure', label: isTh ? 'ทำงาน แต่ไม่สัมผัส' : 'Working, no exposure' },
                { value: 'exposed', label: isTh ? 'สัมผัส' : 'Exposed' },
              ]}
            />
          </FormField>

          {((d.ageYears ?? 0) >= 60 || d.adlGateAnswer === 'yes') && (
            <Alert variant="info">
              {isTh
                ? 'ระบบจะเพิ่มแบบประเมินกิจวัตรประจำวัน (Barthel ADL) ให้ท่านทำต่อ'
                : 'The Barthel ADL assessment will be added to your flow.'}
            </Alert>
          )}
          {(d.workGateAnswer === 'exposed' || d.throughContract === 'yes') && (
            <Alert variant="info">
              {isTh
                ? 'ระบบจะเพิ่มแบบประเมินปัจจัยเสี่ยงจากงานให้ท่านทำต่อ'
                : 'The occupational risk assessment will be added to your flow.'}
            </Alert>
          )}
        </>
      )}
    </div>
  );
}
