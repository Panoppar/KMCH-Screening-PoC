import type { ReactNode } from 'react';

export interface AlertProps {
  variant: 'danger' | 'warning' | 'success' | 'info';
  title?: string;
  children: ReactNode;
}

export function Alert({ variant, title, children }: AlertProps) {
  return (
    <div className={`alert alert-${variant}`} role={variant === 'danger' ? 'alert' : undefined}>
      {title && <span className="alert-title">{title}</span>}
      {children}
    </div>
  );
}
