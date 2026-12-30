// Shapes of the Screening API, in the apps' camelCase form. On the wire every key
// is snake_case (see caseConvert.ts and docs/api/openapi.yaml, which is the
// source of truth for the backend).

import type { CarePlan, Pathway, ScreeningFormData, TargetedModule } from 'kmch-screening-engine/types/screening';

export type ArrivalRoute = 'self' | 'employer';

/** POST /screenings */
export interface SubmitScreeningRequest {
  formVersion: string;
  pathway: Pathway;
  targetedModule: TargetedModule | null;
  /** Same values as in answers, repeated at top level for the data warehouse and the booking system. */
  personType: ScreeningFormData['personType'];
  arrivalRoute: ArrivalRoute | null;
  employerName: string | null;
  answers: ScreeningFormData;
}

export interface FlagRecord {
  flagId: string;
  flagCode: string;
  flagGroup: string;
  foundTh: string;
  recommendedActionTh: string;
  /** Destination from the backend's flag_routes table; null until the hospital sets it. */
  routedTo: string | null;
  createdAt: string;
}

/** One stored screening as returned by the API. The result is the one computed at submit time. */
export interface ScreeningRecord {
  screeningId: string;
  lineUserId: string;
  submittedAt: string;
  formVersion: string;
  ruleVersion: string;
  pathway: Pathway;
  targetedModule: TargetedModule | null;
  answers: ScreeningFormData;
  carePlan: CarePlan;
  flags: FlagRecord[];
  recommendedPackageCodes: string[];
}

/** GET/PUT /me/screening-draft */
export interface ScreeningDraft {
  pathway: Pathway;
  targetedModule: TargetedModule | null;
  answers: ScreeningFormData;
  currentStepIndex: number;
  updatedAt: string;
}

/** POST /booking-handoffs */
export interface BookingHandoffRequest {
  screeningId: string;
  packageCode: string;
  recommendedCodes: string[];
  priceThb: number | null;
}

export interface BookingHandoffResponse {
  handoffId: string;
  redirectUrl: string;
  expiresAt: string;
}

// Admin-only types (AdminSession, DashboardData, AdminFlagRow/List, Export*)
// live in the separate admin project now, not here.

/** POST /satisfaction - public survey, no patient identity attached. */
export interface SatisfactionRequest {
  overallScore: number;
  willReturn: boolean;
  willRecommend: boolean;
}
