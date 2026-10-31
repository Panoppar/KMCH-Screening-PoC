import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { TIME_WINDOW_LABELS } from '../../data/serviceCatalog';
import { filterCarePlanForPathway } from '../../utils/carePlanEngine';
import { buildCarePlanDisplay } from '../../utils/carePlanDisplay';
import { buildPatientSummary } from '../../utils/patientSummary';
import type {
  CarePlan,
  CharacteristicCode,
  Pathway,
  ScreeningFormData,
  TargetedModule,
} from '../../types/screening';
import { AVAILABILITY_LABEL } from '../../data/planItems';
import { PatientCarePlan } from './PatientCarePlan';
import { RedFlagBanner } from './RedFlagBanner';

const DOMAIN_CHARACTERISTICS: Record<TargetedModule, CharacteristicCode[]> = {
  mental: ['C9'],
  memory: ['C7'],
  lifestyle: [],
  adl: ['C3', 'C4', 'C6', 'C8'],
  occupational: ['C10'],
  vaccines: ['C10'],
  metabolic: ['C1', 'C2'],
};

/** Summary rows that belong to each targeted module. */
const DOMAIN_SUMMARY_KEYS: Record<TargetedModule, string[]> = {
  mental: ['mood'],
  memory: ['memory'],
  lifestyle: ['smoking', 'alcohol'],
  adl: ['adl', 'support', 'selfcare'],
  occupational: [],
  vaccines: [],
  metabolic: ['overall', 'glucose', 'bp', 'complication', 'weight', 'medicines'],
};

export interface FilteredRecommendationsProps {
  plan: CarePlan;
  data: ScreeningFormData;
  pathway: Pathway;
  targetedModule: TargetedModule | null;
}

/**
 * Feature 4.2 "Recommendation Engine": a Whole Health screening shows the
 * complete care plan across every domain; a Targeted screening strictly
 * filters to that module's clinical recommendations, while always keeping
 * red-flag / same-day escalations visible regardless of module.
 *
 * Two views of the same plan (Display Spec §5): the service user reads plain
 * language only; staff get the clinical levels, rule ids and service codes.
 */
