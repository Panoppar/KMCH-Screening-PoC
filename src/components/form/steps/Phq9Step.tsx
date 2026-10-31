import {
  BatteryLow,
  CalendarDays,
  CloudRain,
  Frown,
  Hourglass,
  LifeBuoy,
  Moon,
  Target,
  ThumbsDown,
  Utensils,
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { FormField } from '../../common/FormField';
import { Alert } from '../../common/Alert';
import { InfoTip, LevelLegend, LevelScale } from '../../kq';
import type { StepPartProps } from '../../../utils/stepParts';

const ITEMS_TH = [
  'เบื่อ ไม่สนใจอยากทำอะไร',
  'ไม่สบายใจ ซึมเศร้า ท้อแท้',
  'หลับยาก หรือหลับ ๆ ตื่น ๆ หรือหลับมากไป',
  'เหนื่อยง่าย หรือไม่ค่อยมีแรง',
  'เบื่ออาหาร หรือกินมากเกินไป',
  'รู้สึกไม่ดีกับตัวเอง คิดว่าตัวเองล้มเหลว หรือทำให้ตนเองหรือครอบครัวผิดหวัง',
  'สมาธิไม่ดีเวลาทำอะไร เช่น ดูโทรทัศน์ ฟังวิทยุ หรือทำงานที่ต้องใช้ความตั้งใจ',
  'พูดช้า ทำอะไรช้าลงจนคนอื่นสังเกตเห็นได้ หรือกระสับกระส่ายไม่อยู่นิ่งเหมือนที่เคยเป็น',
  'คิดทำร้ายตนเอง หรือคิดว่าถ้าตาย ๆ ไปเสียคงจะดี',
];
const ITEMS_EN = [
  'Little interest or pleasure in doing things',
  'Feeling down, depressed, or hopeless',
  'Trouble sleeping, or sleeping too much',
  'Feeling tired or having little energy',
  'Poor appetite or overeating',
  'Feeling bad about yourself, or feeling like a failure',
  'Trouble concentrating on things',
  'Moving/speaking slowly, or being fidgety/restless',
  'Thoughts of self-harm, or that you would be better off dead',
];

/** One picture per item (presentation only). */
const ITEM_ICONS = [
  <Frown size={20} key="0" />,
  <CloudRain size={20} key="1" />,
  <Moon size={20} key="2" />,
  <BatteryLow size={20} key="3" />,
  <Utensils size={20} key="4" />,
  <ThumbsDown size={20} key="5" />,
  <Target size={20} key="6" />,
  <Hourglass size={20} key="7" />,
  <LifeBuoy size={20} key="8" />,
];

/** Answer values 0-3 and their meaning are unchanged; only the way they are shown differs. */
const LEVELS_TH = [
  { value: 0, label: 'ไม่มีเลย' },
  { value: 1, label: 'บางวัน', note: '1–7 วัน' },
  { value: 2, label: 'บ่อย', note: '>7 วัน' },
  { value: 3, label: 'ทุกวัน' },
];
const LEVELS_EN = [
  { value: 0, label: 'Not at all' },
  { value: 1, label: 'Some days', note: '1-7 days' },
  { value: 2, label: 'Often', note: '>7 days' },
  { value: 3, label: 'Every day' },
];

const PARTS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
];

export function Phq9Step({ part = 0 }: StepPartProps) {
  const { language } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';
  const items = isTh ? ITEMS_TH : ITEMS_EN;
  const levels = isTh ? LEVELS_TH : LEVELS_EN;

  function setItem(index: number, value: number) {
    const next = [...d.phq9];
    next[index] = value;
    updateField('phq9', next);
  }

  return (
    <div>
      <div className="stack">
        <LevelLegend
          title={isTh ? 'ใน 2 สัปดาห์ที่ผ่านมา' : 'In the last 2 weeks'}
          icon={<CalendarDays size={20} />}
          levels={levels}
          tip={
            <InfoTip label={isTh ? 'ข้อมูลเพิ่มเติม' : 'More information'}>
              {isTh ? 'ไม่มีถูกหรือผิด ตอบตามที่รู้สึกจริง' : 'There are no right or wrong answers. Answer how you really feel.'}
            </InfoTip>
          }
        />
      </div>
      {PARTS[part].map((i) => (
        <FormField key={i} label={`${i + 1}. ${items[i]}`} icon={ITEM_ICONS[i]}>
          <LevelScale levels={levels} value={d.phq9[i] < 0 ? null : d.phq9[i]} onChange={(v) => setItem(i, v)} />
        </FormField>
      ))}
      {part === 2 && d.phq9[8] >= 1 && (
        <Alert variant="info" title={isTh ? 'สำคัญ' : 'Important'}>
          {isTh
            ? 'หากตอนนี้รู้สึกไม่สบายใจ หรือต้องการคุยกับใคร บอกเจ้าหน้าที่ได้ทันที หรือติดต่อสายด่วนสุขภาพจิต 1323 (ตลอด 24 ชั่วโมง)'
            : 'If you feel distressed right now, please tell staff immediately, or call the Mental Health Hotline 1323 (24 hours).'}
        </Alert>
      )}
    </div>
  );
}
