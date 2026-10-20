import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { FormField } from '../../common/FormField';
import { RadioGroup } from '../../common/RadioGroup';

const SCALE5_TH = ['ไม่เคย', 'น้อยกว่าเดือนละครั้ง', 'เดือนละครั้ง', 'สัปดาห์ละครั้ง', 'ทุกวันหรือเกือบทุกวัน'];
const SCALE5_EN = ['Never', 'Less than monthly', 'Monthly', 'Weekly', 'Daily or almost daily'];
const ITEMS5_TH = [
  '4. พบว่าเมื่อเริ่มดื่มแล้ว ไม่สามารถหยุดดื่มได้',
  '5. ไม่สามารถทำในสิ่งที่ทำได้ในเวลาปกติ เพราะการดื่ม',
  '6. ต้องดื่มทันทีในตอนเช้า เพื่อให้ร่างกายพร้อมหลังจากดื่มหนักในคืนก่อน',
  '7. รู้สึกผิดหรือเสียใจหลังจากดื่ม',
  '8. จำไม่ได้ว่าเกิดอะไรขึ้นในคืนก่อน เพราะดื่ม',
];
const ITEMS5_EN = [
  '4. Found you were not able to stop drinking once you started',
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

export function AuditFullStep() {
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
      {(isTh ? ITEMS5_TH : ITEMS5_EN).map((label, i) => (
        <FormField key={i} label={label}>
          <RadioGroup
            name={`auditfull-${i}`}
            value={d.auditFull[i] < 0 ? null : String(d.auditFull[i])}
            onChange={(v) => setItem(i, Number(v))}
            options={(isTh ? SCALE5_TH : SCALE5_EN).map((s, idx) => ({ value: String(idx), label: s }))}
          />
        </FormField>
      ))}
      {(isTh ? ITEMS3_TH : ITEMS3_EN).map((label, i) => {
        const itemIndex = 5 + i;
        return (
          <FormField key={itemIndex} label={label}>
            <RadioGroup
              name={`auditfull-${itemIndex}`}
              value={d.auditFull[itemIndex] < 0 ? null : String(d.auditFull[itemIndex])}
              onChange={(v) => setItem(itemIndex, Number(v))}
              options={(isTh ? SCALE3_TH : SCALE3_EN).map((s, idx) => ({ value: String(idx * 2), label: s }))}
            />
          </FormField>
        );
      })}
    </div>
  );
}
