import { useState } from 'react';
import { Heart } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { ScreenShell, PrimaryButton, ChoiceGroup, ChoiceTile, ScaleButtons } from '../components/kq';
import { satisfactionApi } from '../api/satisfaction';

type YesNo = boolean | null;

/**
 * Public satisfaction survey, reached by a QR code posted outside each doctor's
 * room (not room-specific - it asks about the visit overall). No LINE session:
 * this route sits outside LineGate in App.tsx, and the response carries no
 * patient identity at all.
 */
export function SatisfactionPage() {
  const { language } = useLanguage();
  const isTh = language === 'th';

  const [overallScore, setOverallScore] = useState<number | null>(null);
  const [willReturn, setWillReturn] = useState<YesNo>(null);
  const [willRecommend, setWillRecommend] = useState<YesNo>(null);
  const [status, setStatus] = useState<'form' | 'submitting' | 'done' | 'error'>('form');

  const canSubmit = overallScore !== null && willReturn !== null && willRecommend !== null;

  async function submit() {
    if (!canSubmit || overallScore === null || willReturn === null || willRecommend === null) return;
    setStatus('submitting');
    try {
      await satisfactionApi.submit({ overallScore, willReturn, willRecommend });
      setStatus('done');
    } catch {
      setStatus('error');
    }
  }

  if (status === 'done') {
    return (
      <ScreenShell>
        <div className="satisfaction-page">
          <section className="satisfaction-card" aria-live="polite">
            <span className="satisfaction-icon" aria-hidden="true">
              <Heart size={34} />
            </span>
            <h1>{isTh ? 'ขอบคุณสำหรับความคิดเห็น' : 'Thank you for your feedback'}</h1>
            <p>
              {isTh
                ? 'คำตอบของท่านจะช่วยให้โรงพยาบาลพัฒนาการบริการให้ดียิ่งขึ้น'
                : 'Your answers help the hospital improve its service.'}
            </p>
          </section>
        </div>
      </ScreenShell>
    );
  }

  return (
    <ScreenShell>
      <div className="satisfaction-page">
        <section className="satisfaction-card">
          <img className="satisfaction-logo" src="/kmch-logo.png" alt="KMCH" />
          <h1>{isTh ? 'แบบประเมินความพึงพอใจ' : 'Satisfaction survey'}</h1>

          <div className="satisfaction-question">
            <p id="q1-label" className="satisfaction-question-text">
              ท่านมีความพึงพอใจต่อบริการที่ได้รับจากโรงพยาบาลโดยรวมในระดับใด
            </p>
            <ScaleButtons
              value={overallScore}
              onChange={setOverallScore}
              labelledBy="q1-label"
              levelLabel={(n) => `ระดับ ${n}`}
              lowLabel={isTh ? 'น้อยที่สุด' : 'Lowest'}
              highLabel={isTh ? 'มากที่สุด' : 'Highest'}
            />
          </div>

          <div className="satisfaction-question">
            <p id="q2-label" className="satisfaction-question-text">
              ถ้าท่านสามารถเลือกโรงพยาบาลได้ ท่านจะเลือกกลับมาใช้บริการที่ รพ.นี้อีกหรือไม่
            </p>
            <ChoiceGroup mode="single" columns={2} labelledBy="q2-label">
              <ChoiceTile label="มา" selected={willReturn === true} onSelect={() => setWillReturn(true)} />
              <ChoiceTile label="ไม่มา" selected={willReturn === false} onSelect={() => setWillReturn(false)} />
            </ChoiceGroup>
          </div>

          <div className="satisfaction-question">
            <p id="q3-label" className="satisfaction-question-text">
              ท่านจะแนะนำญาติหรือคนรู้จักมาใช้บริการที่โรงพยาบาลนี้หรือไม่
            </p>
            <ChoiceGroup mode="single" columns={2} labelledBy="q3-label">
              <ChoiceTile label="แนะนำ" selected={willRecommend === true} onSelect={() => setWillRecommend(true)} />
              <ChoiceTile label="ไม่แนะนำ" selected={willRecommend === false} onSelect={() => setWillRecommend(false)} />
            </ChoiceGroup>
          </div>

          {status === 'error' && (
            <p className="satisfaction-error" role="alert">
              {isTh ? 'ส่งคำตอบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง' : 'Could not submit. Please try again.'}
            </p>
          )}

          <PrimaryButton onClick={submit} disabled={!canSubmit || status === 'submitting'}>
            {status === 'submitting' ? (isTh ? 'กำลังส่ง…' : 'Submitting…') : isTh ? 'ส่งคำตอบ' : 'Submit'}
          </PrimaryButton>
        </section>
      </div>
    </ScreenShell>
  );
}
