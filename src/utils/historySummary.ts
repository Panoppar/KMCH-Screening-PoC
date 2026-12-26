import { filterCarePlanForPathway } from 'kmch-screening-engine/utils/carePlanEngine';
import { buildCarePlanDisplay, type DisplayCard, type PackageDisplay } from 'kmch-screening-engine/utils/carePlanDisplay';
import { TIME_WINDOW_ORDER } from 'kmch-screening-engine/types/screening';
import type { ScreeningRecord } from '../api/types';

export interface HistorySummary {
  /** Services the person should get, most urgent first. */
  services: DisplayCard[];
  packages: PackageDisplay[];
  /** Soonest time window across the services (null = nothing to do). */
  soonest: DisplayCard['window'] | null;
}

/** Same plan the result page shows for that screening, reduced to what a history card needs. */
export function summariseRecord(r: ScreeningRecord): HistorySummary {
  const plan = filterCarePlanForPathway(r.carePlan, r.pathway, r.targetedModule);
  const display = buildCarePlanDisplay(plan, r.answers, { showPackage: r.pathway === 'whole' });
  const services = display.groups
    .flatMap((g) => g.cards)
    .sort((a, b) => TIME_WINDOW_ORDER.indexOf(a.window) - TIME_WINDOW_ORDER.indexOf(b.window));
  return { services, packages: display.packages, soonest: services[0]?.window ?? null };
}
