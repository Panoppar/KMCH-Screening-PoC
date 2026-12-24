import { useLanguage } from '../../../i18n/LanguageContext';
import { InfoRow } from '../../kq';
import type { StepPartProps } from 'kmch-screening-engine/utils/stepParts';
import { useScreening } from '../../../context/ScreeningContext';
import { FormNumber } from '../../common/FormNumber';

/**
 * Weight/height and previous blood pressure. Blood sugar is no longer asked here:
 * not everyone has had a sugar test, and it is measured at the screening point
 * (sheet ค) or read from MedHIS when needed.
 *
 * startAt values only decide where the +/- buttons begin when empty; they are not reference ranges. */
export function AnthroStep({ part = 0 }: StepPartProps) {
  const { language } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';

  return (
    <div>
      {part === 0 && (
        <>
          <FormNumber required
            label={isTh ? 'น้ำหนัก' : 'Weight'}
            unit={isTh ? 'กก.' : 'kg'}
            value={d.weightKg}
            onChange={(v) => updateField('weightKg', v)}
            step={0.5}
            decimals={1}
            startAt={60}
            ruler
          />
          <FormNumber required
            label={isTh ? 'ส่วนสูง' : 'Height'}
            unit={isTh ? 'ซม.' : 'cm'}
            accent="blue"
            value={d.heightCm}
            onChange={(v) => updateField('heightCm', v)}
            startAt={165}
            ruler
          />
          {/* Asked in inches (how people know their waist); stored in cm for the rules. */}
          <FormNumber
            label={isTh ? 'รอบเอว ถ้าทราบ' : 'Waist, if known'}
            unit={isTh ? 'นิ้ว' : 'in'}
            value={d.waistCm == null ? null : Math.round((d.waistCm / 2.54) * 10) / 10}
            onChange={(v) => updateField('waistCm', v == null ? null : Math.round(v * 2.54 * 10) / 10)}
            min={15}
            max={80}
            step={0.5}
            decimals={1}
            startAt={32}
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
