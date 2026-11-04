// Cognitive screening module (Cognitive Screening Spec v1.0): AD8 scoring,
// the C7 level (§4.1) and the caregiver-side outcome of path A.

import { AD8_CUTOFF_INFORMANT, AD8_CUTOFF_SELF } from '../data/ad8Items';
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

export interface CognitiveResult {
  summary: CognitiveSummary;
  ad8SelfComplete: boolean;
  ad8SelfPositive: boolean;
  informantPositive: boolean;
  eligible: boolean;
}

/**
 * Screening only, AD8 only (decision 1 Nov 2569): a positive AD8 - self >= 2 or a
 * relative >= 3 - is a recommendation to see the memory clinic, which does any
 * further testing itself. Below the cut-off means "no recommendation yet", never "normal".
 */
export function assessCognition(data: ScreeningFormData): CognitiveResult {
  const age = data.ageYears ?? 0;
  const ad8Self = scoreAd8(data.ad8Self);
  // V12: an informant score only counts together with who answered.
  const ad8Informant = data.ad8InformantRelation ? scoreAd8(data.ad8Informant) : null;

  const ad8SelfPositive = ad8Self != null && ad8Self >= AD8_CUTOFF_SELF;
  const informantPositive = ad8Informant != null && ad8Informant >= AD8_CUTOFF_INFORMANT;

  const eligible =
    age >= 60 ||
    data.memoryGateAnswer === 'yes' ||
    data.memoryGateAnswer === 'unsure' ||
    ad8SelfPositive;

  let level: CognitiveSummary['level'];
  if (ad8SelfPositive || informantPositive) level = 'L1';
  else if (ad8Self != null || ad8Informant != null) level = 'L0';
  else level = eligible ? 'not_assessed' : 'not_eligible';

  return {
    summary: { level, ad8Self, ad8Informant },
    ad8SelfComplete: ad8Self != null,
    ad8SelfPositive,
    informantPositive,
    eligible,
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
