import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { FormField } from '../../common/FormField';
import { RadioGroup } from '../../common/RadioGroup';
import { Alert } from '../../common/Alert';
import { CheckboxGroup } from '../../common/CheckboxGroup';
import { OCC_HAZARD_LABELS } from '../../../data/careRuleTables';
import type { OccHazardCategory } from '../../../types/screening';

type WorkChoice = 'not_working' | OccHazardCategory;
const HAZARDS: OccHazardCategory[] = ['chemical', 'biological', 'radiation', 'physical', 'other_env'];

/**
 * Sheet ก §9: the three triage "gates" (the 2Q mood questions are the
 * separate 'mood-2q' step, followed straight away by 9Q when positive) that
 * decide whether the ADL / memory / occupational-risk modules get added.
 * This step intentionally surfaces the trigger feedback to the user so the
 * dynamic step list isn't a silent surprise later in the flow.
 *
 * 9.1 and 9.2 are only asked under 60: from 60 the Barthel and own-AD8 sheets
 * are added by age anyway. 9.3 asks straight away what the person meets at
 * work, so the occupational sheet does not ask the same thing again.
 */
export function TriageGatesStep(_props: { part?: number }) {
  const { language, t } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';
  const under60 = d.ageYears == null || d.ageYears < 60;

  const workValue: WorkChoice[] =
    d.workGateAnswer === 'not_working'
      ? ['not_working']
      : d.workGateAnswer === 'no_exposure'
        ? ['none']
        : d.occHazards.filter((h) => h !== 'none');

  function setWork(next: WorkChoice[]) {
    const added = next.filter((v) => !workValue.includes(v));
    if (added.includes('not_working')) {
      updateField('workGateAnswer', 'not_working');
      updateField('occHazards', []);
    } else if (added.includes('none')) {
      updateField('workGateAnswer', 'no_exposure');
      updateField('occHazards', ['none']);
    } else {
      const hazards = next.filter((v): v is OccHazardCategory => v !== 'not_working' && v !== 'none');
      updateField('workGateAnswer', hazards.length ? 'exposed' : null);
      updateField('occHazards', hazards);
    }
  }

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

          <FormField
            label={isTh ? '9.3 ในงานปัจจุบัน ท่านเจอสิ่งเหล่านี้เป็นประจำหรือไม่ (เลือกได้หลายข้อ)' : '9.3 At your current job, which of these do you regularly meet? (select all that apply)'}
            hint={
              isTh
                ? 'สารเคมี/ฝุ่น · เชื้อโรค · รังสี · เสียงดัง/ความร้อน/ความเย็น/เครื่องสั่น · ที่สูง/ที่อับอากาศ/ยกของหนัก'
                : 'Chemicals/dust · pathogens · radiation · noise/heat/cold/vibration · heights/confined spaces/heavy lifting'
            }
          >
            <CheckboxGroup<WorkChoice>
              vertical
              value={workValue}
              onChange={setWork}
              options={[
                { value: 'not_working', label: isTh ? 'ไม่ได้ทำงาน' : 'Not currently working' },
                { value: 'none', label: isTh ? 'ทำงาน แต่ไม่เจอสิ่งเหล่านี้' : 'Working, none of these' },
                ...HAZARDS.map((h) => ({ value: h, label: OCC_HAZARD_LABELS[h][language] })),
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
