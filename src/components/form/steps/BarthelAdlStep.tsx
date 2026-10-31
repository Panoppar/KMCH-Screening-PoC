import { useLanguage } from '../../../i18n/LanguageContext';
import { InfoRow } from '../../kq';
import { useScreening } from '../../../context/ScreeningContext';
import { FormField } from '../../common/FormField';
import { RadioGroup } from '../../common/RadioGroup';
import type { StepPartProps } from '../../../utils/stepParts';

interface BarthelOption {
  score: number;
  th: string;
  en: string;
}
interface BarthelItemDef {
  th: string;
  en: string;
  options: BarthelOption[];
}

const BARTHEL_ITEMS: BarthelItemDef[] = [
  {
    th: '1. รับประทานอาหาร (เมื่อเตรียมสำรับไว้ให้)',
    en: '1. Eating (when food is prepared)',
    options: [
      { score: 0, th: 'ต้องมีคนป้อน', en: 'Needs feeding' },
      { score: 1, th: 'ตักเองได้ แต่ต้องมีคนช่วย', en: 'Needs some help' },
      { score: 2, th: 'ตักและช่วยตัวเองได้ปกติ', en: 'Independent' },
    ],
  },
  {
    th: '2. ล้างหน้า หวีผม แปรงฟัน โกนหนวด',
    en: '2. Grooming',
    options: [
      { score: 0, th: 'ต้องมีคนช่วย', en: 'Needs help' },
      { score: 1, th: 'ทำได้เอง', en: 'Independent' },
    ],
  },
  {
    th: '3. ลุกนั่งจากที่นอน หรือจากเตียงไปเก้าอี้',
    en: '3. Transfer (bed to chair)',
    options: [
      { score: 0, th: 'นั่งไม่ได้ หรือต้องใช้ 2 คนช่วยยก', en: 'Unable, needs 2 people' },
      { score: 1, th: 'ต้องมีคนช่วยมาก', en: 'Major help needed' },
      { score: 2, th: 'ต้องมีคนช่วยบ้าง', en: 'Minor help needed' },
      { score: 3, th: 'ทำได้เอง', en: 'Independent' },
    ],
  },
  {
    th: '4. ใช้ห้องน้ำ',
    en: '4. Toilet use',
    options: [
      { score: 0, th: 'ช่วยตัวเองไม่ได้', en: 'Dependent' },
      { score: 1, th: 'ทำเองได้บ้าง ต้องมีคนช่วยบางส่วน', en: 'Needs some help' },
      { score: 2, th: 'ช่วยตัวเองได้ดี', en: 'Independent' },
    ],
  },
  {
    th: '5. เคลื่อนที่ภายในห้องหรือบ้าน',
    en: '5. Mobility',
    options: [
      { score: 0, th: 'ไปไหนไม่ได้', en: 'Immobile' },
      { score: 1, th: 'ใช้รถเข็นได้เอง', en: 'Wheelchair independent' },
      { score: 2, th: 'เดินได้โดยมีคนช่วย', en: 'Walks with help' },
      { score: 3, th: 'เดินได้เอง', en: 'Independent' },
    ],
  },
  {
    th: '6. สวมใส่เสื้อผ้า',
    en: '6. Dressing',
    options: [
      { score: 0, th: 'ต้องมีคนสวมให้', en: 'Dependent' },
      { score: 1, th: 'ช่วยตัวเองได้ราวครึ่งหนึ่ง', en: 'Needs some help' },
      { score: 2, th: 'ช่วยตัวเองได้ดี', en: 'Independent' },
    ],
  },
  {
    th: '7. ขึ้นลงบันได 1 ชั้น',
    en: '7. Stairs',
    options: [
      { score: 0, th: 'ทำไม่ได้', en: 'Unable' },
      { score: 1, th: 'ต้องมีคนช่วย', en: 'Needs help' },
      { score: 2, th: 'ขึ้นลงได้เอง', en: 'Independent' },
    ],
  },
  {
    th: '8. อาบน้ำ',
    en: '8. Bathing',
    options: [
      { score: 0, th: 'ต้องมีคนช่วยหรือทำให้', en: 'Dependent' },
      { score: 1, th: 'อาบเองได้', en: 'Independent' },
    ],
  },
  {
    th: '9. กลั้นอุจจาระ (ใน 1 สัปดาห์)',
    en: '9. Bowel control (last week)',
    options: [
      { score: 0, th: 'กลั้นไม่ได้ หรือต้องสวน', en: 'Incontinent' },
      { score: 1, th: 'กลั้นไม่ได้บางครั้ง ไม่เกินสัปดาห์ละครั้ง', en: 'Occasional accident' },
      { score: 2, th: 'กลั้นได้ปกติ', en: 'Continent' },
    ],
  },
  {
    th: '10. กลั้นปัสสาวะ (ใน 1 สัปดาห์)',
    en: '10. Bladder control (last week)',
    options: [
      { score: 0, th: 'กลั้นไม่ได้ หรือใส่สายสวน', en: 'Incontinent' },
      { score: 1, th: 'กลั้นไม่ได้บางครั้ง ไม่เกินวันละครั้ง', en: 'Occasional accident' },
      { score: 2, th: 'กลั้นได้ปกติ', en: 'Continent' },
    ],
  },
];

const BARTHEL_PARTS = [[0, 1, 2], [3, 4, 5, 6], [7, 8, 9]];

export function BarthelAdlStep({ part = 0 }: StepPartProps) {
  const { language, t } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';

  function setItem(index: number, score: number) {
    const next = [...d.barthelItems];
    next[index] = score;
    updateField('barthelItems', next);
  }

  return (
    <div>
      {part === 0 && (
      <FormField label={isTh ? 'ผู้ตอบ' : 'Respondent'}>
        <RadioGroup
          name="barthelRespondent"
          value={d.barthelRespondent}
          onChange={(v) => updateField('barthelRespondent', v)}
          options={[
            { value: 'self', label: isTh ? 'ผู้รับบริการ' : 'Patient' },
            { value: 'relative', label: isTh ? 'ญาติ/ผู้ดูแล' : 'Relative/caregiver' },
          ]}
        />
      </FormField>
      )}

      {BARTHEL_ITEMS.map((item, i) => BARTHEL_PARTS[part].includes(i) && (
        <FormField key={i} label={isTh ? item.th : item.en}>
          <RadioGroup
            name={`barthel-${i}`}
            value={d.barthelItems[i] < 0 ? null : String(d.barthelItems[i])}
            onChange={(v) => setItem(i, Number(v))}
            options={item.options.map((o) => ({ value: String(o.score), label: isTh ? o.th : o.en }))}
          />
        </FormField>
      ))}
      {part === 2 && (
        <InfoRow title={isTh ? 'ยืนยันอีกครั้งที่จุดเจ้าหน้าที่' : 'Reconfirmed at the staff station'} label={isTh ? 'ข้อมูลเพิ่มเติม' : 'More information'}>
          {t.common.optional}: {isTh ? 'ค่านี้จะถูกยืนยันอีกครั้งที่สถานีเจ้าหน้าที่' : 'This will be reconfirmed at the staff station'}
        </InfoRow>
      )}
    </div>
  );
}
