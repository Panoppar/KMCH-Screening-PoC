import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { useData } from '../../../hooks/useData';
import { CHRONIC_LABELS, SEX_LABELS, SMOKING_LABELS, TOBACCO_LABELS } from '../../../data/formOptionLabels';
import { SCHEME_LABELS } from '../../../data/planItems';
import { OCC_HAZARD_LABELS, VACCINE_LABELS } from '../../../data/careRuleTables';
import type { StepId } from '../../../types/screening';
import { HotlineCard, PrimaryButton } from '../../kq';

interface Row {
  label: string;
  value: string;
}

/**
 * Last page before submitting: every answer grouped by the page it was given on,
 * each group with an "edit" button. Editing opens that page and "Save" brings
 * the person straight back here (see returnToReview in ScreeningContext).
 */
export function ReviewStep() {
  const { language, t } = useLanguage();
  const { state, submitSuccess, goToStep } = useScreening();
  const { submitScreening } = useData();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const isTh = language === 'th';
  const d = state.data;
  const steps = state.requiredSteps;

  async function handleSubmit() {
    setSubmitting(true);
    const plan = await submitScreening(d, {
      phq9Administered: steps.includes('phq9'),
      auditFullAdministered: steps.includes('audit-full'),
      barthelEligible: steps.includes('barthel-adl'),
    });
    submitSuccess(plan);
    setSubmitting(false);
    navigate('/results');
  }

  const dash = '-';
  const none = isTh ? 'ไม่มี' : 'None';
  const yn = (v: string | null) =>
    v === 'yes' ? t.common.yes : v === 'no' ? t.common.no : v === 'unknown' ? t.common.unknown : v === 'unsure' ? (isTh ? 'ไม่แน่ใจ' : 'Not sure') : dash;
  const num = (v: number | null, unit: string) => (v == null ? dash : `${v} ${unit}`);
  const list = (xs: string[]) => (xs.length ? xs.join(', ') : none);
  const answered = (xs: Array<number | null>) => xs.filter((v) => v != null && v >= 0).length;

  const vaccineDone = d.vaccineHistory.filter((v) => v.status === 'done').map((v) => VACCINE_LABELS[v.key]?.[language] ?? v.key);
  const products = [
    ...(d.smokingProducts.includes('ecig') ? [isTh ? 'บุหรี่ไฟฟ้า' : 'E-cigarette'] : []),
    ...(d.smokingProducts.includes('tobacco')
      ? [
          (isTh ? 'บุหรี่ใบยา' : 'Leaf tobacco') +
            (d.tobaccoTypes.length ? ` (${d.tobaccoTypes.map((k) => TOBACCO_LABELS[k][language]).join(', ')})` : ''),
        ]
      : []),
  ];
  const freqTh = ['ไม่เคยดื่ม', 'เดือนละครั้งหรือน้อยกว่า', '2-4 ครั้ง/เดือน', '2-3 ครั้ง/สัปดาห์', '4 ครั้งขึ้นไป/สัปดาห์'];
  const freqEn = ['Never', 'Monthly or less', '2-4 times/month', '2-3 times/week', '4+ times/week'];
  const HELP_LABELS: Record<string, string> = {
    always: isTh ? 'มีเป็นประจำ' : 'Regularly',
    sometimes: isTh ? 'มีบางเวลา' : 'Sometimes',
    none: isTh ? 'ไม่มี' : 'No one',
  };
  const workGate: Record<string, string> = {
    not_working: isTh ? 'ไม่ได้ทำงาน' : 'Not working',
    no_exposure: isTh ? 'ทำงาน แต่ไม่สัมผัส' : 'Working, no exposure',
    exposed: isTh ? 'สัมผัส' : 'Exposed',
  };

  const sections: Partial<Record<StepId, Row[]>> = {
    demographics: [
      { label: t.fields.age, value: num(d.ageYears, isTh ? 'ปี' : 'yrs') },
      { label: t.fields.sex, value: d.sex ? SEX_LABELS[d.sex][language] : dash },
      { label: isTh ? 'สิทธิการรักษา' : 'Health coverage', value: d.coverageSchemes.length ? d.coverageSchemes.map((s) => SCHEME_LABELS[s][language]).join(', ') : dash },
      {
        // throughContract='yes' means "via employer" - the question is framed as
        // "came in on your own?", so the displayed answer is the inverse.
        label: t.fields.throughContract,
        value: yn(d.throughContract === 'yes' ? 'no' : d.throughContract === 'no' ? 'yes' : null) +
          (d.throughContract === 'yes' && d.employerName ? ` (${d.employerName})` : ''),
      },
    ],
    history: [
      {
        label: isTh ? 'โรคประจำตัว อาการ หรือภาวะ' : 'Conditions',
        value: list(d.chronicConditions.filter((c) => c !== 'none').map((c) => CHRONIC_LABELS[c][language])),
      },
      { label: isTh ? 'ธาลัสซีเมีย' : 'Thalassemia', value: d.vaccineAffectingConditions.includes('thalassemia') ? t.common.yes : none },
      { label: isTh ? 'ยาที่ใช้ประจำ' : 'Regular medications', value: num(d.medCount, isTh ? 'รายการ' : 'items') },
    ],
    dependents: [
      {
        label: isTh ? 'เด็ก 0-14 ปีที่ดูแล' : 'Children 0-14 in care',
        value: d.childrenInCare.length ? `${d.childrenInCare.length} ${isTh ? 'คน' : ''}`.trim() : none,
      },
      { label: isTh ? 'ผู้สูงอายุที่ดูแล' : 'Older person in care', value: yn(d.elderInCare) },
    ],
    caregiver: [
      { label: isTh ? 'มีคนช่วยดูแลเมื่อเจ็บป่วย' : 'Help when unwell', value: d.helpWhenSick ? HELP_LABELS[d.helpWhenSick] : dash },
    ],
    vaccines: [{ label: isTh ? 'เคยได้รับ/เคยตรวจแล้ว' : 'Already done', value: list(vaccineDone) }],
    anthro: [
      { label: isTh ? 'น้ำหนัก / ส่วนสูง' : 'Weight / height', value: `${num(d.weightKg, isTh ? 'กก.' : 'kg')} / ${num(d.heightCm, isTh ? 'ซม.' : 'cm')}` },
      { label: isTh ? 'ความดันโลหิต' : 'Blood pressure', value: d.lastSbp != null && d.lastDbp != null ? `${d.lastSbp}/${d.lastDbp} mmHg` : dash },
      { label: isTh ? 'อัตราการเต้นของหัวใจ' : 'Heart rate', value: num(d.lastHr, isTh ? 'ครั้ง/นาที' : 'bpm') },
      { label: isTh ? 'น้ำตาลหลังอดอาหาร' : 'Fasting blood sugar', value: num(d.lastFbs, 'mg/dL') },
    ],
    lifestyle: [
      { label: isTh ? 'การสูบบุหรี่' : 'Smoking', value: d.smoking ? SMOKING_LABELS[d.smoking][language] : dash },
      ...(products.length ? [{ label: isTh ? 'ชนิดที่สูบ' : 'Type', value: products.join(', ') }] : []),
      { label: isTh ? 'ความถี่ในการดื่ม' : 'Drinking frequency', value: d.auditC[0] == null ? dash : (isTh ? freqTh : freqEn)[d.auditC[0]] },
    ],
    'audit-full': [{ label: isTh ? 'ตอบแล้ว' : 'Answered', value: `${answered(d.auditFull)}/7` }],
    'mood-2q': [
      { label: isTh ? 'รู้สึกหดหู่ เศร้า ท้อแท้' : 'Feeling down', value: yn(d.mood2Q[0]) },
      { label: isTh ? 'เบื่อ ทำอะไรไม่เพลิดเพลิน' : 'Little interest', value: yn(d.mood2Q[1]) },
    ],
    phq9: [{ label: isTh ? 'ตอบแล้ว' : 'Answered', value: `${answered(d.phq9)}/9` }],
    'triage-gates': [
      { label: isTh ? 'ต้องมีคนช่วยกิจวัตร' : 'Needs help with daily tasks', value: yn(d.adlGateAnswer) },
      { label: isTh ? 'ความจำแย่ลง' : 'Memory getting worse', value: yn(d.memoryGateAnswer) },
      {
        label: isTh ? 'สิ่งที่เจอในงาน' : 'Work exposure',
        value:
          d.workGateAnswer === 'exposed' && d.occHazards.some((h) => h !== 'none')
            ? list(d.occHazards.filter((h) => h !== 'none').map((h) => OCC_HAZARD_LABELS[h][language]))
            : d.workGateAnswer ? workGate[d.workGateAnswer] : dash,
      },
    ],
    'barthel-adl': [{ label: isTh ? 'ตอบแล้ว' : 'Answered', value: `${answered(d.barthelItems)}/10` }],
  };

  // Show groups in flow order; steps without a summary still get an edit row.
  const groups = steps
    .filter((s) => s !== 'consent' && s !== 'review')
    .map((s) => ({ step: s, index: steps.indexOf(s), rows: sections[s] ?? [] }));

  // One full-width wrapper: the step card otherwise flows children into columns on desktop.
  return (
    <div>
      <div className="review-page">
      <p className="text-muted">
        {isTh
          ? 'ตรวจทานคำตอบก่อนส่ง กด "แก้ไข" ที่หัวข้อใดก็ได้เพื่อเปลี่ยนคำตอบ แล้วระบบจะพากลับมาหน้านี้'
          : 'Check your answers before sending. Tap "Edit" on any section to change it; you will come straight back here.'}
      </p>

      <div className="review-list">
        {groups.map(({ step, index, rows }) => (
          <section key={step} className="review-section">
            <div className="review-head">
              <h3>{t.steps[step]?.title ?? step}</h3>
              <button type="button" className="review-edit" onClick={() => goToStep(index, true)}>
                <Pencil size={16} aria-hidden="true" />
                {isTh ? 'แก้ไข' : 'Edit'}
              </button>
            </div>
            {rows.length > 0 && (
              <dl>
                {rows.map((r) => (
                  <div key={r.label} className="review-row">
                    <dt>{r.label}</dt>
                    <dd>{r.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>
        ))}
      </div>

      {d.phq9[8] >= 1 && (
        <div className="stack">
          <div className="alert alert-info" role="status">
            <span className="alert-title">{t.onboarding.question.staffNote}</span>
          </div>
          <HotlineCard title={t.onboarding.question.hotline} hours={t.onboarding.question.hotlineHours} />
        </div>
      )}

      <div className="review-submit">
        <PrimaryButton block onClick={handleSubmit} disabled={submitting}>
          {submitting ? t.common.loading : t.common.submit}
        </PrimaryButton>
      </div>
      </div>
    </div>
  );
}
