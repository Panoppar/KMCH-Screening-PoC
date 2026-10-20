import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost';
  size?: 'md' | 'sm';
  block?: boolean;
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  block,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  const variantClass = variant === 'primary' ? 'btn-primary' : variant === 'outline' ? 'btn-outline' : 'btn-ghost';
  const sizeClass = size === 'sm' ? 'btn-sm' : '';
  const blockClass = block ? 'btn-block' : '';
  return (
    <button className={`btn ${variantClass} ${sizeClass} ${blockClass} ${className}`.trim()} {...rest}>
      {children}
    </button>
  );
}
