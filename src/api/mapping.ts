import { FORM_VERSION } from 'kmch-screening-engine';
import type { Pathway, ScreeningFormData, TargetedModule } from 'kmch-screening-engine/types/screening';
import type { ArrivalRoute, SubmitScreeningRequest } from './types';

/** The questionnaire keeps the older yes/no field; the API uses arrival_route. */
export function arrivalRoute(d: ScreeningFormData): ArrivalRoute | null {
  return d.throughContract === 'yes' ? 'employer' : d.throughContract === 'no' ? 'self' : null;
}

export function buildSubmitRequest(
  answers: ScreeningFormData,
  pathway: Pathway,
  targetedModule: TargetedModule | null,
): SubmitScreeningRequest {
  const route = arrivalRoute(answers);
  return {
    formVersion: FORM_VERSION,
    pathway,
    targetedModule,
    personType: answers.personType,
    arrivalRoute: route,
    employerName: route === 'employer' ? answers.employerName.trim() || null : null,
    answers,
  };
}
