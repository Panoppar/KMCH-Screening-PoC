import type { ReactNode } from 'react';
import { defaultOptionIcon } from './optionIcons';

export interface CheckboxOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

export interface CheckboxGroupProps<T extends string> {
  options: CheckboxOption<T>[];
  value: T[];
  onChange: (value: T[]) => void;
  vertical?: boolean;
}

export function CheckboxGroup<T extends string>({ options, value, onChange, vertical }: CheckboxGroupProps<T>) {
  function toggle(optValue: T) {
    if (value.includes(optValue)) {
      onChange(value.filter((v) => v !== optValue));
    } else {
      onChange([...value, optValue]);
    }
  }

  return (
    <div className={`option-group ${vertical ? 'vertical' : ''}`}>
      {options.map((opt) => {
        const selected = value.includes(opt.value);
        const icon = opt.icon ?? defaultOptionIcon(opt.value);
        return (
          <label key={opt.value} className={`option-pill ${selected ? 'selected' : ''} ${opt.value === 'none' ? 'option-none' : ''}`}>
            <input type="checkbox" checked={selected} onChange={() => toggle(opt.value)} />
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
