import { useEffect, useId, useRef, type ReactNode } from 'react';

export interface FormFieldProps {
  label: string;
  hint?: string;
  required?: boolean;
  /** Span the full width of the two/three-column desktop layout. */
  wide?: boolean;
  children: ReactNode;
}

/** Question label + control(s). The label names the control group for assistive tech. */
export function FormField({ label, hint, required, wide, children }: FormFieldProps) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);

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
      <div id={id} className="field-label">
        {label}
        {required && <span style={{ color: 'var(--kq-orange-700)' }}> *</span>}
      </div>
      {children}
      {hint && <div className="field-hint">{hint}</div>}
    </div>
  );
}
