import type { ReactNode } from 'react';
import {
  Accessibility,
  Baby,
  Brain,
  Briefcase,
  Building2,
  Cake,
  Cigarette,
  Droplet,
  Factory,
  FileText,
  Gauge,
  GraduationCap,
  HandHeart,
  Heart,
  House,
  IdCard,
  MapPin,
  Moon,
  Pill,
  Ruler,
  Scale,
  ShieldCheck,
  Siren,
  Stethoscope,
  Syringe,
  Users,
  Wine,
} from 'lucide-react';

const SIZE = 20;

/**
 * Presentation-only hint: picks a line icon from the wording of a question so every
 * question card has a picture. First match wins; no match = no icon. A step can
 * always pass `icon` to FormField to override (or `icon={null}` to hide it).
 */
const RULES: Array<[RegExp, ReactNode]> = [
  [/บุหรี่|smok|quit|เลิก/i, <Cigarette size={SIZE} key="cig" />],
  [/ดื่ม|แอลกอฮอล์|alcohol|drink/i, <Wine size={SIZE} key="wine" />],
  [/ตั้งครรภ์|อายุครรภ์|pregnan|gestation|เด็ก|child/i, <Baby size={SIZE} key="baby" />],
  [/อายุ|\bage\b|how old/i, <Cake size={SIZE} key="age" />],
  [/เพศ|\bsex\b/i, <Users size={SIZE} key="sex" />],
  [/ศึกษา|education/i, <GraduationCap size={SIZE} key="edu" />],
  [/ประเภทผู้รับบริการ|person type|kmitl/i, <IdCard size={SIZE} key="type" />],
  [/สิทธิ|coverage/i, <ShieldCheck size={SIZE} key="cov" />],
  [/คู่สัญญา|นายจ้าง|contract|employer/i, <Building2 size={SIZE} key="org" />],
  [/ตำบล|อำเภอ|จังหวัด|ไปรษณีย์|postcode|district|province|address/i, <MapPin size={SIZE} key="map" />],
  [/ใบรับรอง|certificate|health-check result/i, <FileText size={SIZE} key="cert" />],
  [/สารเคมี|chemical|ฝุ่น|เสียง|กายภาพ|physical|hazard|สัมผัส|encounter|exposure|ความเสี่ยงของงาน|risk level|โรงงาน|ผลิตสินค้า|industry/i, <Factory size={SIZE} key="fac" />],
  [/อาชีพ|occupation|ลักษณะงาน|ตำแหน่ง|job|work setting|years in/i, <Briefcase size={SIZE} key="job" />],
  [/วัคซีน|ภูมิคุ้มกัน|vaccine|immun/i, <Syringe size={SIZE} key="vax" />],
  [/น้ำตาล|FBS|HbA1c|glucose|เบาหวาน|diabetes/i, <Droplet size={SIZE} key="drop" />],
  [/ความดัน|SBP|DBP|blood pressure/i, <Gauge size={SIZE} key="bp" />],
  [/น้ำหนัก|weight/i, <Scale size={SIZE} key="wt" />],
  [/ส่วนสูง|รอบเอว|height|waist/i, <Ruler size={SIZE} key="ht" />],
  [/ยาที่|ยา |medicat|medicine/i, <Pill size={SIZE} key="pill" />],
  [/ฉุกเฉิน|นอนโรงพยาบาล|hospital stays|ER visit|admission/i, <Siren size={SIZE} key="er" />],
  [/โรคประจำตัว|โรคแทรกซ้อน|chronic|condition|complication|โรคอื่น/i, <Stethoscope size={SIZE} key="steth" />],
  [/ความจำ|memory|สมอง/i, <Brain size={SIZE} key="brain" />],
  [/หลับ|นอน|sleep/i, <Moon size={SIZE} key="moon" />],
  [/อยู่คนเดียว|live alone|ที่บ้าน|at home/i, <House size={SIZE} key="home" />],
  [/ดูแล|ช่วย|care|help|support/i, <HandHeart size={SIZE} key="care" />],
  [/อาบน้ำ|เดิน|บันได|ห้องน้ำ|กลั้น|สวมใส่|รับประทาน|ล้างหน้า|ลุกนั่ง|eating|bathing|toilet|dressing|stairs|mobility|grooming|transfer|bowel|bladder|respondent|ผู้ตอบ/i, <Accessibility size={SIZE} key="adl" />],
  [/พ่อ แม่|ครอบครัว|family|parent|sibling/i, <Users size={SIZE} key="fam" />],
  [/อารมณ์|หดหู่|เศร้า|เบื่อ|mood|depress|down|interest/i, <Heart size={SIZE} key="heart" />],
];

export function iconForLabel(label: string): ReactNode | null {
  for (const [re, icon] of RULES) if (re.test(label)) return icon;
  return null;
}
