import { useEffect } from 'react';
import { useLanguage } from '../../../i18n/LanguageContext';
import type { StepPartProps } from '../../../utils/stepParts';
import { useScreening } from '../../../context/ScreeningContext';
import { SMOKING_LABELS } from '../../../data/formOptionLabels';
import { FormField } from '../../common/FormField';
import { RadioGroup } from '../../common/RadioGroup';
import { Alert } from '../../common/Alert';
import type { SmokingStatus } from '../../../types/screening';

const SMOKING_KEYS: SmokingStatus[] = ['never', 'former', 'current'];

const FREQ_OPTIONS_TH = ['ไม่เคยดื่ม', 'เดือนละครั้งหรือน้อยกว่า', '2-4 ครั้ง/เดือน', '2-3 ครั้ง/สัปดาห์', '4 ครั้งขึ้นไป/สัปดาห์'];
const FREQ_OPTIONS_EN = ['Never', 'Monthly or less', '2-4 times/month', '2-3 times/week', '4+ times/week'];
const QTY_OPTIONS_TH = ['1-2 ดื่ม', '3-4 ดื่ม', '5-6 ดื่ม', '7-9 ดื่ม', '10 ดื่มขึ้นไป'];
const QTY_OPTIONS_EN = ['1-2 drinks', '3-4 drinks', '5-6 drinks', '7-9 drinks', '10+ drinks'];
const BINGE_OPTIONS_TH = ['ไม่เคย', 'น้อยกว่าเดือนละครั้ง', 'เดือนละครั้ง', 'สัปดาห์ละครั้ง', 'ทุกวันหรือเกือบทุกวัน'];
const BINGE_OPTIONS_EN = ['Never', 'Less than monthly', 'Monthly', 'Weekly', 'Daily or almost daily'];

function scaleOptions(labels: string[]) {
  return labels.map((label, i) => ({ value: String(i), label }));
}

export function LifestyleStep({ part = 0 }: StepPartProps) {
  const { language } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';

  // AUDIT-C item 1 = "never drink" -> items 2-3 are skipped and scored 0.
  useEffect(() => {
    if (d.auditC[0] === 0 && (d.auditC[1] !== 0 || d.auditC[2] !== 0)) {
      updateField('auditC', [0, 0, 0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d.auditC[0]]);

  function setAuditC(index: 0 | 1 | 2, value: number) {
    const next = [...d.auditC] as typeof d.auditC;
    next[index] = value;
    updateField('auditC', next);
  }

  return (
    <div>
      {part === 0 && (
        <>
          <FormField label={isTh ? 'บุหรี่ (รวมบุหรี่ไฟฟ้า/ยาเส้น)' : 'Smoking (incl. e-cigarettes/hand-rolled)'}>
            <RadioGroup
              name="smoking"
              vertical
              value={d.smoking}
              onChange={(v) => updateField('smoking', v)}
              options={SMOKING_KEYS.map((key) => ({ value: key, label: SMOKING_LABELS[key][language] }))}
            />
          </FormField>

          {d.smoking === 'current' && (
            <FormField label={isTh ? 'ท่านอยากเลิกหรือไม่' : 'Would you like to quit?'}>
              <RadioGroup
                name="quitReady"
                value={d.quitReady}
                onChange={(v) => updateField('quitReady', v)}
                options={[
                  { value: 'yes', label: isTh ? 'อยากเลิก และอยากได้คำแนะนำ' : 'Yes, and I want advice' },
                  { value: 'no', label: isTh ? 'ยังไม่พร้อม' : 'Not ready yet' },
                ]}
              />
            </FormField>
          )}
        </>
      )}

      {part === 1 && (
        <>
          <h4 className="mt-3">{isTh ? 'เครื่องดื่มแอลกอฮอล์ (ใน 12 เดือนที่ผ่านมา)' : 'Alcohol use (last 12 months)'}</h4>
          <Alert variant="info" title={isTh ? '1 ดื่มมาตรฐาน คือเท่าไหร่' : 'What counts as 1 standard drink?'}>
            {isTh
              ? 'เบียร์ 1 กระป๋องเล็ก (330 มล., ดีกรีประมาณ 5%) หรือ ไวน์ 1 แก้ว (100 มล., ดีกรีประมาณ 12%) หรือ สุรา/วิสกี้ 1 เป๊ก (30 มล., ดีกรีประมาณ 40%) ใช้ค่านี้ประมาณคำตอบของท่านในแบบประเมินด้านล่าง'
              : 'One can of beer (330 ml, ~5% ABV), or one glass of wine (100 ml, ~12% ABV), or one shot of spirits/whisky (30 ml, ~40% ABV). Use this as a reference when answering the questions below.'}
          </Alert>
          <FormField label={isTh ? '1. ดื่มบ่อยแค่ไหน' : '1. How often do you drink?'}>
            <RadioGroup
              name="auditC0"
              value={d.auditC[0] == null ? null : String(d.auditC[0])}
              onChange={(v) => setAuditC(0, Number(v))}
              options={scaleOptions(isTh ? FREQ_OPTIONS_TH : FREQ_OPTIONS_EN)}
            />
          </FormField>

          {d.auditC[0] !== 0 && (
            <>
              <FormField label={isTh ? '2. วันที่ดื่ม ปกติดื่มกี่ดื่มมาตรฐาน' : '2. On a typical drinking day, how many drinks?'}>
                <RadioGroup
                  name="auditC1"
                  value={d.auditC[1] == null ? null : String(d.auditC[1])}
                  onChange={(v) => setAuditC(1, Number(v))}
                  options={scaleOptions(isTh ? QTY_OPTIONS_TH : QTY_OPTIONS_EN)}
                />
              </FormField>
              <FormField label={isTh ? '3. ดื่มตั้งแต่ 6 ดื่มขึ้นไปในครั้งเดียว บ่อยแค่ไหน' : '3. How often 6+ drinks on one occasion?'}>
                <RadioGroup
                  name="auditC2"
                  value={d.auditC[2] == null ? null : String(d.auditC[2])}
                  onChange={(v) => setAuditC(2, Number(v))}
                  options={scaleOptions(isTh ? BINGE_OPTIONS_TH : BINGE_OPTIONS_EN)}
                />
              </FormField>
            </>
          )}
        </>
      )}
    </div>
  );
}
