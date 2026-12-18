import { useEffect } from 'react';
import { useLanguage } from '../../../i18n/LanguageContext';
import type { StepPartProps } from '../../../utils/stepParts';
import { Ban, Beer, Cigarette, CigaretteOff, Martini, Wine } from 'lucide-react';
import { ChoiceGroup, GlassCounter, NumericChip, StandardDrinkStrip } from '../../kq';
import { useScreening } from '../../../context/ScreeningContext';
import { SMOKING_LABELS, TOBACCO_LABELS } from '../../../data/formOptionLabels';
import { CheckboxGroup } from '../../common/CheckboxGroup';
import { FormField } from '../../common/FormField';
import { RadioGroup } from '../../common/RadioGroup';
import type { SmokingProduct, SmokingStatus, TobaccoType } from '../../../types/screening';

const SMOKING_KEYS: SmokingStatus[] = ['never', 'former', 'current'];
const TOBACCO_KEYS: TobaccoType[] = ['cigarette', 'rolled', 'yatang', 'cigar', 'pipe', 'khilo', 'other'];

const FREQ_OPTIONS_TH = ['ไม่เคยดื่ม', 'เดือนละครั้งหรือน้อยกว่า', '2-4 ครั้ง/เดือน', '2-3 ครั้ง/สัปดาห์', '4 ครั้งขึ้นไป/สัปดาห์'];
const FREQ_OPTIONS_EN = ['Never', 'Monthly or less', '2-4 times/month', '2-3 times/week', '4+ times/week'];
const QTY_OPTIONS_TH = ['1-2 ดื่ม', '3-4 ดื่ม', '5-6 ดื่ม', '7-9 ดื่ม', '10 ดื่มขึ้นไป'];
const QTY_OPTIONS_EN = ['1-2 drinks', '3-4 drinks', '5-6 drinks', '7-9 drinks', '10+ drinks'];
const BINGE_OPTIONS_TH = ['ไม่เคย', 'น้อยกว่าเดือนละครั้ง', 'เดือนละครั้ง', 'สัปดาห์ละครั้ง', 'ทุกวันหรือเกือบทุกวัน'];
const BINGE_OPTIONS_EN = ['Never', 'Less than monthly', 'Monthly', 'Weekly', 'Daily or almost daily'];

/** Number-chip faces for the frequency / quantity answers (value order matches the option arrays above). */
const FREQ_CHIPS = [
  { value: '–', unit: { th: 'ไม่เคยดื่ม', en: 'never' } },
  { value: '≤1', unit: { th: '/เดือน', en: '/month' } },
  { value: '2–4', unit: { th: '/เดือน', en: '/month' } },
  { value: '2–3', unit: { th: '/สัปดาห์', en: '/week' } },
  { value: '4+', unit: { th: '/สัปดาห์', en: '/week' } },
];
const QTY_CHIPS = ['1–2', '3–4', '5–6', '7–9', '10+'];
/** Glasses drawn for each quantity answer (illustration only). */
const QTY_GLASSES = [2, 4, 6, 9, 10];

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
          <h2 className="section-heading mt-3">{isTh ? 'เครื่องดื่มแอลกอฮอล์ (ใน 12 เดือนที่ผ่านมา)' : 'Alcohol use (last 12 months)'}</h2>
          <div className="stack">
            <StandardDrinkStrip
              title={isTh ? '1 ดื่มมาตรฐาน คือเท่าไหร่' : 'What counts as 1 standard drink?'}
              items={[
                { icon: <Beer size={30} />, name: isTh ? 'เบียร์ 1 กระป๋องเล็ก' : 'Small can of beer', volume: isTh ? '330 มล. · ~5%' : '330 ml · ~5%' },
                { icon: <Wine size={30} />, name: isTh ? 'ไวน์ 1 แก้ว' : 'Glass of wine', volume: isTh ? '100 มล. · ~12%' : '100 ml · ~12%' },
                { icon: <Martini size={30} />, name: isTh ? 'สุรา/วิสกี้ 1 เป๊ก' : 'Shot of spirits', volume: isTh ? '30 มล. · ~40%' : '30 ml · ~40%' },
              ]}
            />
          </div>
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
            <>
              <FormField required label={isTh ? '2. วันที่ดื่ม ปกติดื่มกี่ดื่มมาตรฐาน' : '2. On a typical drinking day, how many drinks?'} wide>
                <GlassCounter
                  filled={d.auditC[1] == null ? 0 : QTY_GLASSES[d.auditC[1]] ?? 0}
                  display={d.auditC[1] == null ? '' : QTY_CHIPS[d.auditC[1]] ?? ''}
                  unit={isTh ? 'ดื่ม' : 'drinks'}
                />
                <ChoiceGroup columns={5} className="mt-1">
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
              <FormField required label={isTh ? '3. ดื่มตั้งแต่ 6 ดื่มขึ้นไปในครั้งเดียว บ่อยแค่ไหน' : '3. How often 6+ drinks on one occasion?'} wide>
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
