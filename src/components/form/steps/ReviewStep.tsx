import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { useData } from '../../../hooks/useData';
import { CHRONIC_LABELS, SEX_LABELS, SMOKING_LABELS } from '../../../data/formOptionLabels';
import { SCHEME_LABELS } from '../../../data/planItems';
import { CORE_STEPS } from '../../../types/screening';
import { Button } from '../../common/Button';
import { Alert } from '../../common/Alert';

const CORE_STEP_SET = new Set<string>([...CORE_STEPS, 'review']);

export function ReviewStep() {
  const { language, t } = useLanguage();
  const { state, submitSuccess } = useScreening();
  const { submitScreening } = useData();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const isTh = language === 'th';
  const d = state.data;

  async function handleSubmit() {
    setSubmitting(true);
    const plan = await submitScreening(d, {
      phq9Administered: state.requiredSteps.includes('phq9'),
      auditFullAdministered: state.requiredSteps.includes('audit-full'),
      barthelEligible: state.requiredSteps.includes('barthel-adl'),
    });
    submitSuccess(plan);
    setSubmitting(false);
    navigate('/results');
  }

  const extraSteps = state.requiredSteps.filter((s) => !CORE_STEP_SET.has(s));

  const summaryRows: Array<[string, string]> = [
    [
      isTh ? 'อายุ / เพศ' : 'Age / Sex',
      `${d.ageYears ?? '-'} / ${d.sex ? SEX_LABELS[d.sex][language] : '-'}`,
    ],
    [
      isTh ? 'โรคประจำตัว' : 'Chronic conditions',
      d.chronicConditions.length
        ? d.chronicConditions.map((c) => CHRONIC_LABELS[c][language]).join(', ')
        : '-',
    ],
    [
      isTh ? 'สิทธิการรักษา' : 'Health coverage',
      d.coverageScheme ? SCHEME_LABELS[d.coverageScheme][language] : '-',
    ],
    [isTh ? 'ยาที่ใช้ประจำ' : 'Regular medications', d.medCount != null ? String(d.medCount) : '-'],
    [isTh ? 'อยู่คนเดียว' : 'Lives alone', d.liveAlone === 'yes' ? t.common.yes : d.liveAlone === 'no' ? t.common.no : '-'],
    [isTh ? 'บุหรี่' : 'Smoking', d.smoking ? SMOKING_LABELS[d.smoking][language] : '-'],
    [
      isTh ? 'แบบประเมินเพิ่มเติมที่ทำ' : 'Extra assessments completed',
      extraSteps.length ? extraSteps.map((s) => t.steps[s].title).join(', ') : t.common.none,
    ],
  ];

  return (
    <div>
      <p className="text-muted">
        {isTh
          ? 'ตรวจทานข้อมูลก่อนส่ง หากต้องการแก้ไข กดปุ่ม "ก่อนหน้า"'
          : 'Review before submitting. Use "Back" to make changes.'}
      </p>
      <div className="table-wrapper">
        <table>
          <tbody>
            {summaryRows.map(([label, value]) => (
              <tr key={label}>
                <th style={{ width: '45%' }}>{label}</th>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {d.phq9[8] >= 1 && (
        <Alert variant="danger" title={isTh ? 'ต้องพบบุคลากรก่อนกลับ' : 'See staff before you leave'}>
          {isTh
            ? 'คำตอบของท่านบ่งชี้ว่าอาจมีความเสี่ยง ระบบจะแจ้งเจ้าหน้าที่ให้พบท่านก่อนกลับ'
            : 'Your answers indicate possible risk. Staff will be alerted to see you before discharge.'}
        </Alert>
      )}

      <Button block onClick={handleSubmit} disabled={submitting} className="mt-2">
        {submitting ? t.common.loading : t.common.submit}
      </Button>
    </div>
  );
}
