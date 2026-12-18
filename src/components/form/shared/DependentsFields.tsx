import { useState } from 'react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { FormField } from '../../common/FormField';
import { RadioGroup } from '../../common/RadioGroup';
import { Button } from '../../common/Button';
import { FormNumber } from '../../common/FormNumber';
import { Alert } from '../../common/Alert';
import type { ChildInCare, ElderInCare } from '../../../types/screening';

/** Children (0-14) and older people (60+) the person looks after - asked together on one page,
 * after every question about the person themselves, with a note that the topic has changed.
 * Only whether they exist, how many and their ages are kept (for promotion); nobody answers
 * any health question on their behalf. */
export function DependentsFields() {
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

  function addElder() {
    const elder: ElderInCare = { id: `e-${Date.now()}`, ageYears: null };
    updateField('eldersInCare', [...d.eldersInCare, elder]);
  }

  function updateElderAge(id: string, age: number | null) {
    updateField(
      'eldersInCare',
      d.eldersInCare.map((e) => (e.id === id ? { ...e, ageYears: age } : e)),
    );
  }

  function removeElder(id: string) {
    const next = d.eldersInCare.filter((e) => e.id !== id);
    updateField('eldersInCare', next);
    if (next.length === 0) updateField('elderInCare', 'no');
  }

  return (
    <>
          <Alert variant="info" title={isTh ? 'ส่วนนี้ถามเรื่องคนที่ท่านดูแล ไม่ใช่ตัวท่าน' : 'This part is about people in your care, not you'}>
            {isTh
              ? 'คำถามเรื่องตัวท่านจบแล้ว ต่อไปนี้ถามแค่ว่าท่านดูแลเด็ก (0-14 ปี) หรือผู้สูงอายุ (60 ปีขึ้นไป) กี่คน อายุเท่าไร ใช้แจ้งข่าวบริการที่เกี่ยวข้องเท่านั้น ไม่มีคำถามสุขภาพแทนผู้อื่น ถ้าไม่ได้ดูแลใคร ตอบ "ไม่มี" ทั้ง 2 ข้อ'
              : 'The questions about you are done. Next we only ask how many children (0-14) or older people (60+) you look after and their ages, to tell you about related services. Nobody answers health questions for anyone else. If you look after no one, answer "No" to both.'}
          </Alert>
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
                <FormNumber required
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

          <FormField required
            label={isTh ? 'มีผู้สูงอายุ (60 ปีขึ้นไป) ที่ท่านดูแลหรือไม่' : 'Do you care for anyone aged 60 or over?'}
          >
            <RadioGroup
              name="elderInCare"
              value={d.elderInCare}
              onChange={(v) => {
                updateField('elderInCare', v);
                if (v === 'no') updateField('eldersInCare', []);
                if (v === 'yes' && d.eldersInCare.length === 0) addElder();
              }}
              options={[
                { value: 'no', label: isTh ? 'ไม่มี' : 'No' },
                { value: 'yes', label: isTh ? 'มี' : 'Yes' },
              ]}
            />
            {d.elderInCare === 'yes' && d.eldersInCare.map((elder, index) => (
              <div key={elder.id} className="flex-row mt-1">
                <FormNumber required
                  label={isTh ? `อายุผู้สูงอายุคนที่ ${index + 1} (ปี)` : `Older person ${index + 1} age (years)`}
                  value={elder.ageYears}
                  onChange={(v) => updateElderAge(elder.id, v)}
                  min={60}
                  max={120}
                  startAt={70}
                />
                <Button variant="ghost" size="sm" onClick={() => removeElder(elder.id)}>
                  {t.common.remove}
                </Button>
              </div>
            ))}
            {d.elderInCare === 'yes' && (
              <Button variant="outline" size="sm" onClick={addElder} className="mt-2">
                + {isTh ? 'เพิ่มผู้สูงอายุอีกคน' : 'Add another older person'}
              </Button>
            )}
          </FormField>
    </>
  );
}
