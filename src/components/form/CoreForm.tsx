import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { ArrowLeft, Check, ClipboardList, Footprints, HeartPulse, Sparkles, User } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useScreening } from '../../context/ScreeningContext';
import { computeStages, DEEP_STEPS, MAIN_STAGES } from 'kmch-screening-engine/utils/stages';
import type { StepId } from 'kmch-screening-engine/types/screening';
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
import { MedalScreen } from '../gamify/MedalScreen';
import { hasDmHtFollowup, historyPartSlugs, partCount } from 'kmch-screening-engine/utils/stepParts';
import { missingAnswers } from 'kmch-screening-engine/utils/requiredAnswers';
import styles from './CoreForm.module.css';

const STAGE_ICONS: Record<1 | 2 | 3, ReactNode> = {
  1: <User size={18} />,
  2: <HeartPulse size={18} />,
  3: <Footprints size={18} />,
};

/** Steps that deal with feelings: calm tokens, hotline always visible, no bounce. */
const CALM_STEPS = ['st5'];

/** Parts (sub-pages) of a step that deal with feelings. */
function isCalmPage(stepId: string | undefined, part: number): boolean {
  if (!stepId) return false;
  void part;
  return CALM_STEPS.includes(stepId);
}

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
  const { t, language } = useLanguage();
  const { state, currentStepId, goNext, goPrev } = useScreening();
  const navigate = useNavigate();
  const m = t.onboarding.mission;
  const q = t.onboarding.question;

  const steps = state.requiredSteps;
  const idx = state.currentStepIndex;
  const isConsent = currentStepId === 'consent';
  const isReview = currentStepId === 'review';
  const whole = state.pathway === 'whole';

  // Long steps are split into short pages. Part state belongs to one step: arriving at a
  // different step starts at its first page (or its last, when coming back to it).
  const [partState, setPartState] = useState<{ step: string | undefined; part: number }>({
    step: currentStepId,
    part: 0,
  });
  const parts = partCount(currentStepId, state.data);
  const part = partState.step === currentStepId ? Math.min(partState.part, parts - 1) : 0;
  const calm = isCalmPage(currentStepId, part);
  const [medal, setMedal] = useState<1 | 2 | 3 | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [currentStepId, part]);

  const stages = computeStages(steps, idx);
  const mainStage = MAIN_STAGES.find((s) => currentStepId != null && s.steps.includes(currentStepId));
  const isDeep = currentStepId != null && DEEP_STEPS.includes(currentStepId);

  // Progress: within the stage for main steps, otherwise across all steps after consent.
  const pagesOf = (list: string[]) => list.reduce((n, s) => n + partCount(s as StepId, state.data), 0);
  let pos: number;
  let total: number;
  if (mainStage) {
    const inStage = mainStage.steps.filter((s) => steps.includes(s));
    total = pagesOf(inStage);
    pos = pagesOf(inStage.slice(0, inStage.indexOf(currentStepId!))) + part + 1;
  } else {
    const afterConsent = steps.slice(1);
    total = Math.max(pagesOf(afterConsent), 1);
    pos = pagesOf(steps.slice(1, idx)) + part + 1;
  }

  const stepTitle = currentStepId ? (t.steps[currentStepId]?.title ?? '') : '';
  // History's page order shifts depending on the person's own answers (the
  // DM/HT follow-up page only exists for some people), so its titles are
  // looked up by slug via the same source of truth as HistoryStep itself,
  // not by a fixed part-number array like every other step.
  const historyTitle =
    currentStepId === 'history'
      ? q.historyPartTitles[historyPartSlugs(hasDmHtFollowup(state.data))[part]]
      : undefined;
  const pageTitle = historyTitle || (currentStepId && q.partTitles[currentStepId]?.[part]) || stepTitle;

  let chip: ReactNode;
  if (isDeep) {
    chip = (
      <StageChip kind="deep" icon={<Sparkles size={18} />}>
        {m.deepTitle} · {m.deepNames[currentStepId!]}
      </StageChip>
    );
  } else if (mainStage) {
    chip = (
      <StageChip icon={STAGE_ICONS[mainStage.id]}>
        {m.stageLabel(mainStage.id)} · {m.stageNames[mainStage.id - 1]}
      </StageChip>
    );
  } else {
    chip = <StageChip icon={<ClipboardList size={18} />}>{stepTitle}</StageChip>;
  }

  // Required questions on this page that still have no answer (Next stays off until empty).
  const missing = isConsent ? [] : missingAnswers(currentStepId, part, state.data, state.targetedModule, language);

  function canAdvance(): boolean {
    if (isConsent) return state.data.consentGiven === 'yes';
    return missing.length === 0;
  }

  function next() {
    if (part < parts - 1) {
      setPartState({ step: currentStepId, part: part + 1 });
      return;
    }
    // Leaving the last step of a main stage earns its medal (whole-health pathway only).
    if (whole && mainStage && !state.returnToReview) {
      const inStage = mainStage.steps.filter((s) => steps.includes(s));
      if (currentStepId === inStage[inStage.length - 1]) setMedal(mainStage.id);
    }
    goNext();
  }

  function back() {
    if (part > 0) {
      setPartState({ step: currentStepId, part: part - 1 });
    } else if (idx <= 1) {
      // Consent is collected on the start page, so the first question goes back to the map / start.
      navigate(whole ? '/mission' : '/start');
    } else {
      const prev = steps[idx - 1];
      setPartState({ step: prev, part: partCount(prev, state.data) - 1 });
      goPrev();
    }
  }

  if (medal) {
    // Stage 3 contains the mood questions: celebrate quietly (no confetti, no bounce).
    return (
      <MedalScreen
        stage={medal}
        calm={medal === 3}
        onContinue={() => setMedal(null)}
        onRest={() => navigate('/mission')}
      />
    );
  }

  return (
    <ScreenShell calm={calm}>
      {/* Back sits beside Next at the bottom; the review page has no bottom bar, so it keeps the top one. */}
      <TopBar backLabel={t.common.back} onBack={isReview ? back : undefined} stage={chip} hideBack={!isReview} />

      <div className={clsx(styles.layout, whole && styles.withAside)}>
        <div className={styles.main}>
          <div className={styles.head}>
            <MascotBubble as="h1" size={48}>
              {pageTitle}
            </MascotBubble>
            <SegmentProgress total={total} current={pos} label={q.progressLabel} />
          </div>

          {!isReview && missing.length > 0 && (
            <p className={styles.missing} role="status">
              {language === 'th' ? 'กรุณาตอบข้อที่มี * ให้ครบ: ' : 'Please answer the questions marked *: '}
              {missing.join(' · ')}
            </p>
          )}

          <div key={`${currentStepId}-${part}`} className={clsx(styles.card, calm && styles.calmIn)}>
            {currentStepId && <DynamicStepRenderer stepId={currentStepId} part={part} />}
          </div>

          {calm && <HotlineCard title={q.hotline} hours={q.hotlineHours} />}

          {!isReview && (
            <div className={styles.actions}>
              {!isConsent && (
                <SecondaryButton onClick={back}>
                  <ArrowLeft size={18} aria-hidden="true" /> {t.common.back}
                </SecondaryButton>
              )}
              <PrimaryButton onClick={next} disabled={!canAdvance()}>
                {state.returnToReview && part === parts - 1
                  ? language === 'th' ? 'บันทึก กลับหน้าตรวจทาน' : 'Save & back to review'
                  : t.common.next}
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
