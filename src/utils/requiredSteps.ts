import { AUDIT_C_GATE } from '../data/careRuleTables';
import { CORE_STEPS, type Pathway, type ScreeningFormData, type StepId, type TargetedModule } from '../types/screening';
import { computeAuditCTotal } from './calculations';

/**
 * Feature 4.1 "Mandatory Trigger Enforcement" + "Targeted Pathway Fulfillment".
 *
 * Every pathway always runs CORE_STEPS first. On top of that:
 *  - a positive answer on the mood gate (2Q) forces the PHQ-9 module, even if
 *    the user only asked for a Targeted "Daily Living" screening;
 *  - an AUDIT-C score over the sex-specific gate forces the full AUDIT module;
 *  - age >= 60 or a positive ADL gate forces the Barthel ADL module;
 *  - an occupational exposure answer (or visiting via an employer contract)
 *    forces the occupational risk module;
 *  - a Targeted pathway additionally *guarantees* its chosen module is present
 *    even when none of the Core Module triggers above would have added it.
 *
 * This function is pure and is re-run by the reducer on every field update,
 * so `requiredSteps` always reflects the latest answers (real-time field
 * changes -> dynamic step array), per the state-machine requirement.
 */
export function computeRequiredSteps(
  data: ScreeningFormData,
  pathway: Pathway | null,
  targetedModule: TargetedModule | null,
): StepId[] {
  const steps: StepId[] = [...CORE_STEPS];

  const moodPositive = data.mood2Q.some((a) => a === 'yes');
  const wantsMental = targetedModule === 'mental' && pathway === 'targeted';
  if (moodPositive || wantsMental) steps.push('phq9');

  const auditCTotal = computeAuditCTotal(data.auditC);
  const auditGate = data.sex === 'male' ? AUDIT_C_GATE.male : AUDIT_C_GATE.female;
  if (auditCTotal >= auditGate) steps.push('audit-full');

  const wantsAdl = targetedModule === 'adl' && pathway === 'targeted';
  const ageTriggersAdl = data.ageYears != null && data.ageYears >= 60;
  if (ageTriggersAdl || data.adlGateAnswer === 'yes' || wantsAdl) steps.push('barthel-adl');

  // Cognitive module path B: own AD8 from 60, or when memory worries were reported.
  const memoryConcern = data.memoryGateAnswer === 'yes' || data.memoryGateAnswer === 'unsure';
  if ((data.ageYears != null && data.ageYears >= 60) || memoryConcern) steps.push('ad8-self');

  const occExposed = data.workGateAnswer === 'exposed' || data.throughContract === 'yes';
  if (occExposed) steps.push('occ-risk');

  steps.push('review');
  return steps;
}
