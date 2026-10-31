import type { ReactNode } from 'react';
import styles from './StickyActionBar.module.css';

/** Bottom bar: secondary action(s) first, then the primary button (give it flex: 1 via `block`). */
export function StickyActionBar({ children }: { children: ReactNode }) {
  return <div className={styles.bar}>{children}</div>;
}
