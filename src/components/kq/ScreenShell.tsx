import type { ReactNode } from 'react';
import clsx from 'clsx';
import styles from './ScreenShell.module.css';

export interface ScreenShellProps {
  children: ReactNode;
  /** Sensitive screens: wraps content in calm mode tokens. */
  calm?: boolean;
  className?: string;
}

/**
 * Page frame shared by the gamified screens. Phone: one column with 20px gutters.
 * Desktop (>= 1024px): centred in a 1240px container and vertically centred in the
 * space between the nav bar and footer, so landscape screens can lay content out
 * side by side instead of stacking it into a long scroll.
 */
export function ScreenShell({ children, calm, className }: ScreenShellProps) {
  return (
    <div className={clsx(styles.shell, className)} data-mode={calm ? 'calm' : undefined}>
      {children}
    </div>
  );
}
