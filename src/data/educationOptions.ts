import type { EducationLevel } from '../types/screening';
import type { Bi } from './planItems';

/** Education levels in the order they are shown. */
export const EDUCATION_OPTIONS: Array<{ value: EducationLevel; label: Bi }> = [
  { value: 'none', label: { th: 'ไม่ได้เรียนหนังสือ', en: 'No formal education' } },
  { value: 'primary_1_4', label: { th: 'ประถม 1-4', en: 'Primary 1-4' } },
  { value: 'primary_5_6', label: { th: 'ประถม 5-6', en: 'Primary 5-6' } },
  { value: 'lower_secondary', label: { th: 'มัธยมต้น', en: 'Lower secondary' } },
  { value: 'upper_secondary', label: { th: 'มัธยมปลาย', en: 'Upper secondary' } },
  { value: 'vocational_cert', label: { th: 'ปวช.', en: 'Vocational certificate' } },
  { value: 'vocational_diploma', label: { th: 'ปวส.', en: 'Higher vocational diploma' } },
  { value: 'degree', label: { th: 'ปริญญา', en: 'University degree' } },
];
