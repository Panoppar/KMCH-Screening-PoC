import { useLanguage } from '../../i18n/LanguageContext';
import { NumberField, type NumberFieldProps } from '../kq/NumberField';
import { InfoTip } from '../kq/InfoTip';
import { iconForLabel } from './fieldIcons';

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
  const picture = iconForLabel(label);
  return (
    <div className="field-group">
      <div className="field-head">
        {picture && (
          <span className="field-icon" aria-hidden="true">
            {picture}
          </span>
        )}
        <span className="field-label">{text}</span>
        {hint && <InfoTip label={isTh ? 'ข้อมูลเพิ่มเติม' : 'More information'}>{hint}</InfoTip>}
      </div>
      <NumberField
        label={text}
        hideLabel
        incrementLabel={isTh ? `เพิ่ม ${label}` : `Increase ${label}`}
        decrementLabel={isTh ? `ลด ${label}` : `Decrease ${label}`}
        {...rest}
      />
    </div>
  );
}
