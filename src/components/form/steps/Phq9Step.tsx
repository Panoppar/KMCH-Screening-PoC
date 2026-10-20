import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { FormField } from '../../common/FormField';
import { RadioGroup } from '../../common/RadioGroup';
import { Alert } from '../../common/Alert';

const ITEMS_TH = [
  'เบื่อ ไม่สนใจอยากทำอะไร',
  'ไม่สบายใจ ซึมเศร้า ท้อแท้',
  'หลับยาก หรือหลับๆตื่นๆ หรือหลับมากไป',
  'เหนื่อยง่าย หรือไม่ค่อยมีแรง',
  'เบื่ออาหาร หรือกินมากเกินไป',
  'รู้สึกไม่ดีกับตัวเอง คิดว่าตัวเองล้มเหลว หรือทำให้ครอบครัวผิดหวัง',
  'สมาธิไม่ดีเวลาทำอะไร',
  'พูดช้า ทำอะไรช้าลงจนคนอื่นสังเกตเห็น หรือกระสับกระส่ายไม่อยู่นิ่ง',
  'คิดทำร้ายตนเอง หรือคิดว่าถ้าตายๆไปเสียคงจะดี',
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
const SCALE_TH = ['ไม่มีเลย', 'เป็นบางวัน', 'เป็นบ่อย', 'เป็นทุกวัน'];
const SCALE_EN = ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'];

export function Phq9Step() {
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
      <p className="text-muted">
        {isTh ? 'ใน 2 สัปดาห์ที่ผ่านมา รวมวันนี้ ท่านมีอาการเหล่านี้บ่อยแค่ไหน' : 'Over the last 2 weeks, how often have you been bothered by:'}
      </p>
      {items.map((label, i) => (
        <FormField key={i} label={`${i + 1}. ${label}`}>
          <RadioGroup
            name={`phq9-${i}`}
            value={d.phq9[i] < 0 ? null : String(d.phq9[i])}
            onChange={(v) => setItem(i, Number(v))}
            options={scale.map((s, idx) => ({ value: String(idx), label: s }))}
          />
        </FormField>
      ))}
      {d.phq9[8] >= 1 && (
        <Alert variant="danger" title={isTh ? 'สำคัญ' : 'Important'}>
          {isTh
            ? 'หากตอนนี้รู้สึกไม่สบายใจ หรือต้องการคุยกับใคร บอกเจ้าหน้าที่ได้ทันที หรือติดต่อสายด่วนสุขภาพจิต 1323 (ตลอด 24 ชั่วโมง)'
            : 'If you feel distressed right now, please tell staff immediately, or call the Mental Health Hotline 1323 (24 hours).'}
        </Alert>
      )}
    </div>
  );
}
