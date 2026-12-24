import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useScreening } from '../../context/ScreeningContext';
import { computeStages, DEEP_STEPS } from 'kmch-screening-engine/utils/stages';
import { PrimaryButton, ScreenShell, SecondaryButton } from '../kq';
import { Confetti, Medal, MedalShelf, StageIcon, type StageNumber } from './Medal';
import styles from './MedalScreen.module.css';

export interface MedalScreenProps {
  /** The main stage just finished. */
  stage: StageNumber;
  /** Stage contained sensitive questions: no confetti, no bounce. */
  calm?: boolean;
  onContinue: () => void;
  onRest: () => void;
}

/**
 * 04 Stage cleared. One medal per main stage; nothing here mentions answers or scores.
 * Landscape: medal on the left, shelf + next stage + actions on the right.
 */
export function MedalScreen({ stage, calm, onContinue, onRest }: MedalScreenProps) {
  const { t } = useLanguage();
  const { state } = useScreening();
  const m = t.onboarding.mission;
  const md = t.onboarding.medal;

  const stages = computeStages(state.requiredSteps, state.currentStepIndex);
  const earned = stages.map((s) => s.status === 'done') as [boolean, boolean, boolean];
  const nextStage = stages.find((s) => s.status !== 'done' && s.pageCount > 0);
  const hasDeep = state.requiredSteps.some((s) => DEEP_STEPS.includes(s));

  const nextTitle = nextStage ? m.stageNames[nextStage.id - 1] : hasDeep ? m.deepTitle : m.review;
  const nextLabel = nextStage ? m.stageLabel(nextStage.id) : md.next;

  return (
    <ScreenShell calm={calm}>
      <div className={styles.grid}>
        <section className={styles.hero} aria-live="polite">
          <div className={styles.medalWrap}>
            {!calm && <Confetti />}
            <Medal stage={stage} label={md.medalLabel(stage)} animate={!calm} />
          </div>
          <h1 className={styles.title}>{md.title(stage)}</h1>
          <p className={styles.sub}>{md.sub}</p>
        </section>

        <section className={styles.side}>
          <div className={styles.panel}>
            <h2 className={styles.panelTitle}>{md.shelf}</h2>
            <MedalShelf earned={earned} slotLabel={md.medalLabel} />
          </div>

          <div className={styles.next}>
            <span className={styles.nextIcon} aria-hidden="true">
              {nextStage ? <StageIcon id={nextStage.id} size={26} /> : <ArrowRight size={26} />}
            </span>
            <span className={styles.nextText}>
              <span className={styles.nextLabel}>{nextLabel}</span>
              <span className={styles.nextTitle}>{nextTitle}</span>
              {nextStage && <span className={styles.nextMeta}>{m.pages(nextStage.pageCount)}</span>}
            </span>
          </div>

          <div className={styles.actions}>
            <SecondaryButton onClick={onRest}>{md.rest}</SecondaryButton>
            <PrimaryButton onClick={onContinue}>{md.go}</PrimaryButton>
          </div>
        </section>
      </div>
    </ScreenShell>
  );
}
