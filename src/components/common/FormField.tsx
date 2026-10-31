import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { InfoTip } from '../kq/InfoTip';
import { iconForLabel } from './fieldIcons';

export interface FormFieldProps {
  label: string;
  /** Secondary explanation; shown behind an "i" button, not as running text. */
  hint?: string;
  required?: boolean;
  /** Span the full width of the two/three-column desktop layout. */
  wide?: boolean;
  /** Picture for the question card. Omit = chosen from the wording; null = none. */
  icon?: ReactNode | null;
  children: ReactNode;
}

/** One question as a small card: icon + question text (+ "i" for extra info), then the answer controls. */
export function FormField({ label, hint, required, wide, icon, children }: FormFieldProps) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const { language } = useLanguage();
  const picture = icon === undefined ? iconForLabel(label) : icon;

  // Text boxes, numbers and dropdowns inside the field are named by the question text.
  // (Radio/checkbox groups already name themselves through the surrounding role=group.)
  useEffect(() => {
    ref.current
      ?.querySelectorAll<HTMLInputElement>('input:not([type=radio]):not([type=checkbox]), select, textarea')
      .forEach((el) => {
        if (!el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby') && !el.labels?.length) {
          el.setAttribute('aria-labelledby', id);
        }
      });
  });

  return (
    <div ref={ref} className={wide ? 'field-group wide' : 'field-group'} role="group" aria-labelledby={id}>
      <div className="field-head">
        {picture && (
          <span className="field-icon" aria-hidden="true">
            {picture}
          </span>
        )}
        <div id={id} className="field-label">
          {label}
          {required && <span style={{ color: 'var(--kq-orange-700)' }}> *</span>}
        </div>
        {hint && <InfoTip label={language === 'th' ? 'ข้อมูลเพิ่มเติม' : 'More information'}>{hint}</InfoTip>}
      </div>
      {children}
    </div>
  );
}
