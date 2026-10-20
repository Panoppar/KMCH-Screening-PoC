import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { FormField } from '../../common/FormField';
import { RadioGroup } from '../../common/RadioGroup';

export function AnthroStep() {
  const { language, t } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';

  return (
    <div>
      <div className="flex-row">
        <FormField label={isTh ? 'น้ำหนัก (กก.)' : 'Weight (kg)'}>
          <input
            type="number"
            className="number-input"
            value={d.weightKg ?? ''}
            onChange={(e) => updateField('weightKg', e.target.value === '' ? null : Number(e.target.value))}
          />
        </FormField>
        <FormField label={isTh ? 'ส่วนสูง (ซม.)' : 'Height (cm)'}>
          <input
            type="number"
            className="number-input"
            value={d.heightCm ?? ''}
            onChange={(e) => updateField('heightCm', e.target.value === '' ? null : Number(e.target.value))}
          />
        </FormField>
        <FormField label={isTh ? 'รอบเอว (ซม., ประมาณ)' : 'Waist (cm, estimated)'} hint={t.common.optional}>
          <input
            type="number"
            className="number-input"
            value={d.waistCm ?? ''}
            onChange={(e) => updateField('waistCm', e.target.value === '' ? null : Number(e.target.value))}
          />
        </FormField>
      </div>

      <div className="card mt-2" style={{ background: 'var(--accent-light-blue)' }}>
        <h4>{isTh ? 'ค่าตรวจล่าสุด (ถ้าทราบ)' : 'Latest readings (if known)'}</h4>
        <p className="text-muted">
          {isTh
            ? 'ไม่บังคับ — ค่าจริงจะถูกวัดซ้ำที่สถานีเจ้าหน้าที่เสมอ'
            : "Optional - the staff station will always re-measure the authoritative value"}
        </p>
        <FormField label={isTh ? 'น้ำตาลหลังอดอาหาร (FBS, mg/dL)' : 'Fasting blood sugar (FBS, mg/dL)'}>
          <input
            type="number"
            className="number-input"
            value={d.lastFbs ?? ''}
            onChange={(e) => updateField('lastFbs', e.target.value === '' ? null : Number(e.target.value))}
          />
        </FormField>
        {d.lastFbs != null && (
          <FormField label={isTh ? 'อดอาหารมาแล้วอย่างน้อย 8 ชั่วโมงหรือไม่' : 'Fasted at least 8 hours?'}>
            <RadioGroup
              name="lastFastingAtLeast8h"
              value={d.lastFastingAtLeast8h}
              onChange={(v) => updateField('lastFastingAtLeast8h', v)}
              options={[
                { value: 'yes', label: t.common.yes },
                { value: 'no', label: t.common.no },
              ]}
            />
          </FormField>
        )}
        <FormField label={isTh ? 'น้ำตาลสะสม (HbA1c, %)' : 'HbA1c (%)'}>
          <input
            type="number"
            step="0.1"
            className="number-input"
            value={d.lastHba1cPercent ?? ''}
            onChange={(e) =>
              updateField('lastHba1cPercent', e.target.value === '' ? null : Number(e.target.value))
            }
          />
        </FormField>
        <div className="flex-row">
          <FormField label={isTh ? 'ความดันตัวบน (SBP)' : 'Systolic BP (SBP)'}>
            <input
              type="number"
              className="number-input"
              value={d.lastSbp ?? ''}
              onChange={(e) => updateField('lastSbp', e.target.value === '' ? null : Number(e.target.value))}
            />
          </FormField>
          <FormField label={isTh ? 'ความดันตัวล่าง (DBP)' : 'Diastolic BP (DBP)'}>
            <input
              type="number"
              className="number-input"
              value={d.lastDbp ?? ''}
              onChange={(e) => updateField('lastDbp', e.target.value === '' ? null : Number(e.target.value))}
            />
          </FormField>
        </div>
      </div>
    </div>
  );
}
