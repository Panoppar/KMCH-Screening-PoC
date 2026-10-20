import type { ReactNode } from 'react';

export interface FormFieldProps {
  label: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}

export function FormField({ label, hint, required, children }: FormFieldProps) {
  return (
    <div className="field-group">
      <label className="field-label">
        {label}
        {required && <span style={{ color: 'var(--primary-orange)' }}> *</span>}
      </label>
      {children}
      {hint && <div className="field-hint">{hint}</div>}
    </div>
  );
}
