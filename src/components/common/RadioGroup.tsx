export interface RadioOption<T extends string> {
  value: T;
  label: string;
}

export interface RadioGroupProps<T extends string> {
  name: string;
  options: RadioOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  vertical?: boolean;
}

export function RadioGroup<T extends string>({ name, options, value, onChange, vertical }: RadioGroupProps<T>) {
  return (
    <div className={`option-group ${vertical ? 'vertical' : ''}`}>
      {options.map((opt) => {
        const selected = value === opt.value;
        return (
          <label key={opt.value} className={`option-pill ${selected ? 'selected' : ''}`}>
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={selected}
              onChange={() => onChange(opt.value)}
            />
            {opt.label}
          </label>
        );
      })}
    </div>
  );
}