export function FilteredRecommendations({ plan, data, pathway, targetedModule }: FilteredRecommendationsProps) {
  const { language, t } = useLanguage();
  const isTh = language === 'th';
  const [view, setView] = useState<'patient' | 'staff'>('patient');
  const filtered = useMemo(
    () => filterCarePlanForPathway(plan, pathway, targetedModule),
    [plan, pathway, targetedModule],
  );
  const display = useMemo(
    () => buildCarePlanDisplay(filtered, data, { showPackage: pathway === 'whole' }),
    [filtered, data, pathway],
  );
  const summary = useMemo(() => {
    const all = buildPatientSummary(plan, data);
    return pathway === 'targeted' && targetedModule
      ? all.filter((row) => DOMAIN_SUMMARY_KEYS[targetedModule].includes(row.key))
      : all;
  }, [plan, data, pathway, targetedModule]);

  const characteristics =
    pathway === 'targeted' && targetedModule
      ? plan.characteristics.filter(
          (c) => DOMAIN_CHARACTERISTICS[targetedModule].includes(c.code) || c.redFlag,
        )
      : plan.characteristics;

  const staffRows = display.groups.flatMap((g) => g.cards.flatMap((c) => c.rows.map((row) => ({ row, card: c }))));

  return (
    <div>
      <div className="results-head">
        <h1>{t.results.title}</h1>
        <span className="badge badge-blue">
          {pathway === 'whole' ? t.results.wholeSubtitle : t.results.targetedSubtitle}
        </span>
        <div className="view-switch" role="tablist">
          <button
            type="button"
            className={view === 'patient' ? 'active' : ''}
            onClick={() => setView('patient')}
          >
            {isTh ? 'สำหรับผู้รับบริการ' : 'For you'}
          </button>
          <button
            type="button"
            className={view === 'staff' ? 'active' : ''}
            onClick={() => setView('staff')}
          >
            {isTh ? 'สำหรับเจ้าหน้าที่' : 'For staff'}
          </button>
        </div>
      </div>
      {view === 'patient' ? (
        <PatientCarePlan plan={filtered} display={display} summary={summary} />
      ) : (
        <div>
          <RedFlagBanner redFlags={plan.redFlags} />

          <div className="card mt-2">
            <p className="mb-0">
              <strong>{t.results.planWindow}:</strong>{' '}
              <span className="badge badge-orange">{TIME_WINDOW_LABELS[filtered.planTimeWindow][language]}</span>
            </p>
          </div>

          <h2 className="mt-3">{t.results.characteristicsTitle}</h2>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>{isTh ? 'ลักษณะ' : 'Characteristic'}</th>
                  <th>{isTh ? 'ระดับ' : 'Level'}</th>
                </tr>
              </thead>
              <tbody>
                {characteristics.map((c) => (
                  <tr key={c.code}>
                    <td>
                      {c.code} {isTh ? c.labelTh : c.labelEn}
                      {c.redFlag && <span className="badge badge-red" style={{ marginLeft: 6 }}>!</span>}
                    </td>
                    <td>{isTh ? c.levelLabelTh : c.levelLabelEn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="mt-3">{isTh ? 'ผลคัดกรองความจำ (C7)' : 'Cognitive screening (C7)'}</h2>
          <div className="table-wrapper">
            <table>
              <tbody>
                <tr><th>{isTh ? 'ระดับ C7' : 'C7 level'}</th><td>{plan.cognitive.level}</td></tr>
                <tr><th>AD8 ({isTh ? 'ตอบเอง, ตัดที่ ≥2' : 'self, cut-off ≥2'})</th><td>{plan.cognitive.ad8Self ?? '—'}</td></tr>
                <tr><th>AD8 ({isTh ? 'ญาติตอบ, ตัดที่ ≥3' : 'informant, cut-off ≥3'})</th><td>{plan.cognitive.ad8Informant ?? '—'}</td></tr>
                <tr>
                  <th>Mini-Cog</th>
                  <td>
                    {plan.cognitive.minicogTotal == null
                      ? '—'
                      : `${plan.cognitive.minicogTotal}/5 (${isTh ? 'ชุดคำ' : 'word list'} ${plan.cognitive.minicogWordlist ?? '—'} · ${isTh ? 'จำคำ' : 'recall'} ${plan.cognitive.minicogRecall} · ${isTh ? 'นาฬิกา' : 'clock'} ${plan.cognitive.minicogClock})`}
                  </td>
                </tr>
                <tr>
                  <th>MMSE-Thai</th>
                  <td>
                    {plan.cognitive.mmseTotal == null
                      ? '—'
                      : `${plan.cognitive.mmseTotal}/30 ${plan.cognitive.mmseAbnormal ? (isTh ? '(ต่ำกว่าเกณฑ์ตามการศึกษา)' : '(below education cut-off)') : ''}`}
                  </td>
                </tr>
                <tr>
                  <th>{isTh ? 'ผู้สูงอายุที่ผู้ดูแลประเมินแทน (เส้นทาง A)' : 'Older people assessed by carer (path A)'}</th>
                  <td>
                    {plan.elder.length === 0
                      ? '—'
                      : isTh
                        ? `${plan.elder.length} รอบ — ไม่เก็บคะแนนหรือตัวตนรายบุคคล (เก็บเฉพาะยอดรวม)`
                        : `${plan.elder.length} round(s) – no scores or identity kept (totals only)`}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {plan.selfReported && (
            <>
              <h2 className="mt-3">{isTh ? 'ค่าที่ผู้รับบริการแจ้งเอง (ไม่ใช้คำนวณ)' : 'Self-reported readings (not scored)'}</h2>
              <p className="text-muted">
                {isTh
                  ? 'ใช้เป็นข้อมูลประกอบเท่านั้น ระบบยังให้วัดความดัน ตรวจน้ำตาล และวัดรอบเอวที่จุดคัดกรอง (IOC §2.1, L3)'
                  : 'Context only; the plan still asks for a station BP, blood sugar and waist measurement (IOC §2.1, L3).'}
              </p>
              <div className="table-wrapper">
                <table>
                  <tbody>
                    <tr><th>{isTh ? 'รอบเอว' : 'Waist'}</th><td>{plan.selfReported.waistCm ?? '—'}</td></tr>
                    <tr>
                      <th>FBS</th>
                      <td>
                        {plan.selfReported.fbs ?? '—'}
                        {plan.selfReported.fbs != null && plan.selfReported.fasting === 'no' ? (isTh ? ' (ไม่อดอาหาร)' : ' (not fasting)') : ''}
                      </td>
                    </tr>
                    <tr><th>HbA1c</th><td>{plan.selfReported.hba1c ?? '—'}</td></tr>
                    <tr>
                      <th>{isTh ? 'ความดัน' : 'Blood pressure'}</th>
                      <td>{plan.selfReported.sbp != null ? `${plan.selfReported.sbp}/${plan.selfReported.dbp ?? '—'}` : '—'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </>
          )}

          {pathway === 'whole' && plan.flags.length > 0 && (
            <>
              <h2 className="mt-3">{t.results.flagsTitle}</h2>
              <div className="grid">
                {plan.flags.map((f) => (
                  <div className="card" key={f.code}>
                    <strong>{isTh ? f.labelTh : f.labelEn}</strong>
                    <p className="text-muted mb-0">{isTh ? f.valueTh : f.valueEn}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          <h2 className="mt-3">{t.results.itemsTitle}</h2>
          {staffRows.length === 0 ? (
            <p className="text-muted">{t.results.noItems}</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>SV</th>
                    <th>{isTh ? 'รายการ' : 'Item'}</th>
                    <th>{isTh ? 'รหัสบริการ KMCH' : 'KMCH service ids'}</th>
                    <th>{isTh ? 'ค่าใช้จ่าย' : 'Cost'}</th>
                    <th>{isTh ? 'สถานะ' : 'Status'}</th>
                    <th>{isTh ? 'ภายใน' : 'Within'}</th>
                    <th>{t.results.triggeredBy}</th>
                  </tr>
                </thead>
                <tbody>
                  {staffRows.map(({ row, card }) => (
                    <tr key={`${card.id}-${row.key}`}>
                      <td>{row.svCode}</td>
                      <td>{isTh ? row.name.th : row.name.en}</td>
                      <td>{row.kmchRefs.join(', ') || '—'}</td>
                      <td>{(isTh ? row.cost.th : row.cost.en) || '—'}</td>
                      <td>{AVAILABILITY_LABEL[row.availability][language]}</td>
                      <td>{TIME_WINDOW_LABELS[card.window][language]}</td>
                      <td>{row.triggeredBy.join(', ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
