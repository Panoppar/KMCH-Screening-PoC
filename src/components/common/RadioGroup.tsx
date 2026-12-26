import type { ReactNode } from 'react';
import { defaultOptionIcon } from './optionIcons';

export interface RadioOption<T extends string> {
  value: T;
  label: string;
  /** Picture shown before the label. Omit = automatic for yes/no/unknown/none; null = no picture. */
  icon?: ReactNode;
}

export interface RadioGroupProps<T extends string> {
  name: string;
  options: RadioOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  vertical?: boolean;
  /** Fixed column count from 640px up (e.g. 4 for an 8-option list); otherwise columns follow the width. */
  columns?: 4;
}

export function RadioGroup<T extends string>({ name, options, value, onChange, vertical, columns }: RadioGroupProps<T>) {
  return (
    <div className={`option-group ${vertical ? 'vertical' : ''} ${columns ? `cols-${columns}` : ''}`}>
      {options.map((opt) => {
        const selected = value === opt.value;
        const icon = opt.icon === undefined ? defaultOptionIcon(opt.value) : opt.icon;
        return (
          <label key={opt.value} className={`option-pill ${selected ? 'selected' : ''}`}>
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={selected}
              onChange={() => onChange(opt.value)}
            />
            {icon && (
              <span className="opt-icon" aria-hidden="true">
                {icon}
              </span>
            )}
            {opt.label}
          </label>
        );
      })}
    </div>
  );
}
