// Cognitive screening module (Cognitive Screening Spec v1.0): AD8 scoring,
// the C7 level (§4.1) and the caregiver-side outcome of path A.

import { AD8_CUTOFF_INFORMANT, AD8_CUTOFF_SELF } from '../data/ad8Items';
import { ABOVE_PRIMARY_LEVELS } from '../types/screening';
import type {
  Ad8Response,
  CognitiveSummary,
  ElderOutcome,
  ElderSession,
  ScreeningFormData,
} from '../types/screening';

/** AD8 total: count of `yes_change`; "don't know" scores 0; a blank item = not assessed (V10/V11). */
export function scoreAd8(answers: Array<Ad8Response | null>): number | null {
  if (answers.length !== 8 || answers.some((a) => a == null)) return null;
  return answers.filter((a) => a === 'yes_change').length;
}

/** MMSE-Thai 2002 cut-off by education (IOC 3.1 C7): none <=14, primary <=17, above <=22. */
export function isMmseAbnormal(total: number, education: ScreeningFormData['educationLevel']): boolean | null {
  if (education == null) return null;
  const cutoff = education === 'none' ? 14 : ABOVE_PRIMARY_LEVELS.includes(education) ? 22 : 17;
  return total <= cutoff;
}

export interface CognitiveResult {
  summary: CognitiveSummary;
  ad8SelfComplete: boolean;
  ad8SelfPositive: boolean;
  informantPositive: boolean;
  minicogDone: boolean;
  minicogAbnormal: boolean;
  eligible: boolean;
  educationMissing: boolean;
}

export function assessCognition(data: ScreeningFormData): CognitiveResult {
  const age = data.ageYears ?? 0;
  const ad8Self = scoreAd8(data.ad8Self);
  // V12: an informant score only counts together with who answered.
  const ad8Informant = data.ad8InformantRelation ? scoreAd8(data.ad8Informant) : null;

  // V1: the total is always recomputed from the components.
  const minicogDone = data.minicogRecall != null && data.minicogClock != null;
  const minicogTotal = minicogDone ? (data.minicogRecall ?? 0) + (data.minicogClock ?? 0) : null;
  const minicogAbnormal = minicogTotal != null && minicogTotal <= 3;

  const ad8SelfPositive = ad8Self != null && ad8Self >= AD8_CUTOFF_SELF;
  const informantPositive = ad8Informant != null && ad8Informant >= AD8_CUTOFF_INFORMANT;

  const eligible =
    age >= 60 ||
    data.memoryGateAnswer === 'yes' ||
    data.memoryGateAnswer === 'unsure' ||
    ad8SelfPositive;

  const mmseAbnormal = data.mmseTotal != null ? isMmseAbnormal(data.mmseTotal, data.educationLevel) : null;

  let level: CognitiveSummary['level'];
  if (mmseAbnormal === true) level = 'L2';
  else if (minicogAbnormal || informantPositive) level = 'L1';
  else if (minicogDone) level = 'L0';
  else level = eligible ? 'not_assessed' : 'not_eligible';

  return {
    summary: {
      level,
      ad8Self,
      ad8Informant,
      minicogTotal,
      minicogWordlist: data.minicogWordlist,
      minicogRecall: data.minicogRecall,
      minicogClock: data.minicogClock,
      mmseTotal: data.mmseTotal,
      mmseAbnormal,
    },
    ad8SelfComplete: ad8Self != null,
    ad8SelfPositive,
    informantPositive,
    minicogDone,
    minicogAbnormal,
    eligible,
    educationMissing: data.educationLevel == null,
  };
}

/** V13: the person being assessed must be 60+ and known for at least a year. */
export function elderBlocked(session: Pick<ElderSession, 'ageYears' | 'knownYears'>): boolean {
  return session.ageYears == null || session.ageYears < 60 || session.knownYears === 'lt1';
}

/** Path A: only a recommendation survives (K5) - never the answers or score. */
export function elderOutcome(session: ElderSession): ElderOutcome {
  const infrequentContact = session.contactFreq === 'less_weekly';
  if (elderBlocked(session)) return { id: session.id, recommendation: 'blocked', infrequentContact };
  const score = scoreAd8(session.ad8);
  if (score == null) return { id: session.id, recommendation: 'incomplete', infrequentContact };
  return {
    id: session.id,
    recommendation: score >= AD8_CUTOFF_INFORMANT ? 'memory_check' : 'none',
    infrequentContact,
  };
}
