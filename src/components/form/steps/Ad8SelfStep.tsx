import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { InfoRow } from '../../kq';
import { Ad8Questions } from './Ad8Questions';
import type { StepPartProps } from '../../../utils/stepParts';

const AD8_PARTS: Array<[number, number]> = [
  [0, 3],
  [3, 6],
  [6, 8],
];

/**
 * Cognitive module path B (K2): a person aged 60+ answers the AD8 about
 * themselves. Self >= 2 -> recommend the memory clinic; below that is "no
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
            ? 'หากมีญาติหรือผู้ดูแลที่ใกล้ชิด ให้เขาช่วยตอบแทนได้ที่จุดคัดกรอง ผลนี้ใช้เพื่อนัดตรวจความจำกับเจ้าหน้าที่ ไม่ใช่การวินิจฉัย'
            : 'A close relative can also answer at the screening point. The result only helps schedule a memory check with staff; it is not a diagnosis.'}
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
