import { CalendarDays, Frown, Meh, Moon, Target, UserX } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { FormField } from '../../common/FormField';
import { InfoTip, LevelLegend, LevelScale } from '../../kq';
import type { StepPartProps } from 'kmch-screening-engine/utils/stepParts';

/** ST-5 stress assessment, Department of Mental Health - wording as in the official form. */
const ITEMS_TH = [
  'มีปัญหาการนอน นอนไม่หลับหรือนอนมาก',
  'มีสมาธิน้อยลง',
  'หงุดหงิด / กระวนกระวาย / ว้าวุ่นใจ',
  'รู้สึกเบื่อ เซ็ง',
  'ไม่อยากพบปะผู้คน',
];
const ITEMS_EN = [
  'Trouble sleeping, or sleeping too much',
  'Less able to concentrate',
  'Irritable, restless or unsettled',
  'Feeling bored or fed up',
  'Not wanting to meet people',
];

/** One picture per item (presentation only). */
const ITEM_ICONS = [
  <Moon size={20} key="0" />,
  <Target size={20} key="1" />,
  <Frown size={20} key="2" />,
  <Meh size={20} key="3" />,
  <UserX size={20} key="4" />,
];

/** Scores 0-3 as defined by ST-5. */
const LEVELS_TH = [
  { value: 0, label: 'แทบไม่มี' },
  { value: 1, label: 'เป็นบางครั้ง' },
  { value: 2, label: 'เป็นบ่อยครั้ง' },
  { value: 3, label: 'เป็นประจำ' },
];
const LEVELS_EN = [
  { value: 0, label: 'Hardly ever' },
  { value: 1, label: 'Sometimes' },
  { value: 2, label: 'Often' },
  { value: 3, label: 'Regularly' },
];

/**
 * ST-5 (replaces 9Q / 8Q): the system screens and recommends only; a counselor
 * follows up when the result calls for it (same principle as AD8 -> memory clinic).
 */
export function St5Step(_props: StepPartProps) {
  const { language } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';
  const items = isTh ? ITEMS_TH : ITEMS_EN;
  const levels = isTh ? LEVELS_TH : LEVELS_EN;

  function setItem(index: number, value: number) {
    const next = [...d.st5];
    next[index] = value;
    updateField('st5', next);
  }

  return (
    <div>
      <div className="stack">
        <LevelLegend
          title={isTh ? 'อาการหรือความรู้สึกในช่วง 2-4 สัปดาห์ที่ผ่านมา' : 'How you have felt over the last 2-4 weeks'}
          icon={<CalendarDays size={20} />}
          levels={levels}
          tip={
            <InfoTip label={isTh ? 'ข้อมูลเพิ่มเติม' : 'More information'}>
              {isTh ? 'ไม่มีถูกหรือผิด ตอบตามที่รู้สึกจริง' : 'There are no right or wrong answers. Answer how you really feel.'}
            </InfoTip>
          }
        />
      </div>
      {items.map((text, i) => (
        <FormField required key={i} label={`${i + 1}. ${text}`} icon={ITEM_ICONS[i]}>
          <LevelScale levels={levels} value={d.st5[i] < 0 ? null : d.st5[i]} onChange={(v) => setItem(i, v)} />
        </FormField>
      ))}
    </div>
  );
}
