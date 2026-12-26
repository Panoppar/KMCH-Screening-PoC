import type { ReactNode } from 'react';
import {
  Accessibility,
  Activity,
  Baby,
  Brain,
  Cigarette,
  ClipboardList,
  Droplet,
  Factory,
  FileText,
  FlaskConical,
  Gauge,
  Heart,
  HandHeart,
  House,
  Pill,
  Scale,
  Siren,
  Stethoscope,
  Syringe,
  Wine,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import type { Bi, CardKey } from 'kmch-screening-engine/data/planItems';
import type { CostKind, DisplayRow } from 'kmch-screening-engine/utils/carePlanDisplay';
import type { TimeWindowCode } from 'kmch-screening-engine/types/screening';

export type Tone = 'soon' | 'later' | 'routine';

/** Colour only tells *when*: orange = do first, blue = 3-6 months, grey = routine (never risk). */
export function toneOf(window: TimeWindowCode): Tone {
  if (window === 'U1') return 'later';
  if (window === 'U0') return 'routine';
  return 'soon';
}

export function usePick() {
  const { language } = useLanguage();
  return (b: Bi) => (language === 'th' ? b.th : b.en);
}

const CARD_ICONS: Record<CardKey, ReactNode> = {
  checkup: <Stethoscope size={22} />,
  chronic: <Pill size={22} />,
  memory: <Brain size={22} />,
  cert: <FileText size={22} />,
  care: <HandHeart size={22} />,
  pharm: <Pill size={22} />,
  selfcare: <House size={22} />,
  rehab: <Accessibility size={22} />,
  mental: <Heart size={22} />,
  vaccine: <Syringe size={22} />,
  screening: <FlaskConical size={22} />,
  smoking: <Cigarette size={22} />,
  alcohol: <Wine size={22} />,
  occ: <Factory size={22} />,
  child: <Baby size={22} />,
  assess: <ClipboardList size={22} />,
};

export function cardIcon(key: CardKey | undefined): ReactNode {
  return (key && CARD_ICONS[key]) || <ClipboardList size={22} />;
}

/** One icon per health-summary row (utils/patientSummary.ts `SummaryRow.key`), so each
 * area is recognisable at a glance instead of relying on the tone colour alone. */
const SUMMARY_ICONS: Record<string, ReactNode> = {
  overall: <Stethoscope size={18} />,
  glucose: <Droplet size={18} />,
  bp: <Gauge size={18} />,
  hr: <Activity size={18} />,
  complication: <Siren size={18} />,
  adl: <Accessibility size={18} />,
  support: <HandHeart size={18} />,
  medicines: <Pill size={18} />,
  selfcare: <House size={18} />,
  memory: <Brain size={18} />,
  mood: <Heart size={18} />,
  weight: <Scale size={18} />,
  smoking: <Cigarette size={18} />,
  alcohol: <Wine size={18} />,
};

export function summaryIcon(key: string): ReactNode {
  return SUMMARY_ICONS[key] || <ClipboardList size={18} />;
}

/** One cost signal for a card that may hold several rows. */
export function useCardCost(rows: DisplayRow[]): { kind: CostKind; text: string } | null {
  const { language, t } = useLanguage();
  if (rows.length === 0) return null;
  // A single priced row keeps its own short wording (e.g. the amount); anything longer is shortened here.
  if (rows.length === 1) {
    const r = rows[0];
    const own = language === 'th' ? r.cost.th : r.cost.en;
    if (r.costKind === 'price' && own.length <= 20) return { kind: r.costKind, text: own };
  }
  const c = t.results.plan.costAgg;
  const kinds = rows.map((r) => r.costKind);
  if (kinds.every((k) => k === 'free' || k === 'free_program')) return { kind: 'free', text: c.free };
  if (kinds.every((k) => k === 'free' || k === 'free_program' || k === 'scheme')) return { kind: 'scheme', text: c.covered };
  if (kinds.some((k) => k === 'price')) return { kind: 'price', text: c.hasCost };
  return { kind: 'ask', text: c.ask };
}
