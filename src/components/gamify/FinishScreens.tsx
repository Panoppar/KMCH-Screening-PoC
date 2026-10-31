import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { Check, MessageCircle } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useScreening } from '../../context/ScreeningContext';
import { computeStages } from '../../utils/stages';
import { partCount } from '../../utils/stepParts';
import type { CarePlan } from '../../types/screening';
import { HotlineCard, MascotBubble, PrimaryButton, ScreenShell, SecondaryButton } from '../kq';
import { MedalShelf } from './Medal';
import styles from './FinishScreens.module.css';

/**
 * Placeholder form number for the PoC, derived from the plan timestamp so it stays stable
 * across re-renders. TODO(api): replace with the real form number issued by the backend.
 */
function formNumberFor(plan: CarePlan): string {
  return `PoC-${Date.parse(plan.generatedAt).toString(36).toUpperCase()}`;
}

/** 05 Mission complete: summary, QR for the station, link to the plan. */
export function SuccessScreen() {
  const { t } = useLanguage();
  const { state } = useScreening();
  const navigate = useNavigate();
  const s = t.onboarding.success;
  const m = t.onboarding.mission;
  const plan = state.carePlan!;

  const whole = state.pathway === 'whole';
  const stages = computeStages(state.requiredSteps, state.requiredSteps.length);
  const stagesDone = stages.filter((x) => x.status === 'done').length;
  const pages = state.requiredSteps.slice(1).reduce((n, id) => n + partCount(id), 0);
  const formNo = formNumberFor(plan);
  const feelingsFlag = state.data.phq9[8] >= 1;

  return (
    <ScreenShell>
      <div className={styles.grid}>
        <section className={styles.main}>
          <MascotBubble as="h1" size={64} hint={s.sub}>
            {s.title}
          </MascotBubble>

          <ul className={styles.tiles}>
            {whole && (
              <li className={styles.tile}>
                <span className={styles.tileValue}>{stagesDone}</span>
                <span className={styles.tileLabel}>{s.stagesLabel}</span>
              </li>
            )}
            <li className={styles.tile}>
              <span className={styles.tileValue}>{pages}</span>
              <span className={styles.tileLabel}>{s.pagesLabel}</span>
            </li>
          </ul>

          {whole && (
            <MedalShelf
              earned={stages.map((x) => x.status === 'done') as [boolean, boolean, boolean]}
              slotLabel={t.onboarding.medal.medalLabel}
            />
          )}

          {(plan.hasRedFlag || feelingsFlag) && (
            <div className={styles.staff} role="status">
              <strong>{s.staffNote}</strong>
              <span>{s.staffNoteSub}</span>
            </div>
          )}
          {feelingsFlag && <HotlineCard title={t.onboarding.question.hotline} hours={t.onboarding.question.hotlineHours} />}

          <PrimaryButton block onClick={() => navigate('/results')}>
            {s.viewPlan}
          </PrimaryButton>
        </section>

        <section className={styles.qr} aria-labelledby="qr-title">
          <h2 id="qr-title" className={styles.qrTitle}>
            {s.qrTitle}
          </h2>
          <div className={styles.qrBox}>
            <QRCodeSVG value={formNo} title={s.qrTitle} size={176} level="M" bgColor="transparent" fgColor="currentColor" />
          </div>
          <p className={styles.qrNo}>
            {s.formNo} <strong>{formNo}</strong>
          </p>
          <p className={styles.qrHint}>{s.qrHint}</p>
          <span className={styles.srOnly}>{m.title}</span>
        </section>
      </div>
    </ScreenShell>
  );
}

/** R1 Waiting for the plan (mobile unit: staff review results before the person is told). */
export function WaitingScreen() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const w = t.onboarding.waiting;

  return (
    <ScreenShell>
      <div className={styles.waitWrap}>
        <MascotBubble as="h1" size={64} hint={w.sub}>
          {w.title}
        </MascotBubble>

        <ol className={styles.timeline}>
          {w.steps.map((label, i) => {
            const status = i === 0 ? 'done' : i === 1 ? 'current' : 'upcoming';
            return (
              <li
                key={label}
                className={clsx(styles.step, styles[status])}
                aria-current={status === 'current' ? 'step' : undefined}
              >
                <span className={styles.dot} aria-hidden="true">
                  {status === 'done' ? <Check size={16} strokeWidth={3} /> : i + 1}
                </span>
                <span>{label}</span>
              </li>
            );
          })}
        </ol>

        <div className={styles.line}>
          <span className={styles.lineIcon} aria-hidden="true">
            <MessageCircle size={22} />
          </span>
          {w.line}
        </div>

        <SecondaryButton onClick={() => navigate('/')}>{w.home}</SecondaryButton>
      </div>
    </ScreenShell>
  );
}
