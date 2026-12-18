import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { InfoRow } from '../../kq';
import { Ad8Questions } from './Ad8Questions';
import type { StepPartProps } from '../../../utils/stepParts';

export const AD8_PARTS: Array<[number, number]> = [
  [0, 3],
  [3, 6],
  [6, 8],
];

/**
 * The person's own AD8, asked only when they report a memory concern, and
 * answered by them only (no proxy answers). Self >= 2 -> recommend the memory clinic; below that is "no
 * recommendation yet", never "normal" (G5).
 */
export function Ad8SelfStep({ part = 0 }: StepPartProps) {
  const { language } = useLanguage();
  const { state, updateField } = useScreening();
  const isTh = language === 'th';

  return (
    <div>
      {part === 0 && (
        <InfoRow title={isTh ? 'เรื่องของตัวท่านเอง · ตอบจากความรู้สึกของท่าน' : 'About you · answer for yourself'} label={isTh ? 'ข้อมูลเพิ่มเติม' : 'More information'}>
          {isTh
            ? 'ตอบเองเท่านั้น ไม่ให้ผู้อื่นตอบแทน ผลนี้ใช้แนะนำการตรวจความจำ ไม่ใช่การวินิจฉัย'
            : 'Answer it yourself only - nobody answers for you. The result only suggests a memory check; it is not a diagnosis.'}
        </InfoRow>
      )}
      <Ad8Questions
        name="ad8self"
        range={AD8_PARTS[part]}
        answers={state.data.ad8Self}
        onChange={(v) => updateField('ad8Self', v)}
      />
    </div>
  );
}
