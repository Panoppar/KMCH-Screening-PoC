import { AUDIT_C_GATE, ST5_BANDS } from '../data/careRuleTables';
import { CORE_STEPS, type Pathway, type ScreeningFormData, type StepId, type TargetedModule } from '../types/screening';
import { computeAuditCTotal, computeSt5Total } from './calculations';

/**
 * Feature 4.1 "Mandatory Trigger Enforcement" + stand-alone module tests.
 *
 * Whole Health: every CORE_STEP, then the extra sheets whose gates fire
 * (AUDIT-C -> full AUDIT right after lifestyle; ST-5 and 2Q as the mental-health
 * questions, then the gates -> Barthel / AD8 / occupational sheet). Questions
 * about other people come last: the "people in your care" page after all core
 * questions about the person, and the elder page (only when they care for
 * someone aged 60+) after the person's own follow-up sheets.
 *
 * Targeted (one module, for promotion - e.g. a LINE rich-menu link to the
 * memory test): consent + a short "basics" step (age, sex, area) + only that
 * module's questions, keeping the same gates inside the module (e.g. AUDIT-C
 * still decides whether AUDIT 4-10 is asked). The person can continue to Whole Health
 * afterwards without re-typing anything.
 *
 * Pure function, re-run by the reducer on every field update.
 */
export function computeRequiredSteps(
  data: ScreeningFormData,
  pathway: Pathway | null,
  targetedModule: TargetedModule | null,
): StepId[] {
  if (pathway === 'targeted' && targetedModule && !hasRiskSignal(data)) {
    return ['consent', 'module-basics', ...moduleSteps(data, targetedModule), 'review'];
  }
  // Escalation: a Targeted session that turns up a real risk signal (not just an
  // age-based eligibility rule) continues straight into the full Whole Health
  // flow instead of stopping at a module-only result - see ScreeningContext,
  // which also flips `pathway` to 'whole' so the final result is unfiltered.
  return computeWholeSteps(data);
}

function computeWholeSteps(data: ScreeningFormData): StepId[] {
  // Each follow-up sheet comes straight after the question that triggers it, so a
  // topic (alcohol, mood, daily living, work) is finished before the next one starts.
  const steps: StepId[] = [];
  for (const step of CORE_STEPS) {
    if (step === 'triage-gates') {
      // Mental health: ST-5 then 2Q. No 9Q / 8Q in the system any more - a
      // counselor follows up when the result recommends it.
      steps.push('st5', 'mood-2q');
    }
    steps.push(step);
    if (step === 'lifestyle' && auditGate(data)) steps.push('audit-full');
  }
  if (adlGate(data)) steps.push('barthel-adl');
  // Caregiver / home self-care (C4, C6) only matter for someone who may need care
  // (IOC agreement 9), so they are asked after Barthel instead of to everyone.
  if (careGate(data)) steps.push('caregiver');
  if (memoryGate(data)) steps.push('ad8-self');
  if (occGate(data)) steps.push('occ-risk');
  // About the older person in their care, not the person - kept last.
  if (data.elderInCare === 'yes') steps.push('elder-check');
  steps.push('review');
  return steps;
}

/**
 * Real, self-reported risk answers only - deliberately narrower than the
 * adl/memory/occ *eligibility* gates below, which also fire on age alone.
 * Being 60+ picking the "lifestyle" module shouldn't force Whole Health;
 * reporting a genuine concern should.
 */
export function hasRiskSignal(data: ScreeningFormData): boolean {
  return (
    moodPositive(data) ||
    stressHigh(data) ||
    auditGate(data) ||
    data.adlGateAnswer === 'yes' ||
    data.memoryGateAnswer === 'yes' ||
    data.memoryGateAnswer === 'unsure' ||
    data.workGateAnswer === 'exposed'
  );
}

function stressHigh(data: ScreeningFormData): boolean {
  const { total, allAnswered } = computeSt5Total(data.st5);
  return allAnswered && total > ST5_BANDS.moderateMax;
}

function moodPositive(data: ScreeningFormData): boolean {
  return data.mood2Q.some((a) => a === 'yes');
}

function auditGate(data: ScreeningFormData): boolean {
  const gate = data.sex === 'male' ? AUDIT_C_GATE.male : AUDIT_C_GATE.female;
  return computeAuditCTotal(data.auditC) >= gate;
}

function adlGate(data: ScreeningFormData): boolean {
  return (data.ageYears != null && data.ageYears >= 60) || data.adlGateAnswer === 'yes';
}

/** Cognitive module path B: own AD8 from 60, or when memory worries were reported. */
function memoryGate(data: ScreeningFormData): boolean {
  const concern = data.memoryGateAnswer === 'yes' || data.memoryGateAnswer === 'unsure';
  return (data.ageYears != null && data.ageYears >= 60) || concern;
}

/** Who the caregiver / self-care questions apply to - mirrors `needsCare` in the care plan engine. */
function careGate(data: ScreeningFormData): boolean {
  return adlGate(data) || data.chronicConditions.some((c) => c !== 'none');
}

function occGate(data: ScreeningFormData): boolean {
  return data.workGateAnswer === 'exposed' || data.throughContract === 'yes';
}

/** Questions of each stand-alone module, after consent + basics. */
export function moduleSteps(data: ScreeningFormData, module: TargetedModule): StepId[] {
  switch (module) {
    case 'mental':
      return ['st5', 'mood-2q'];
    case 'memory':
      // Path B (own AD8) first, from age 60 or when the basics step reports a memory
      // concern; path A (caregiver answers for an older person) last, for everyone.
      return memoryGate(data) ? ['ad8-self', 'elder-check'] : ['elder-check'];
    case 'lifestyle':
      return auditGate(data) ? ['lifestyle', 'audit-full'] : ['lifestyle'];
    case 'adl':
      // The person chose this module, so Barthel is always asked.
      return ['barthel-adl', 'caregiver'];
    case 'occupational':
      return ['occ-risk'];
    case 'vaccines':
      // History feeds the flu/pneumococcal risk groups.
      return ['history', 'vaccines'];
    case 'metabolic':
      return ['history', 'anthro'];
    default:
      return [];
  }
}
