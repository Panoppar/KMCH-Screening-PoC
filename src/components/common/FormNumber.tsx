import { useLanguage } from '../../i18n/LanguageContext';
import { NumberField, type NumberFieldProps } from '../kq/NumberField';

export interface FormNumberProps
  extends Omit<NumberFieldProps, 'incrementLabel' | 'decrementLabel' | 'label' | 'warning'> {
  label: string;
  hint?: string;
  required?: boolean;
}

/** Form-step wrapper: typeable number with +/- buttons, labels localised, optional hint. */
export function FormNumber({ label, hint, required, ...rest }: FormNumberProps) {
  const { language } = useLanguage();
  const isTh = language === 'th';
  const text = required ? `${label} *` : label;
  return (
    <div className="field-group">
      <NumberField
        label={text}
        incrementLabel={isTh ? `เพิ่ม ${label}` : `Increase ${label}`}
        decrementLabel={isTh ? `ลด ${label}` : `Decrease ${label}`}
        {...rest}
      />
      {hint && <div className="field-hint">{hint}</div>}
    </div>
  );
}
