import type { MouseEventHandler, ReactNode } from 'react';

export interface CardProps {
  children: ReactNode;
  onClick?: MouseEventHandler<HTMLDivElement>;
  selected?: boolean;
  className?: string;
}

export function Card({ children, onClick, selected, className = '' }: CardProps) {
  const interactive = typeof onClick === 'function';
  const classes = [
    'card',
    interactive ? 'card-hover' : '',
    selected ? 'card-selected' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <div
      className={classes}
      onClick={onClick}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') onClick?.(e as unknown as never);
            }
          : undefined
      }
    >
      {children}
    </div>
  );
}
