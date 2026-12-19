/**
 * Display-only types for the health-status page (สถานะสุขภาพล่าสุด).
 *
 * UX/UI ONLY — these types describe what the screen shows. They do NOT decide
 * a domain's state. `state`, `summary`, sub-item values and the linked service
 * must come from the screening engine (patientSummary / carePlanEngine).
 */

/** Three states shown to the recipient. Never show raw scores or levels. */
export type DomainState = 'good' | 'attn' | 'none';

/** Sub-items may also be plain facts from the answers (no judgement). */
export type SubItemState = DomainState | 'info';

export type DomainIconKey =
  | 'sugar'
  | 'bp'
  | 'hr'
  | 'complication'
  | 'adl'
  | 'weight'
  | 'meds'
  | 'selfcare'
  | 'caregiver'
  | 'memory'
  | 'mood'
  | 'smoking'
  | 'alcohol'
  | 'other';

export interface DomainSubItem {
  label: string;
  /** Already formatted for display, e.g. "28.2", "2", "ยังไม่มีผล". */
  value: string;
  state: SubItemState;
  /** Short explanation shown when the row is expanded. */
  note?: string;
}

export interface HealthDomain {
  id: string;
  name: string;
  icon: DomainIconKey;
  state: DomainState;
  /** Optional headline number on the card, e.g. "28.2". */
  big?: string;
  /** Unit or hint next to `big`, e.g. "BMI", "รายการประจำ". */
  unit?: string;
  /** Short result on the card, e.g. "ปกติ", "สูงเล็กน้อย" (engine wording). */
  resultLabel?: string;
  /** One-sentence explanation from the engine; shown only in the detail sheet. */
  summary: string;
  /** Title of the related recommended service, if any. */
  serviceTitle?: string;
  subs: DomainSubItem[];
}

export interface RecipientProfile {
  displayName: string;
  /** LINE profile picture (LIFF `getProfile().pictureUrl`). Optional. */
  pictureUrl?: string;
}

export interface HealthStatusData {
  profile: RecipientProfile;
  /** Thai-formatted date of the latest assessment, e.g. "13 พ.ย. 2569". */
  assessedAtText: string;
  /** 1-based count of assessments. */
  assessmentNo: number;
  /** Order here = clockwise order on the wheel, starting at 12 o'clock. */
  domains: HealthDomain[];
}
