import type { ReactNode } from 'react';
import clsx from 'clsx';
import { ArrowLeft, ArrowUpRight, Clock, Lightbulb, MapPin, Wallet } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { TIME_WINDOW_LABELS } from 'kmch-screening-engine/data/serviceCatalog';
import type { Bi } from 'kmch-screening-engine/data/planItems';
import type { DisplayRow } from 'kmch-screening-engine/utils/carePlanDisplay';
import type { TimeWindowCode } from 'kmch-screening-engine/types/screening';
import { CostBadge, StatusBadge } from './PlanParts';
import { usePick, type Tone } from './planHelpers';
import { LineContact } from './LineContact';
import styles from './Plan.module.css';

/** What the detail view needs; built from a plan card or an older-person card. */
export interface DetailModel {
  id: string;
  icon: ReactNode;
  tone: Tone;
  title: Bi;
  reasons: Bi[];
  rows: DisplayRow[];
  notes: Bi[];
  window?: TimeWindowCode;
}

function DetailRow({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className={styles.detailRow}>
      <span className={styles.detailRowIcon} aria-hidden="true">
        {icon}
      </span>
      <div>
        <div className={styles.detailLabel}>{label}</div>
        <div className={styles.detailValue}>{children}</div>
      </div>
    </div>
  );
}

/** R3: one item - what, why, where, when, cost (Display Spec D1), nothing about scores or levels. */
export function PlanDetail({ model, onBack }: { model: DetailModel; onBack: () => void }) {
  const { language, t } = useLanguage();
  const pick = usePick();
  const p = t.results.plan;

  return (
    <div className={styles.detail}>
      <button type="button" className={styles.backBtn} onClick={onBack}>
        <ArrowLeft size={18} aria-hidden="true" />
        {p.back}
      </button>

      <header className={clsx(styles.detailHead, styles[`tone_${model.tone}`])}>
        <span className={styles.cardIcon} aria-hidden="true">
          {model.icon}
        </span>
        <h2 className={styles.detailTitle}>{pick(model.title)}</h2>
      </header>

      <div className={styles.detailBody}>
        {model.reasons.length > 0 && (
          <DetailRow icon={<Lightbulb size={20} />} label={p.why}>
            {model.reasons.map((r) => pick(r)).join(' · ')}
          </DetailRow>
        )}
        {model.window && (
          <DetailRow icon={<Clock size={20} />} label={p.when}>
            {TIME_WINDOW_LABELS[model.window][language]}
          </DetailRow>
        )}

        {model.rows.length > 1 && <h3 className={styles.subHead}>{p.sameDay}</h3>}
        <ul className={styles.subItems}>
          {model.rows.map((row) => {
            const cost = language === 'th' ? row.cost.th : row.cost.en;
            return (
              <li key={row.key} className={styles.subItem}>
                <div className={styles.subTop}>
                  <strong>{pick(row.name)}</strong>
                  <StatusBadge availability={row.availability} />
                </div>
                <div className={styles.subLine}>
                  <MapPin size={15} aria-hidden="true" />
                  <span className={styles.srOnly}>{p.where}: </span>
                  {pick(row.where)}
                </div>
                {cost && (
                  <div className={styles.subLine}>
                    <Wallet size={15} aria-hidden="true" />
                    <span className={styles.srOnly}>{p.cost}: </span>
                    <CostBadge kind={row.costKind} text={cost} />
                  </div>
                )}
                {row.tip && (
                  <p className={styles.tipBox}>
                    <Lightbulb size={16} aria-hidden="true" />
                    <span>
                      <strong>{p.tip}</strong> {pick(row.tip)}
                    </span>
                  </p>
                )}
                {row.secondTier && (
                  <p className={styles.secondBox}>
                    <ArrowUpRight size={16} aria-hidden="true" />
                    <span>
                      {p.ifAbnormal} {pick(row.secondTier)}
                    </span>
                  </p>
                )}
              </li>
            );
          })}
        </ul>

        {model.notes.map((n, i) => (
          <p key={i} className={styles.note}>
            {pick(n)}
          </p>
        ))}
      </div>

      <LineContact />
    </div>
  );
}
