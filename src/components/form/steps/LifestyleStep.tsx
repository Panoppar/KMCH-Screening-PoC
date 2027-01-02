import { useEffect } from 'react';
import { useLanguage } from '../../../i18n/LanguageContext';
import type { StepPartProps } from 'kmch-screening-engine/utils/stepParts';
import { Ban, Cigarette, CigaretteOff } from 'lucide-react';
import { ChoiceGroup, NumericChip } from '../../kq';
import { useScreening } from '../../../context/ScreeningContext';
import { SMOKING_LABELS, TOBACCO_LABELS } from 'kmch-screening-engine/data/formOptionLabels';
import { CheckboxGroup } from '../../common/CheckboxGroup';
import { FormField } from '../../common/FormField';
import { RadioGroup } from '../../common/RadioGroup';
import type { SmokingProduct, SmokingStatus, TobaccoType } from 'kmch-screening-engine/types/screening';

const SMOKING_KEYS: SmokingStatus[] = ['never', 'former', 'current'];
const TOBACCO_KEYS: TobaccoType[] = ['cigarette', 'rolled', 'yatang', 'cigar', 'pipe', 'khilo', 'other'];

const FREQ_OPTIONS_TH = ['ไม่เคยดื่ม', 'เดือนละครั้งหรือน้อยกว่า', '2-4 ครั้ง/เดือน', '2-3 ครั้ง/สัปดาห์', '4 ครั้งขึ้นไป/สัปดาห์'];
const FREQ_OPTIONS_EN = ['Never', 'Monthly or less', '2-4 times/month', '2-3 times/week', '4+ times/week'];
const QTY_OPTIONS_TH = ['1-2 ดื่ม', '3-4 ดื่ม', '5-6 ดื่ม', '7-9 ดื่ม', '10 ดื่มขึ้นไป'];
const QTY_OPTIONS_EN = ['1-2 drinks', '3-4 drinks', '5-6 drinks', '7-9 drinks', '10+ drinks'];

/** Number-chip faces for the frequency / quantity answers (value order matches the option arrays above). */
const FREQ_CHIPS = [
  { value: '–', unit: { th: 'ไม่เคยดื่ม', en: 'never' } },
  { value: '1', unit: { th: 'หรือน้อยกว่า/เดือน', en: 'or less/month' } },
  { value: '2–4', unit: { th: '/เดือน', en: '/month' } },
  { value: '2–3', unit: { th: '/สัปดาห์', en: '/week' } },
  { value: '4+', unit: { th: '/สัปดาห์', en: '/week' } },
];
const QTY_CHIPS = ['1–2', '3–4', '5–6', '7–9', '10+'];

export function LifestyleStep({ part = 0 }: StepPartProps) {
  const { language } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';

  // Only AUDIT-C items 1-2 are asked (item 3, six or more drinks, was dropped to keep it short).
  // Item 1 = "never drink" -> item 2 is skipped and scored 0.
  useEffect(() => {
    if (d.auditC[0] === 0 && d.auditC[1] !== 0) {
      updateField('auditC', [0, 0, null]);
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
          <FormField required label={isTh ? 'ท่านสูบบุหรี่หรือไม่ (รวมบุหรี่ไฟฟ้า)' : 'Do you smoke? (incl. e-cigarettes)'}>
            <RadioGroup
              name="smoking"
              vertical
              value={d.smoking}
              onChange={(v) => {
                updateField('smoking', v);
                if (v === 'never') {
                  updateField('smokingProducts', []);
                  updateField('tobaccoTypes', []);
                }
              }}
              options={SMOKING_KEYS.map((key) => ({
                value: key,
                label: SMOKING_LABELS[key][language],
                icon: key === 'current' ? <Cigarette size={18} /> : key === 'former' ? <CigaretteOff size={18} /> : <Ban size={18} />,
              }))}
            />
          </FormField>

          {(d.smoking === 'current' || d.smoking === 'former') && (
            <FormField required label={isTh ? 'ชนิดของบุหรี่ที่สูบ (เลือกได้หลายข้อ)' : 'What do/did you smoke? (select all)'}>
              <CheckboxGroup
                vertical
                value={d.smokingProducts}
                onChange={(v: SmokingProduct[]) => {
                  updateField('smokingProducts', v);
                  if (!v.includes('tobacco')) updateField('tobaccoTypes', []);
                }}
                options={[
                  { value: 'ecig' as SmokingProduct, label: isTh ? 'บุหรี่ไฟฟ้า' : 'E-cigarette / vape' },
                  { value: 'tobacco' as SmokingProduct, label: isTh ? 'บุหรี่ใบยา (ยาสูบจากใบยาสูบ)' : 'Leaf tobacco' },
                ]}
              />
            </FormField>
          )}

          {d.smokingProducts.includes('tobacco') && (
            <FormField required label={isTh ? 'บุหรี่ใบยาเป็นชนิดใด (เลือกได้หลายข้อ)' : 'Which kind of tobacco? (select all)'}>
              <CheckboxGroup
                value={d.tobaccoTypes}
                onChange={(v: TobaccoType[]) => updateField('tobaccoTypes', v)}
                options={TOBACCO_KEYS.map((key) => ({ value: key, label: TOBACCO_LABELS[key][language] }))}
              />
            </FormField>
          )}

          {d.smoking === 'current' && (
            <FormField required label={isTh ? 'ท่านอยากเลิกหรือไม่' : 'Would you like to quit?'}>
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
          <h2 className="section-heading mt-3">{isTh ? 'เครื่องดื่มแอลกอฮอล์ (ใน 12 เดือนที่ผ่านมา)' : 'Alcohol (last 12 months)'}</h2>
          <FormField required label={isTh ? '1. ดื่มบ่อยแค่ไหน' : '1. How often do you drink?'} wide>
            <ChoiceGroup columns={5}>
              {FREQ_CHIPS.map((c, idx) => (
                <NumericChip
                  key={idx}
                  value={c.value}
                  unit={isTh ? c.unit.th : c.unit.en}
                  ariaLabel={(isTh ? FREQ_OPTIONS_TH : FREQ_OPTIONS_EN)[idx]}
                  selected={d.auditC[0] === idx}
                  onSelect={() => setAuditC(0, idx)}
                />
              ))}
            </ChoiceGroup>
          </FormField>

          {d.auditC[0] !== 0 && (
            <FormField
              required
              wide
              label={isTh ? '2. ดื่ม 1 ครั้ง ดื่มประมาณเท่าไร' : '2. How much do you drink each time?'}
              hint={
                isTh
                  ? '1 ดื่ม ≈ เบียร์กระป๋องเล็ก 1 กระป๋อง หรือไวน์ 1 แก้ว หรือเหล้า 1 เป๊ก'
                  : '1 drink ≈ a small can of beer, a glass of wine or a shot of spirits'
              }
            >
              <ChoiceGroup columns={5}>
                {QTY_CHIPS.map((c, idx) => (
                  <NumericChip
                    key={idx}
                    value={c}
                    unit={isTh ? 'ดื่ม' : 'drinks'}
                    ariaLabel={(isTh ? QTY_OPTIONS_TH : QTY_OPTIONS_EN)[idx]}
                    selected={d.auditC[1] === idx}
                    onSelect={() => setAuditC(1, idx)}
                  />
                ))}
              </ChoiceGroup>
            </FormField>
          )}
        </>
      )}
    </div>
  );
}
