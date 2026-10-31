import type { StepId } from '../types/screening';

/**
 * Long steps are shown as several short pages ("parts"). A part is pure layout:
 * every part edits the same step data, and the step still counts as one entry in
 * `requiredSteps`. Each step component renders only the fields of its `part`.
 */
export const STEP_PARTS: Partial<Record<StepId, number>> = {
  demographics: 3,
  history: 3,
  anthro: 2,
  lifestyle: 2,
  'triage-gates': 2,
  phq9: 3,
  'audit-full': 3,
  'barthel-adl': 3,
  'ad8-self': 3,
  'occ-risk': 3,
};

export interface StepPartProps {
  /** Zero-based part to render. */
  part?: number;
}

export function partCount(stepId: StepId | undefined): number {
  return (stepId && STEP_PARTS[stepId]) || 1;
}
