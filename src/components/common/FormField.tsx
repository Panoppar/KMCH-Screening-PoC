import { useId, type ReactNode } from 'react';

export interface FormFieldProps {
  label: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}

/** Question label + control(s). The label names the control group for assistive tech. */
export function FormField({ label, hint, required, children }: FormFieldProps) {
  const id = useId();
  return (
    <div className="field-group" role="group" aria-labelledby={id}>
      <div id={id} className="field-label">
        {label}
        {required && <span style={{ color: 'var(--kq-orange-700)' }}> *</span>}
      </div>
      {children}
      {hint && <div className="field-hint">{hint}</div>}
    </div>
  );
}
