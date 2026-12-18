import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { FormField } from '../../common/FormField';
import { RadioGroup } from '../../common/RadioGroup';
import { Alert } from '../../common/Alert';

/**
 * Sheet ก §9: the three triage "gates" (the 2Q mood questions are the
 * 'st5' and 'mood-2q' steps just before this one) that
 * decide whether the ADL / memory modules get added.
 * This step intentionally surfaces the trigger feedback to the user so the
 * dynamic step list isn't a silent surprise later in the flow.
 *
 * 9.1 and 9.2 are only asked under 60: from 60 the Barthel and own-AD8 sheets
 * are added by age anyway. Work hazards are asked once, on the work step
 * ('occ-risk') that follows.
 */
export function TriageGatesStep(_props: { part?: number }) {
  const { language, t } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';
  const under60 = d.ageYears == null || d.ageYears < 60;

  return (
    <div>
      {(
        <>
          <h2 className="section-heading">{isTh ? 'คำถามเพื่อดูว่าต้องทำแบบสอบถามเพิ่มหรือไม่' : 'A few questions to see if extra assessments apply'}</h2>
          {under60 && (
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
          )}

          {under60 && (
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
          )}

          {((d.ageYears ?? 0) >= 60 || d.adlGateAnswer === 'yes') && (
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
