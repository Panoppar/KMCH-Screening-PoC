import { useLanguage } from '../../../i18n/LanguageContext';
import { InfoRow } from '../../kq';
import type { StepPartProps } from '../../../utils/stepParts';
import { useScreening } from '../../../context/ScreeningContext';
import { FormField } from '../../common/FormField';
import { FormNumber } from '../../common/FormNumber';
import { RadioGroup } from '../../common/RadioGroup';

/** startAt values only decide where the +/- buttons begin when empty; they are not reference ranges. */
export function AnthroStep({ part = 0 }: StepPartProps) {
  const { language, t } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';

  return (
    <div>
      {part === 0 && (
        <>
          <FormNumber
            label={isTh ? 'น้ำหนัก' : 'Weight'}
            unit={isTh ? 'กก.' : 'kg'}
            value={d.weightKg}
            onChange={(v) => updateField('weightKg', v)}
            step={0.5}
            decimals={1}
            startAt={60}
            ruler
          />
          <FormNumber
            label={isTh ? 'ส่วนสูง' : 'Height'}
            unit={isTh ? 'ซม.' : 'cm'}
            accent="blue"
            value={d.heightCm}
            onChange={(v) => updateField('heightCm', v)}
            startAt={165}
            ruler
          />
          <FormNumber
            label={isTh ? 'รอบเอว ถ้าทราบ' : 'Waist, if known'}
            unit={isTh ? 'ซม.' : 'cm'}
            value={d.waistCm}
            onChange={(v) => updateField('waistCm', v)}
            startAt={80}
            hint={
              isTh
                ? 'ไม่บังคับ · เป็นข้อมูลประกอบ เจ้าหน้าที่จะวัดรอบเอวจริงเมื่อมาโรงพยาบาลหรือจุดออกหน่วย'
                : 'Optional · context only; staff measure your waist at the hospital or outreach site'
            }
          />
        </>
      )}

      {part === 1 && (
        <div className="card" style={{ background: 'var(--kq-blue-50)' }}>
          <h2 className="section-heading">{isTh ? 'ค่าน้ำตาลที่เคยตรวจ (ถ้าทราบ)' : 'Previous blood sugar readings (if known)'}</h2>
          <InfoRow title={isTh ? 'ไม่บังคับ' : 'Optional'} label={isTh ? 'ข้อมูลเพิ่มเติม' : 'More information'}>
            {isTh
              ? 'ใช้เป็นข้อมูลประกอบให้เจ้าหน้าที่เท่านั้น ระบบจะแนะนำให้ตรวจน้ำตาลจริงที่จุดคัดกรอง'
              : 'Shown to staff as context only; the plan will still ask for a real blood-sugar check'}
          </InfoRow>
          <div className="reading-grid">
            <FormNumber
              label={isTh ? 'น้ำตาลหลังอดอาหาร (FBS)' : 'Fasting blood sugar (FBS)'}
              unit="mg/dL"
              value={d.lastFbs}
              onChange={(v) => updateField('lastFbs', v)}
              startAt={100}
            />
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
            <FormNumber
              label={isTh ? 'น้ำตาลสะสม (HbA1c)' : 'HbA1c'}
              unit="%"
              value={d.lastHba1cPercent}
              onChange={(v) => updateField('lastHba1cPercent', v)}
              step={0.1}
              decimals={1}
              startAt={5.5}
            />
          </div>
        </div>
      )}

      {part === 2 && (
        <div className="card" style={{ background: 'var(--kq-blue-50)' }}>
          <h2 className="section-heading">{isTh ? 'ความดันและชีพจรที่เคยตรวจ (ถ้าทราบ)' : 'Previous blood pressure & pulse (if known)'}</h2>
          <InfoRow title={isTh ? 'ไม่บังคับ' : 'Optional'} label={isTh ? 'ข้อมูลเพิ่มเติม' : 'More information'}>
            {isTh
              ? 'ใช้เป็นข้อมูลประกอบให้เจ้าหน้าที่เท่านั้น ระบบจะแนะนำให้วัดความดันจริงที่จุดคัดกรอง'
              : 'Shown to staff as context only; the plan will still ask for a real BP check'}
          </InfoRow>
          <div className="reading-grid">
            <FormNumber
              label={isTh ? 'ความดันตัวบน (SBP)' : 'Systolic BP (SBP)'}
              unit="mmHg"
              value={d.lastSbp}
              onChange={(v) => updateField('lastSbp', v)}
              startAt={120}
            />
            <FormNumber
              label={isTh ? 'ความดันตัวล่าง (DBP)' : 'Diastolic BP (DBP)'}
              unit="mmHg"
              value={d.lastDbp}
              onChange={(v) => updateField('lastDbp', v)}
              startAt={80}
            />
            <FormNumber
              label={isTh ? 'อัตราการเต้นของหัวใจ (ชีพจร)' : 'Heart rate (pulse)'}
              unit={isTh ? 'ครั้ง/นาที' : 'bpm'}
              value={d.lastHr}
              onChange={(v) => updateField('lastHr', v)}
              min={20}
              max={250}
              startAt={75}
            />
          </div>
        </div>
      )}
    </div>
  );
}
