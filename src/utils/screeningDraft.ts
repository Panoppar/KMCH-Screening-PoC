import type { Pathway, ScreeningFormData, TargetedModule } from '../types/screening';

/**
 * A screening started but not submitted yet, so the person can continue
 * later ("ทำต่อ") from the step they reached.
 *
 * Real system: kept by the backend per LINE user id (e.g. PUT
 * /api/line-users/:id/screening-draft). Mock-up: localStorage on this device.
 */
export interface ScreeningDraft {
  pathway: Pathway;
  targetedModule: TargetedModule | null;
  data: ScreeningFormData;
  currentStepIndex: number;
  updatedAt: string;
}

const KEY_PREFIX = 'kmch.screeningDraft.v1.';

export function loadDraft(lineUserId: string): ScreeningDraft | null {
  try {
    const raw = localStorage.getItem(KEY_PREFIX + lineUserId);
    return raw ? (JSON.parse(raw) as ScreeningDraft) : null;
  } catch {
    return null;
  }
}

export function saveDraft(lineUserId: string, draft: ScreeningDraft): void {
  try {
    localStorage.setItem(KEY_PREFIX + lineUserId, JSON.stringify(draft));
  } catch {
    // Storage blocked or full: continuing later just won't be offered.
  }
}

export function clearDraft(lineUserId: string): void {
  try {
    localStorage.removeItem(KEY_PREFIX + lineUserId);
  } catch {
    // ignore
  }
}
