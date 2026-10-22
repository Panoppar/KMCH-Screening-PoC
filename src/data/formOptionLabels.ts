// Shared bilingual labels for enum-valued form fields, so the review
// summary (and anywhere else that renders a stored value back to the user)
// never shows a raw internal value like "diabetes" or "current".
import type { ChronicGroup, Sex, SmokingStatus } from '../types/screening';

export const SEX_LABELS: Record<Sex, { th: string; en: string }> = {
  male: { th: 'ชาย', en: 'Male' },
  female: { th: 'หญิง', en: 'Female' },
};

export const CHRONIC_LABELS: Record<ChronicGroup, { th: string; en: string }> = {
  none: { th: 'ไม่มีโรคประจำตัว', en: 'No chronic condition' },
  diabetes: { th: 'เบาหวาน', en: 'Diabetes' },
  hypertension: { th: 'ความดันโลหิตสูง', en: 'Hypertension' },
  ckd: { th: 'ไตเรื้อรัง', en: 'Chronic kidney disease' },
  ihd: { th: 'โรคหัวใจขาดเลือด', en: 'Ischemic heart disease' },
  stroke: { th: 'อัมพฤกษ์/หลอดเลือดสมอง', en: 'Stroke' },
  copd_asthma: { th: 'ปอดอุดกั้นเรื้อรัง/หอบหืด', en: 'COPD/Asthma' },
  cancer: { th: 'มะเร็ง', en: 'Cancer' },
  other: { th: 'โรคอื่น ๆ', en: 'Other condition' },
};

export const SMOKING_LABELS: Record<SmokingStatus, { th: string; en: string }> = {
  never: { th: 'ไม่เคยสูบ', en: 'Never smoked' },
  former: { th: 'เคยสูบ แต่เลิกแล้ว', en: 'Former smoker' },
  current: { th: 'ปัจจุบันยังสูบ', en: 'Currently smoking' },
};
