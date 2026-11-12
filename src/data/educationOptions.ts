import type { EducationLevel } from '../types/screening';
import type { Bi } from './planItems';

/** Education levels in the order they are shown. */
export const EDUCATION_OPTIONS: Array<{ value: EducationLevel; label: Bi }> = [
  { value: 'none', label: { th: 'ไม่ได้เรียนหนังสือ', en: 'No formal education' } },
  { value: 'primary_1_4', label: { th: 'ประถมศึกษาปีที่ 1-4', en: 'Primary school, grades 1-4' } },
  { value: 'primary_5_6', label: { th: 'ประถมศึกษาปีที่ 5-6', en: 'Primary school, grades 5-6' } },
  { value: 'lower_secondary', label: { th: 'มัธยมศึกษาตอนต้น (ม.1-3)', en: 'Lower secondary school' } },
  { value: 'upper_secondary', label: { th: 'มัธยมศึกษาตอนปลาย (ม.4-6)', en: 'Upper secondary school' } },
  { value: 'vocational_cert', label: { th: 'ประกาศนียบัตรวิชาชีพ (ปวช.)', en: 'Vocational certificate' } },
  { value: 'vocational_diploma', label: { th: 'ประกาศนียบัตรวิชาชีพชั้นสูง (ปวส.)', en: 'Higher vocational diploma' } },
  { value: 'degree', label: { th: 'ปริญญาตรีหรือสูงกว่า', en: 'Bachelor degree or higher' } },
];
