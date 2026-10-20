import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { RadioGroup } from '../../common/RadioGroup';
import { Alert } from '../../common/Alert';

export function ConsentStep() {
  const { language } = useLanguage();
  const { state, updateField } = useScreening();

  const text =
    language === 'th'
      ? 'ข้าพเจ้าได้รับคำอธิบายว่าข้อมูลนี้ใช้เพื่อคัดกรองและวางแผนดูแลสุขภาพของข้าพเจ้า เข้าถึงได้เฉพาะบุคลากรทางการแพทย์ และรายงานภาพรวมจะไม่ระบุตัวบุคคล'
      : 'I have been informed this data is used to screen and plan my own health care, is accessible only to clinical staff, and aggregate reports will not identify me.';

  return (
    <div>
      <p>{text}</p>
      <RadioGroup
        name="consentGiven"
        value={state.data.consentGiven}
        onChange={(v) => updateField('consentGiven', v)}
        options={[
          { value: 'yes', label: language === 'th' ? 'ยินยอม' : 'I consent' },
          { value: 'no', label: language === 'th' ? 'ไม่ยินยอม' : 'I do not consent' },
        ]}
      />
      {state.data.consentGiven === 'no' && (
        <Alert variant="warning" title={language === 'th' ? 'ไม่สามารถดำเนินการต่อ' : 'Cannot continue'}>
          {language === 'th'
            ? 'หากไม่ยินยอม จะไม่มีการบันทึกข้อมูลสุขภาพของท่าน'
            : 'If you do not consent, none of your health data will be recorded.'}
        </Alert>
      )}
    </div>
  );
}
