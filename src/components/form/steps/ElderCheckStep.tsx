import { useEffect } from 'react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { elderBlocked } from '../../../utils/cognitive';
import type {
  ContactFrequency,
  ElderRelation,
  ElderSession,
  KnownYears,
} from '../../../types/screening';
import { Alert } from '../../common/Alert';
import { Button } from '../../common/Button';
import { Card } from '../../common/Card';
import { FormField } from '../../common/FormField';
import { RadioGroup } from '../../common/RadioGroup';
import { Ad8Questions } from './Ad8Questions';
import { FormNumber } from '../../common/FormNumber';

function newSession(): ElderSession {
  return {
    id: `elder-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    ageYears: null,
    relation: null,
    contactFreq: null,
    knownYears: null,
    aware: null,
    ad8: new Array(8).fill(null),
  };
}

/**
 * Cognitive module path A (K1, K5): a carer answers the AD8 on behalf of an
 * older person who is not registered. Only a recommendation comes out of it;
 * the answers stay in this browser tab and are dropped on submit.
 */
export function ElderCheckStep() {
  const { language, t } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';

  // In the whole-health flow the yes/no question is asked together with children
  // in care (the 'dependents' step); this page then only covers the older person.
  const askedEarlier = state.pathway === 'whole';
  useEffect(() => {
    if (d.elderInCare === 'yes' && d.elderSessions.length === 0) updateField('elderSessions', [newSession()]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d.elderInCare]);

  function setSessions(next: ElderSession[]) {
    updateField('elderSessions', next);
  }

  function patch(id: string, change: Partial<ElderSession>) {
    setSessions(d.elderSessions.map((s) => (s.id === id ? { ...s, ...change } : s)));
  }

  const relationOptions: Array<{ value: ElderRelation; label: string }> = [
    { value: 'spouse', label: isTh ? 'คู่สมรส' : 'Spouse' },
    { value: 'child', label: isTh ? 'ลูก' : 'Child' },
    { value: 'other_relative', label: isTh ? 'ญาติอื่น' : 'Other relative' },
    { value: 'paid_carer', label: isTh ? 'ผู้ดูแลจ้าง' : 'Paid carer' },
    { value: 'other', label: isTh ? 'อื่น ๆ' : 'Other' },
  ];
  const contactOptions: Array<{ value: ContactFrequency; label: string }> = [
    { value: 'daily', label: isTh ? 'ทุกวัน' : 'Every day' },
    { value: 'several_weekly', label: isTh ? 'สัปดาห์ละหลายครั้ง' : 'Several times a week' },
    { value: 'weekly', label: isTh ? 'สัปดาห์ละครั้ง' : 'Once a week' },
    { value: 'less_weekly', label: isTh ? 'น้อยกว่าสัปดาห์ละครั้ง' : 'Less than weekly' },
  ];
  const knownOptions: Array<{ value: KnownYears; label: string }> = [
    { value: 'lt1', label: isTh ? 'น้อยกว่า 1 ปี' : 'Less than 1 year' },
    { value: '1_5', label: isTh ? '1–5 ปี' : '1–5 years' },
    { value: 'gt5', label: isTh ? 'มากกว่า 5 ปี' : 'More than 5 years' },
  ];

  return (
    <div>
      <Alert variant="info" title={isTh ? 'หน้านี้ถามเรื่องผู้สูงอายุที่ท่านดูแล ไม่ใช่ตัวท่าน' : 'This page is about the older person you care for, not you'}>
        {isTh
          ? 'ตอบตามที่ท่านสังเกตเห็นในตัวผู้สูงอายุ'
          : 'Answer from what you have noticed in the older person.'}
      </Alert>
      {!askedEarlier && (
      <FormField label={isTh ? 'ท่านดูแลหรือใกล้ชิดผู้สูงอายุ (อายุ 60 ปีขึ้นไป) อยู่หรือไม่' : 'Do you care for, or are you close to, someone aged 60 or over?'}>
        <RadioGroup
          name="elderInCare"
          value={d.elderInCare}
          onChange={(v) => {
            updateField('elderInCare', v);
            if (v === 'yes' && d.elderSessions.length === 0) setSessions([newSession()]);
            if (v === 'no') setSessions([]);
          }}
          options={[
            { value: 'no', label: t.common.no },
            { value: 'yes', label: t.common.yes },
          ]}
        />
      </FormField>
      )}

      {d.elderInCare === 'yes' && (
        <>
          <Alert variant="info">
            {isTh
              ? 'ระบบไม่บันทึกคำตอบรายข้อเกี่ยวกับผู้สูงอายุ และไม่เก็บชื่อหรือข้อมูลระบุตัวตนของท่าน จะแสดงเฉพาะคำแนะนำให้ท่านเท่านั้น'
              : 'The system does not keep item-by-item answers about the older person, nor their name or identity. You only get a recommendation.'}
          </Alert>

          {d.elderSessions.map((session, index) => {
            const blocked = session.ageYears != null && elderBlocked(session) && (session.ageYears < 60 || session.knownYears === 'lt1');
            const ready = session.ageYears != null && !elderBlocked(session);
            return (
              <Card key={session.id} className="mt-2">
                <div className="flex-between">
                  <strong>{isTh ? `ผู้สูงอายุคนที่ ${index + 1}` : `Older person ${index + 1}`}</strong>
                  <Button variant="ghost" size="sm" onClick={() => setSessions(d.elderSessions.filter((s) => s.id !== session.id))}>
                    {t.common.remove}
                  </Button>
                </div>
                <FormNumber
                  label={isTh ? 'ผู้สูงอายุอายุเท่าไร (ปี)' : 'How old is the older person? (years)'}
                  value={session.ageYears}
                  onChange={(v) => patch(session.id, { ageYears: v })}
                  min={0}
                  max={110}
                  startAt={70}
                />
                <FormField label={isTh ? 'ท่านเป็นอะไรกับผู้สูงอายุ' : 'Your relationship to them'}>
                  <RadioGroup name={`rel-${session.id}`} value={session.relation} onChange={(v) => patch(session.id, { relation: v })} options={relationOptions} />
                </FormField>
                <FormField label={isTh ? 'พบหรือติดต่อกันบ่อยแค่ไหน' : 'How often do you see or contact them?'}>
                  <RadioGroup name={`freq-${session.id}`} vertical value={session.contactFreq} onChange={(v) => patch(session.id, { contactFreq: v })} options={contactOptions} />
                </FormField>
                <FormField label={isTh ? 'รู้จักกันมานานเท่าไร' : 'How long have you known them?'}>
                  <RadioGroup name={`known-${session.id}`} value={session.knownYears} onChange={(v) => patch(session.id, { knownYears: v })} options={knownOptions} />
                </FormField>
                <FormField label={isTh ? 'ผู้สูงอายุทราบหรือยินยอมให้ท่านตอบแทนหรือไม่' : 'Does the older person know about / agree to your answering?'}>
                  <RadioGroup
                    name={`aware-${session.id}`}
                    value={session.aware}
                    onChange={(v) => patch(session.id, { aware: v })}
                    options={[
                      { value: 'yes', label: isTh ? 'ทราบ/ยินยอม' : 'Yes' },
                      { value: 'no', label: isTh ? 'ไม่ทราบ' : 'No' },
                    ]}
                  />
                </FormField>

                {blocked && (
                  <Alert variant="warning">
                    {isTh
                      ? 'แบบสอบถามนี้ใช้กับผู้สูงอายุที่อายุ 60 ปีขึ้นไป และที่ท่านรู้จักมาอย่างน้อย 1 ปี จึงยังตอบแทนไม่ได้ในกรณีนี้'
                      : 'This questionnaire is for people aged 60+ whom you have known for at least a year, so it cannot be answered in this case.'}
                  </Alert>
                )}
                {session.contactFreq === 'less_weekly' && ready && (
                  <Alert variant="warning">
                    {isTh ? 'ผลอาจคลาดเคลื่อนเพราะพบกันไม่บ่อย' : 'The result may be less accurate because you see each other rarely.'}
                  </Alert>
                )}
                {ready && (
                  <Ad8Questions
                    name={`ad8-${session.id}`}
                    about="other"
                    answers={session.ad8}
                    onChange={(ad8) => patch(session.id, { ad8 })}
                  />
                )}
              </Card>
            );
          })}

          <Button variant="outline" size="sm" className="mt-2" onClick={() => setSessions([...d.elderSessions, newSession()])}>
            + {isTh ? 'เพิ่มผู้สูงอายุอีกคน' : 'Add another older person'}
          </Button>
        </>
      )}
    </div>
  );
}
