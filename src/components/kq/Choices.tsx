import type { ReactNode } from 'react';
import clsx from 'clsx';
import { Check } from 'lucide-react';
import styles from './Choices.module.css';

export interface ChoiceGroupProps {
  /** `single` renders role="radiogroup"; `multi` renders role="group". */
  mode?: 'single' | 'multi';
  /** Grid columns on a 390px phone; wraps automatically at larger font sizes. */
  columns?: 1 | 2 | 3 | 4 | 5;
  /** id of the element that names this group (question text). */
  labelledBy?: string;
  className?: string;
  children: ReactNode;
}

export function ChoiceGroup({ mode = 'single', columns = 2, labelledBy, className, children }: ChoiceGroupProps) {
  return (
    <div
      role={mode === 'single' ? 'radiogroup' : 'group'}
      aria-labelledby={labelledBy}
      className={clsx(styles.grid, styles[`cols${columns}`], className)}
    >
      {children}
    </div>
  );
}

interface BaseChoiceProps {
  selected: boolean;
  onSelect: () => void;
  /** Must match the parent ChoiceGroup mode so assistive tech gets the right role. */
  mode?: 'single' | 'multi';
  disabled?: boolean;
  className?: string;
}

function toggleAria(mode: 'single' | 'multi', selected: boolean) {
  return mode === 'single' ? { role: 'radio' as const, 'aria-checked': selected } : { 'aria-pressed': selected };
}

export interface ChoiceTileProps extends BaseChoiceProps {
  icon?: ReactNode;
  label: ReactNode;
  /** Small second line, e.g. an example. */
  sublabel?: ReactNode;
  /** "ไม่มี" style option: selected state uses the blue tone. */
  tone?: 'default' | 'none';
}

/** Large icon + word choice. */
export function ChoiceTile({
  icon,
  label,
  sublabel,
  selected,
  onSelect,
  mode = 'single',
  tone = 'default',
  disabled,
  className,
}: ChoiceTileProps) {
  return (
    <button
      type="button"
      {...toggleAria(mode, selected)}
      disabled={disabled}
      onClick={onSelect}
      className={clsx(styles.tile, selected && styles.selected, tone === 'none' && styles.none, className)}
    >
      {selected && (
        <span className={styles.badge} aria-hidden="true">
          <Check size={14} strokeWidth={3} />
        </span>
      )}
      {icon && (
        <span className={styles.tileIcon} aria-hidden="true">
          {icon}
        </span>
      )}
      <span className={styles.tileLabel}>{label}</span>
      {sublabel && <span className={styles.sub}>{sublabel}</span>}
    </button>
  );
}

export interface OptionChipProps extends BaseChoiceProps {
  label: ReactNode;
}

/** Words-only choice. */
export function OptionChip({ label, selected, onSelect, mode = 'single', disabled, className }: OptionChipProps) {
  return (
    <button
      type="button"
      {...toggleAria(mode, selected)}
      disabled={disabled}
      onClick={onSelect}
      className={clsx(styles.chip, selected && styles.selected, className)}
    >
      {label}
    </button>
  );
}

export interface NumericChipProps extends BaseChoiceProps {
  /** Big figure or range, e.g. "2–4". */
  value: ReactNode;
  /** Small unit under the figure, e.g. "/เดือน". */
  unit?: ReactNode;
  /** Plain-text name for screen readers when `value` alone is ambiguous. */
  ariaLabel?: string;
}

/** Number + unit choice (frequency, education band). */
export function NumericChip({
  value,
  unit,
  ariaLabel,
  selected,
  onSelect,
  mode = 'single',
  disabled,
  className,
}: NumericChipProps) {
  return (
    <button
      type="button"
      {...toggleAria(mode, selected)}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onSelect}
      className={clsx(styles.numChip, selected && styles.selected, className)}
    >
      <span className={styles.numValue}>{value}</span>
      {unit && <span className={styles.numUnit}>{unit}</span>}
    </button>
  );
}
