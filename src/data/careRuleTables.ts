// Threshold tables mirroring ref/*.csv described in the IOC document.
// Kept as plain data so the clinical engine (utils/carePlanEngine.ts) stays
// rule-driven instead of hard-coding numbers inline.

export type PingpongColor =
  | 'white' | 'light_green' | 'dark_green' | 'yellow' | 'orange' | 'red' | 'black' | 'not_assessed';

/** ref/pingpong_thresholds.csv - FBS/BP cut points (HbA1c refines yellow-red). */
export const PINGPONG_THRESHOLDS = {
  white: { fbsMax: 99, sbpMax: 119, dbpMax: 79 },
  lightGreen: { fbsMax: 125, sbpMax: 139, dbpMax: 89 },
  // darkGreen reuses lightGreen range but implies "on medication" (handled in engine)
  yellow: { fbsMax: 154, sbpMax: 159, dbpMax: 99, hba1cMax: 7 },
  orange: { fbsMax: 182, sbpMax: 179, dbpMax: 109, hba1cMax: 8 },
  // red: fbs >=183 or bp >=180/110 or hba1c > 8
};

export const BARTHEL_BANDS = {
  bedBoundMax: 4,
  homeBoundMax: 11,
  // 12-20 = social
};

/** AUDIT Zone I-IV (10-item total), WHO Brief Intervention manual [R72]. */
export const AUDIT_ZONES = {
  zoneIMax: 7,
  zoneIIMax: 15,
  zoneIIIMax: 19,
  // zone IV = 20-40
};

export const AUDIT_C_GATE = { male: 4, female: 3 };

export const PHQ9_BANDS = {
  mildMax: 6,
  moderateMax: 12,
  moderateSevereMax: 18,
  // severe = 19+
};

/** Thai Diabetes Risk Score weights [R69 table 1 p.16]. */
export function scoreAgeForDrs(age: number): number {
  if (age < 35) return 0;
  if (age < 45) return 1;
  if (age <= 49) return 2;
  if (age <= 59) return 3;
  return 4;
}

export function scoreBmiForDrs(bmi: number): number {
  if (bmi < 23) return 0;
  if (bmi < 27.5) return 1;
  return 3;
}

export function scoreWhtrForDrs(whtr: number): number {
  if (whtr <= 0.5) return 0;
  if (whtr <= 0.6) return 3;
  return 5;
}

export function scoreBpForDrs(sbp: number | null, dbp: number | null): number {
  if (sbp == null || dbp == null) return 0;
  if (sbp >= 140 || dbp >= 90) return 4;
  if (sbp >= 120 || dbp >= 90) return 2;
  return 0;
}

export const OCC_HAZARD_LABELS: Record<string, { th: string; en: string }> = {
  chemical: { th: 'สารเคมีอันตราย', en: 'Hazardous chemicals' },
  biological: { th: 'จุลชีวันเป็นพิษ', en: 'Biological hazards' },
  radiation: { th: 'กัมมันตภาพรังสี', en: 'Radiation' },
  physical: { th: 'ความร้อน/เย็น/สั่นสะเทือน/เสียง', en: 'Heat/cold/vibration/noise' },
  other_env: { th: 'สภาพแวดล้อมอื่นที่อาจเป็นอันตราย', en: 'Other hazardous environment' },
};

export const VACCINE_LABELS: Record<string, { th: string; en: string }> = {
  influenza: { th: 'วัคซีนไข้หวัดใหญ่', en: 'Influenza vaccine' },
  td_tdap: { th: 'วัคซีนบาดทะยัก-คอตีบ (Td/Tdap)', en: 'Tetanus-diphtheria (Td/Tdap)' },
  pneumococcal: { th: 'วัคซีนปอดอักเสบ', en: 'Pneumococcal vaccine' },
  shingles: { th: 'วัคซีนงูสวัด', en: 'Shingles vaccine' },
  hpv_hepb: { th: 'วัคซีน HPV / ตับอักเสบบี', en: 'HPV / Hepatitis B vaccine' },
  cervical_cancer: { th: 'ตรวจมะเร็งปากมดลูก (HPV DNA/Pap)', en: 'Cervical cancer screening (HPV DNA/Pap)' },
  fit_colon: { th: 'ตรวจเลือดในอุจจาระ (FIT)', en: 'Fecal immunochemical test (FIT)' },
  oral_screening: { th: 'ตรวจคัดกรองช่องปาก', en: 'Oral cancer screening' },
  annual_dm_ht: { th: 'ตรวจน้ำตาล/ความดันประจำปี', en: 'Annual glucose/BP screening' },
};
