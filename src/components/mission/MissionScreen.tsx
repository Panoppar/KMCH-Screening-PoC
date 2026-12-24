import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { Check, Footprints, HeartPulse, Lock, LockOpen, Map, Sparkles, User } from 'lucide-react';
import { Accessibility, Brain, Factory, Wine } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useScreening } from '../../context/ScreeningContext';
import { computeDeepDives, computeStages, type StageInfo } from 'kmch-screening-engine/utils/stages';
import type { StepId } from 'kmch-screening-engine/types/screening';
import { MascotBubble, PrimaryButton, ScreenShell, StageChip, TopBar } from '../kq';
import styles from './MissionScreen.module.css';

const STAGE_ICONS: Record<1 | 2 | 3, ReactNode> = {
  1: <User size={28} />,
  2: <HeartPulse size={28} />,
  3: <Footprints size={28} />,
};

const DEEP_ICONS: Record<string, ReactNode> = {
  'audit-full': <Wine size={20} />,
  'barthel-adl': <Accessibility size={20} />,
  'ad8-self': <Brain size={20} />,
  'occ-risk': <Factory size={20} />,
};

/**
 * 02 Mission map + 03 follow-up stage selection. Phone: vertical path. Desktop: the
 * three stages in a row with the follow-up panel beside the gate card, all in one view.
 * Which stages/follow-ups exist comes from `requiredSteps` (engine); this screen only shows it.
 */
export function MissionScreen() {
  const { t } = useLanguage();
  const { state, currentStepId, goToStep } = useScreening();
  const navigate = useNavigate();
  const m = t.onboarding.mission;

  const stages = computeStages(state.requiredSteps, state.currentStepIndex);
  const deep = computeDeepDives(state.requiredSteps, stages);
  const atStart = stages[0].status === 'current' && state.currentStepIndex === stages[0].firstIndex;

  const ctaLabel = currentStepId === 'review' ? m.review : atStart ? m.begin : m.continue;

  function open(stage: StageInfo) {
    if (stage.status === 'upcoming') return;
    if (stage.status === 'done') goToStep(stage.firstIndex);
    navigate('/screening');
  }

  return (
    <ScreenShell>
      <TopBar
        backLabel={t.common.back}
        onBack={() => navigate('/start')}
        stage={<StageChip icon={<Map size={18} />}>{m.title}</StageChip>}
      />

      <div className={styles.top}>
        <div className={styles.mascot}>
          <MascotBubble as="h1" size={56}>
            {m.mascotLine}
          </MascotBubble>
        </div>
        <div className={styles.cta}>
          <PrimaryButton block onClick={() => navigate('/screening')}>
            {ctaLabel}
          </PrimaryButton>
        </div>
      </div>

      <ol className={styles.stages}>
        {stages.map((stage) => {
          const interactive = stage.status !== 'upcoming';
          const body = (
            <>
              <span className={clsx(styles.node, styles[stage.status])} aria-hidden="true">
                {STAGE_ICONS[stage.id]}
                {stage.status === 'done' && (
                  <span className={styles.nodeCheck}>
                    <Check size={12} strokeWidth={3} />
                  </span>
                )}
              </span>
              <span className={styles.stageText}>
                <span className={styles.stageLabel}>{m.stageLabel(stage.id)}</span>
                <span className={styles.stageName}>{m.stageNames[stage.id - 1]}</span>
                <span className={styles.stageMeta}>{m.pages(stage.pageCount)}</span>
              </span>
              <span className={clsx(styles.status, styles[`s_${stage.status}`])}>
                {stage.status === 'done' ? m.edit : stage.status === 'current' ? m.current : m.upcoming}
              </span>
            </>
          );
          return (
            <li key={stage.id} className={styles.stageItem}>
              {interactive ? (
                <button
                  type="button"
                  className={clsx(styles.stage, stage.status === 'current' && styles.stageCurrent)}
                  onClick={() => open(stage)}
                  aria-current={stage.status === 'current' ? 'step' : undefined}
                >
                  {body}
                </button>
              ) : (
                <div className={clsx(styles.stage, styles.stageLocked)}>{body}</div>
              )}
            </li>
          );
        })}
      </ol>

      <div className={styles.lower}>
        <div className={styles.gate}>
          <span className={styles.gateIcon} aria-hidden="true">
            <Sparkles size={22} />
          </span>
          <div>
            <h2 className={styles.gateTitle}>{m.gateTitle}</h2>
            <p className={styles.gateText}>{m.gateText}</p>
          </div>
        </div>

        <section className={styles.deep} aria-labelledby="deep-title">
          <h2 id="deep-title" className={styles.deepTitle}>
            {m.deepTitle}
          </h2>
          {deep.revealed ? (
            <>
              <ul className={styles.deepGrid}>
                {deep.unlocked.map((id: StepId) => (
                  <li key={id} className={clsx(styles.deepItem, styles.deepOpen)}>
                    <span className={styles.deepIcon} aria-hidden="true">
                      {DEEP_ICONS[id]}
                    </span>
                    <span className={styles.deepName}>{m.deepNames[id]}</span>
                    <LockOpen size={16} aria-label={m.unlocked} role="img" />
                  </li>
                ))}
              </ul>
              {deep.notNeeded.length > 0 && <p className={styles.skipped}>{m.skipped(deep.notNeeded.length)}</p>}
            </>
          ) : (
            <ul className={styles.deepGrid}>
              {Object.keys(DEEP_ICONS).map((id) => (
                <li key={id} className={styles.deepItem}>
                  <span className={styles.deepIcon} aria-hidden="true">
                    {DEEP_ICONS[id]}
                  </span>
                  <span className={styles.deepName}>{m.deepNames[id]}</span>
                  <Lock size={16} aria-label={m.locked} role="img" />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </ScreenShell>
  );
}
