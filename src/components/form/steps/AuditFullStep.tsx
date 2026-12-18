import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { FormField } from '../../common/FormField';
import { LevelLegend, LevelScale } from '../../kq';
import type { StepPartProps } from '../../../utils/stepParts';

const SCALE5_TH = ['ไม่เคย', 'น้อยกว่าเดือนละครั้ง', 'เดือนละครั้ง', 'สัปดาห์ละครั้ง', 'ทุกวันหรือเกือบทุกวัน'];
const SCALE5_EN = ['Never', 'Less than monthly', 'Monthly', 'Weekly', 'Daily or almost daily'];
const ITEMS5_TH = [
  '4. ท่านมีความรู้สึกอยากดื่มแอลกอฮอล์ตลอดเวลาหรือไม่',
  '5. ไม่สามารถทำในสิ่งที่ทำได้ในเวลาปกติ เพราะการดื่ม',
  '6. ต้องดื่มทันทีในตอนเช้า เพื่อให้ร่างกายพร้อมหลังจากดื่มหนักในคืนก่อน',
  '7. รู้สึกผิดหรือเสียใจหลังจากดื่ม',
  '8. จำไม่ได้ว่าเกิดอะไรขึ้นในคืนก่อน เพราะดื่ม',
];
const ITEMS5_EN = [
  '4. Do you feel a constant craving for alcohol?',
  '5. Failed to do what was normally expected because of drinking',
  '6. Needed a drink in the morning after heavy drinking the night before',
  '7. Had a feeling of guilt or remorse after drinking',
  '8. Unable to remember what happened the night before because of drinking',
];

const SCALE3_TH = ['ไม่เคย', 'เคย แต่ไม่ใช่ในปีที่ผ่านมา', 'เคย ในปีที่ผ่านมา'];
const SCALE3_EN = ['Never', 'Yes, but not in the last year', 'Yes, during the last year'];
const ITEMS3_TH = [
  '9. ท่านหรือคนอื่นเคยได้รับบาดเจ็บ เพราะการดื่มของท่านหรือไม่',
  '10. ญาติ เพื่อน แพทย์ หรือบุคลากรสาธารณสุข เคยเป็นห่วงเรื่องการดื่มของท่าน หรือแนะนำให้ลดการดื่มหรือไม่',
];
const ITEMS3_EN = [
  '9. Have you or someone else been injured because of your drinking',
  "10. Has a relative, friend, doctor, or health worker been concerned about your drinking or suggested you cut down",
];

export const AUDIT_PARTS = [[0, 1, 2], [3, 4], [5, 6]];

export function AuditFullStep({ part = 0 }: StepPartProps) {
  const { language } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';

  function setItem(index: number, value: number) {
    const next = [...d.auditFull];
    next[index] = value;
    updateField('auditFull', next);
  }

  return (
    <div>
      <div className="stack">
        <LevelLegend
          levels={(AUDIT_PARTS[part][0] < 5 ? (isTh ? SCALE5_TH : SCALE5_EN) : isTh ? SCALE3_TH : SCALE3_EN).map(
            (label, idx) => ({ value: AUDIT_PARTS[part][0] < 5 ? idx : idx * 2, label }),
          )}
        />
      </div>
      {AUDIT_PARTS[part].map((itemIndex) => {
        const five = itemIndex < 5;
        const label = five ? (isTh ? ITEMS5_TH : ITEMS5_EN)[itemIndex] : (isTh ? ITEMS3_TH : ITEMS3_EN)[itemIndex - 5];
        // The 3-answer items score 0 / 2 / 4.
        const levels = (five ? (isTh ? SCALE5_TH : SCALE5_EN) : isTh ? SCALE3_TH : SCALE3_EN).map((sLabel, idx) => ({
          value: five ? idx : idx * 2,
          label: sLabel,
        }));
        return (
          <FormField required key={itemIndex} label={label}>
            <LevelScale
              levels={levels}
              value={d.auditFull[itemIndex] < 0 ? null : d.auditFull[itemIndex]}
              onChange={(v) => setItem(itemIndex, v)}
            />
          </FormField>
        );
      })}
    </div>
  );
}
