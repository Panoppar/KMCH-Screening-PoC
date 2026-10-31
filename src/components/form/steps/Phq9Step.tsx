import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { FormField } from '../../common/FormField';
import { Alert } from '../../common/Alert';
import { DayScaleGroup, DayScaleOption } from '../../kq';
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

/** Answer wording is unchanged (0-3); `fill` only draws the 14-day strip (illustration, not a calculation). */
const SCALE_TH = [
  { label: 'ไม่มีเลย', fill: 0 },
  { label: 'เป็นบางวัน', days: '1–7 วัน', fill: 4 },
  { label: 'เป็นบ่อย', days: 'มากกว่า 7 วัน', fill: 10 },
  { label: 'เป็นทุกวัน', fill: 14 },
];
const SCALE_EN = [
  { label: 'Not at all', fill: 0 },
  { label: 'Some days', days: '1-7 days', fill: 4 },
  { label: 'Often', days: 'More than 7 days', fill: 10 },
  { label: 'Every day', fill: 14 },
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
  const scale = isTh ? SCALE_TH : SCALE_EN;

  function setItem(index: number, value: number) {
    const next = [...d.phq9];
    next[index] = value;
    updateField('phq9', next);
  }

  return (
    <div>
      {part === 0 && (
        <p className="text-muted">
          {isTh
            ? 'ใน 2 สัปดาห์ที่ผ่านมา รวมวันนี้ ท่านมีอาการเหล่านี้บ่อยแค่ไหน · ไม่มีถูกหรือผิด ตอบตามที่รู้สึกจริง'
            : 'Over the last 2 weeks, how often have you been bothered by these? There are no right or wrong answers.'}
        </p>
      )}
      {PARTS[part].map((i) => (
        <FormField key={i} label={`${i + 1}. ${items[i]}`}>
          <DayScaleGroup>
            {scale.map((s, idx) => (
              <DayScaleOption
                key={idx}
                label={s.label}
                days={'days' in s ? s.days : undefined}
                fill={s.fill}
                selected={d.phq9[i] === idx}
                onSelect={() => setItem(i, idx)}
              />
            ))}
          </DayScaleGroup>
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
