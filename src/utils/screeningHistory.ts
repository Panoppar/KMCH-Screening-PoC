import type { CarePlan, Pathway, ScreeningFormData, TargetedModule } from '../types/screening';

/**
 * One finished screening, as kept for the person's history.
 *
 * Real system: one row per screening in the Go/MySQL backend, keyed by the
 * person's LINE user id (POST /api/screenings, GET /api/line-users/:id/screenings).
 * The plan is stored as generated (rule versions included), so an old result
 * is shown as it was, not re-scored with newer rules (IOC G3).
 *
 * Mock-up: the same records are kept in the browser's localStorage under the
 * demo LINE id, so they survive a page reload on this device only.
 */
export interface ScreeningRecord {
  id: string;
  lineUserId: string;
  /** When the screening was submitted (ISO). */
  savedAt: string;
  pathway: Pathway;
  targetedModule: TargetedModule | null;
  data: ScreeningFormData;
  carePlan: CarePlan;
}

const KEY_PREFIX = 'kmch.screeningHistory.v1.';

export function loadHistory(lineUserId: string): ScreeningRecord[] {
  try {
    const raw = localStorage.getItem(KEY_PREFIX + lineUserId);
    const list = raw ? (JSON.parse(raw) as ScreeningRecord[]) : [];
    return list.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
  } catch {
    return [];
  }
}

export function saveRecord(record: ScreeningRecord): void {
  try {
    const list = loadHistory(record.lineUserId).filter((r) => r.id !== record.id);
    localStorage.setItem(KEY_PREFIX + record.lineUserId, JSON.stringify([record, ...list]));
  } catch {
    // Storage full or blocked (private mode): the result is still shown, only not kept.
  }
}
