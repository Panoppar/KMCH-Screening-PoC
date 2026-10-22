// Display Spec v0.2 §3.3 `package_contents.csv`: KMCH's three existing
// health-check programmes (Excel sheet "A-ตามวัย"). Prices come from the
// service sheet (ราคา KMCH rows PKG-2039 / PKG-4049 / PKG-50UP). The other
// packages in the Excel are proposals (ราคาเสนอ, draft) and are not offered.

import type { Bi } from './planItems';

export interface PackageContent {
  /** Item name in the programme. */
  key: string;
  name: Bi;
  /** plan_item_key this programme item already covers, if any. */
  covers?: string;
}

const c = (key: string, th: string, en: string, covers?: string): PackageContent => ({
  key,
  name: { th, en },
  covers,
});

const BASE: PackageContent[] = [
  c('pe', 'ตรวจร่างกายโดยแพทย์', 'Physical exam by a doctor'),
  c('va', 'วัดสายตา', 'Vision test'),
  c('cxr', 'เอกซเรย์ทรวงอก', 'Chest X-ray'),
  c('cbc', 'ตรวจเม็ดเลือด', 'Blood count'),
  c('fbs', 'น้ำตาลในเลือด', 'Blood sugar', 'fbs'),
  c('lipid', 'ไขมันในเลือด', 'Blood fats', 'lipid'),
  c('lft', 'ตรวจตับ', 'Liver tests'),
  c('ua', 'ตรวจปัสสาวะ', 'Urine test'),
  c('renal', 'ตรวจการทำงานของไต', 'Kidney function', 'kidney_check'),
  c('uric', 'กรดยูริก', 'Uric acid'),
  c('stool_exam', 'ตรวจอุจจาระ', 'Stool exam'),
];

const FROM_40: PackageContent[] = [
  c('stool_occult', 'เลือดแฝงในอุจจาระ', 'Hidden blood in stool', 'stool_occult'),
  c('ekg', 'คลื่นไฟฟ้าหัวใจ', 'Heart tracing (EKG)'),
  c('us_upper_abd', 'อัลตราซาวด์ช่องท้องส่วนบน', 'Upper abdomen ultrasound'),
];

const FROM_50: PackageContent[] = [
  c('calcium', 'แคลเซียม', 'Calcium'),
  c('phosphorus', 'ฟอสฟอรัส', 'Phosphorus'),
  c('vit_d', 'วิตามินดี', 'Vitamin D'),
];

export interface CarePackage {
  /** Row id in the service sheet - price comes from there. */
  serviceId: string;
  nameTh: string;
  nameEn: string;
  ageMin: number;
  ageMax: number | null;
  includes: PackageContent[];
}

export const CARE_PACKAGES: CarePackage[] = [
  {
    serviceId: 'PKG-2039',
    nameTh: 'โปรแกรมตรวจสุขภาพ อายุ 20–39 ปี',
    nameEn: 'Health check programme, age 20–39',
    ageMin: 20,
    ageMax: 39,
    includes: BASE,
  },
  {
    serviceId: 'PKG-4049',
    nameTh: 'โปรแกรมตรวจสุขภาพ อายุ 40–49 ปี',
    nameEn: 'Health check programme, age 40–49',
    ageMin: 40,
    ageMax: 49,
    includes: [...BASE, ...FROM_40],
  },
  {
    serviceId: 'PKG-50UP',
    nameTh: 'โปรแกรมตรวจสุขภาพ อายุ 50 ปีขึ้นไป',
    nameEn: 'Health check programme, age 50 and over',
    ageMin: 50,
    ageMax: null,
    includes: [...BASE, ...FROM_40, ...FROM_50],
  },
];
