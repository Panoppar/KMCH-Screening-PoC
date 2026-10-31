import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { Check, ClipboardList, Footprints, HeartPulse, Sparkles, User } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useScreening } from '../../context/ScreeningContext';
import { computeStages, DEEP_STEPS, MAIN_STAGES } from '../../utils/stages';
import {
  HotlineCard,
  MascotBubble,
  PrimaryButton,
  ScreenShell,
  SecondaryButton,
  SegmentProgress,
  StageChip,
  TopBar,
} from '../kq';
import { DynamicStepRenderer } from './DynamicStepRenderer';
import styles from './CoreForm.module.css';

const STAGE_ICONS: Record<1 | 2 | 3, ReactNode> = {
  1: <User size={18} />,
  2: <HeartPulse size={18} />,
  3: <Footprints size={18} />,
};

/** Steps that deal with feelings: calm tokens, hotline always visible, no bounce. */
const CALM_STEPS = ['mood-2q', 'phq9'];

/**
 * Shell for the whole multi-step flow: mandatory Core Module steps plus
 * whichever conditional modules `requiredSteps` currently contains. This
 * component never hard-codes the step list - it only reads
 * `state.requiredSteps` / `currentStepIndex` from ScreeningContext, so the
 * Core Gateway + trigger logic in utils/requiredSteps.ts is the single
 * source of truth for form flow. Stage grouping (utils/stages.ts) is display only.
 *
 * Phone: single column, action bar stuck to the bottom. Desktop: question card
 * on the left (fields flow into two columns) and stage progress aside on the right.
 */
export function CoreForm() {
  const { t } = useLanguage();
  const { state, currentStepId, goNext, goPrev } = useScreening();
  const navigate = useNavigate();
  const m = t.onboarding.mission;
  const q = t.onboarding.question;

  const steps = state.requiredSteps;
  const idx = state.currentStepIndex;
  const isConsent = currentStepId === 'consent';
  const isReview = currentStepId === 'review';
  const calm = currentStepId != null && CALM_STEPS.includes(currentStepId);
  const whole = state.pathway === 'whole';

  const stages = computeStages(steps, idx);
  const mainStage = MAIN_STAGES.find((s) => currentStepId != null && s.steps.includes(currentStepId));
  const isDeep = currentStepId != null && DEEP_STEPS.includes(currentStepId);

  // Progress: within the stage for main steps, otherwise across all steps after consent.
  let pos: number;
  let total: number;
  if (mainStage) {
    const inStage = mainStage.steps.filter((s) => steps.includes(s));
    total = inStage.length;
    pos = inStage.indexOf(currentStepId!) + 1;
  } else {
    total = Math.max(steps.length - 1, 1);
    pos = Math.max(idx, 1);
  }

  const stepTitle = currentStepId ? (t.steps[currentStepId]?.title ?? '') : '';

  let chip: ReactNode;
  if (mainStage) {
    chip = (
      <StageChip icon={STAGE_ICONS[mainStage.id]}>
        {m.stageLabel(mainStage.id)} · {m.stageNames[mainStage.id - 1]}
      </StageChip>
    );
  } else if (isDeep) {
    chip = (
      <StageChip kind="deep" icon={<Sparkles size={18} />}>
        {m.deepTitle} · {m.deepNames[currentStepId!]}
      </StageChip>
    );
  } else {
    chip = <StageChip icon={<ClipboardList size={18} />}>{stepTitle}</StageChip>;
  }

  function canAdvance(): boolean {
    if (isConsent) return state.data.consentGiven === 'yes';
    return true;
  }

  function back() {
    // Consent is collected on the start page, so the first question goes back to the map / start.
    if (idx <= 1) navigate(whole ? '/mission' : '/');
    else goPrev();
  }

  return (
    <ScreenShell calm={calm}>
      <TopBar
        backLabel={t.common.back}
        onBack={isConsent ? undefined : back}
        stage={chip}
      />

      <div className={clsx(styles.layout, whole && styles.withAside)}>
        <div className={styles.main}>
          <div className={styles.head}>
            <MascotBubble as="h2" size={48}>
              {stepTitle}
            </MascotBubble>
            <SegmentProgress total={total} current={pos} label={q.progressLabel} />
          </div>

          <div key={currentStepId} className={clsx(styles.card, calm && styles.calmIn)}>
            {currentStepId && <DynamicStepRenderer stepId={currentStepId} />}
          </div>

          {calm && <HotlineCard title={q.hotline} hours={q.hotlineHours} />}

          {!isReview && (
            <div className={styles.actions}>
              {!isConsent && <SecondaryButton onClick={goNext}>{q.skip}</SecondaryButton>}
              <PrimaryButton onClick={goNext} disabled={!canAdvance()}>
                {t.common.next}
              </PrimaryButton>
            </div>
          )}
        </div>

        {whole && (
          <aside className={styles.aside} aria-label={q.progressLabel}>
            <h2 className={styles.asideTitle}>{m.title}</h2>
            <ol className={styles.stageList}>
              {stages.map((s) => (
                <li
                  key={s.id}
                  className={clsx(styles.stageRow, styles[s.status])}
                  aria-current={s.status === 'current' ? 'step' : undefined}
                >
                  <span className={styles.stageDot} aria-hidden="true">
                    {s.status === 'done' ? <Check size={14} strokeWidth={3} /> : s.id}
                  </span>
                  <span className={styles.stageName}>{m.stageNames[s.id - 1]}</span>
                  <span className={styles.stageState}>
                    {s.status === 'done' ? m.done : s.status === 'current' ? m.current : m.upcoming}
                  </span>
                </li>
              ))}
            </ol>
            <p className={styles.pageOf}>{q.pageOf(pos, total)}</p>
          </aside>
        )}
      </div>
    </ScreenShell>
  );
}
