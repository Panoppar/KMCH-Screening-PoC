import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { FormField } from '../../common/FormField';
import { RadioGroup } from '../../common/RadioGroup';
import { Alert } from '../../common/Alert';

/**
 * Sheet ก §9: the triage "gates" (the ST-5 stress questions are the 'st5'
 * step just before this one) that
 * decide whether the ADL / memory modules get added.
 * This step intentionally surfaces the trigger feedback to the user so the
 * dynamic step list isn't a silent surprise later in the flow.
 *
 * Barthel and the person's own AD8 are added only when they answer yes here
 * (self-reported risk, answered by the person themselves). Work hazards are
 * asked once, on the work step ('occ-risk') that follows.
 */
export function TriageGatesStep(_props: { part?: number }) {
  const { language, t } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';

  return (
    <div>
      {(
        <>
          <h2 className="section-heading">{isTh ? 'คำถามเพื่อดูว่าต้องทำแบบสอบถามเพิ่มหรือไม่' : 'A few questions to see if extra assessments apply'}</h2>
          <FormField required label={isTh ? '9.1 ท่านต้องมีคนช่วยในการกิน อาบน้ำ เข้าห้องน้ำ หรือเดินในบ้าน หรือไม่' : '9.1 Do you need help eating, bathing, toileting, or walking at home?'}>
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

          <FormField required label={isTh ? '9.2 ท่านหรือคนใกล้ชิดสังเกตว่าความจำของท่านแย่ลงกว่าเดิมหรือไม่' : '9.2 Have you or someone close noticed your memory getting worse?'}>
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

          {d.adlGateAnswer === 'yes' && (
            <Alert variant="info">
              {isTh
                ? 'ระบบจะเพิ่มแบบประเมินกิจวัตรประจำวัน (Barthel ADL) ให้ท่านทำต่อ'
                : 'The Barthel ADL assessment will be added to your flow.'}
            </Alert>
          )}
        </>
      )}
    </div>
  );
}
