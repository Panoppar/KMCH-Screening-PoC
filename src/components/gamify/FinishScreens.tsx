import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { Check, MessageCircle } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { MascotBubble, ScreenShell, SecondaryButton } from '../kq';
import styles from './FinishScreens.module.css';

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
