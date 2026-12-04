import { useState } from 'react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { FormField } from '../../common/FormField';
import { RadioGroup } from '../../common/RadioGroup';
import { Button } from '../../common/Button';
import { FormNumber } from '../../common/FormNumber';
import { Alert } from '../../common/Alert';
import type { ChildInCare } from '../../../types/screening';

/** Children (0-14) and older people (60+) the person looks after - asked together on one page,
 * after every question about the person themselves, with a note that the topic has changed. */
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

  return (
    <>
          <Alert variant="info" title={isTh ? 'ส่วนนี้ถามเรื่องคนที่ท่านดูแล ไม่ใช่ตัวท่าน' : 'This part is about people in your care, not you'}>
            {isTh
              ? 'คำถามเรื่องตัวท่านจบแล้ว ต่อไปนี้ถามว่าท่านดูแลเด็ก (0-14 ปี) หรือผู้สูงอายุ (60 ปีขึ้นไป) อยู่หรือไม่ ถ้าไม่ได้ดูแลใคร ตอบ "ไม่มี" ทั้ง 2 ข้อ'
              : 'The questions about you are done. Next: do you look after a child (0-14) or an older person (60+)? If not, answer "No" to both.'}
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
                <FormNumber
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

          <FormField
            label={isTh ? 'ท่านดูแลหรือใกล้ชิดผู้สูงอายุ (อายุ 60 ปีขึ้นไป) อยู่หรือไม่' : 'Do you care for, or are you close to, someone aged 60 or over?'}
            hint={d.elderInCare === 'yes' ? (isTh ? 'คำถามเกี่ยวกับผู้สูงอายุที่ท่านดูแลจะอยู่ท้ายสุดของแบบคัดกรอง' : 'Questions about the older person you care for come at the very end') : undefined}
          >
            <RadioGroup
              name="elderInCare"
              value={d.elderInCare}
              onChange={(v) => {
                updateField('elderInCare', v);
                if (v === 'no') updateField('elderSessions', []);
              }}
              options={[
                { value: 'no', label: isTh ? 'ไม่มี' : 'No' },
                { value: 'yes', label: isTh ? 'มี' : 'Yes' },
              ]}
            />
          </FormField>
    </>
  );
}
