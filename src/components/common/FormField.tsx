import { useId, type ReactNode } from 'react';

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
  return (
    <div className={wide ? 'field-group wide' : 'field-group'} role="group" aria-labelledby={id}>
      <div id={id} className="field-label">
        {label}
        {required && <span style={{ color: 'var(--kq-orange-700)' }}> *</span>}
      </div>
      {children}
      {hint && <div className="field-hint">{hint}</div>}
    </div>
  );
}
