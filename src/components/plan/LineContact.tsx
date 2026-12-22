import { MessageCircle } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { config } from '../../config';
import { getLiff } from '../../line/session';
import styles from './Plan.module.css';

/**
 * "Interested? Ask us in LINE" box with a button back to the hospital's LINE
 * chat (VITE_LINE_OA_URL). Inside LINE without that setting, the button closes
 * the page and returns the person to the chat.
 */
export function LineContact() {
  const { language } = useLanguage();
  const isTh = language === 'th';
  const liff = getLiff();
  const inLine = !!liff && liff.isInClient();
  if (!config.lineOaUrl && !inLine) return null;
  const label = (
    <>
      <MessageCircle size={18} aria-hidden="true" />
      {isTh ? 'สอบถามผ่าน LINE' : 'Ask in LINE'}
    </>
  );
  return (
    <div className={styles.lineBox}>
      <p className={styles.lineText}>
        {isTh
          ? 'หากสนใจบริการ ติดต่อสอบถามรายละเอียดผ่าน LINE ของโรงพยาบาลได้'
          : 'Interested in a service? Ask the hospital for details in LINE.'}
      </p>
      {config.lineOaUrl ? (
        <a className={styles.lineBtn} href={config.lineOaUrl}>
          {label}
        </a>
      ) : (
        <button type="button" className={styles.lineBtn} onClick={() => liff!.closeWindow()}>
          {label}
        </button>
      )}
    </div>
  );
}
