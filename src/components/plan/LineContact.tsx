import { MessageCircle } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { LINE_OA_URL } from '../../utils/lineUser';
import styles from './Plan.module.css';

/**
 * "Interested? Ask us in LINE" box with a button back to the hospital's LINE
 * chat. Services in the plan cannot be booked here yet, so this is the way to
 * ask about them.
 */
export function LineContact() {
  const { language } = useLanguage();
  const isTh = language === 'th';
  return (
    <div className={styles.lineBox}>
      <p className={styles.lineText}>
        {isTh
          ? 'หากสนใจบริการ ติดต่อสอบถามรายละเอียดผ่าน LINE ของโรงพยาบาลได้'
          : 'Interested in a service? Ask the hospital for details in LINE.'}
      </p>
      <a className={styles.lineBtn} href={LINE_OA_URL}>
        <MessageCircle size={18} aria-hidden="true" />
        {isTh ? 'สอบถามผ่าน LINE' : 'Ask in LINE'}
      </a>
    </div>
  );
}
