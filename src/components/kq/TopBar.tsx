import type { ReactNode } from 'react';
import clsx from 'clsx';
import { ArrowLeft, Clock, Moon } from 'lucide-react';
import styles from './TopBar.module.css';

export interface StageChipProps {
  /** Icon for the stage (Lucide, 16-18px). */
  icon: ReactNode;
  /** e.g. "ด่าน 2/3 · ประวัติสุขภาพ". */
  children: ReactNode;
  /** Main stages use an orange icon circle; deep-dive / follow-up use a blue chip. */
  kind?: 'main' | 'deep';
}

export function StageChip({ icon, children, kind = 'main' }: StageChipProps) {
  return (
    <div className={clsx(styles.stage, kind === 'deep' && styles.deep)}>
      <span className={styles.stageIcon} aria-hidden="true">
        {icon}
      </span>
      <span className={styles.stageText}>{children}</span>
    </div>
  );
}

export interface TimePillProps {
  /** e.g. "~2 นาที", or the calm-mode label. */
  children: ReactNode;
  calm?: boolean;
}

export function TimePill({ children, calm }: TimePillProps) {
  const Icon = calm ? Moon : Clock;
  return (
    <div className={styles.time}>
      <Icon size={14} aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}

export interface TopBarProps {
  onBack?: () => void;
  backLabel: string;
  stage: ReactNode;
  time?: ReactNode;
  /** No back circle (the screen has its own back button, e.g. beside Next at the bottom). */
  hideBack?: boolean;
}

/** Back circle + StageChip (grows) + TimePill. Pass <StageChip/> and <TimePill/>. */
export function TopBar({ onBack, backLabel, stage, time, hideBack }: TopBarProps) {
  return (
    <header className={styles.bar}>
      {!hideBack && (
        <button type="button" className={styles.back} onClick={onBack} aria-label={backLabel} disabled={!onBack}>
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
      )}
      <div className={styles.grow}>{stage}</div>
      {time}
    </header>
  );
}
