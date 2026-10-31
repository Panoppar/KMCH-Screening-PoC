// Which health-check packages to offer, from the "กลุ่มเป้าหมาย" / "กลุ่มที่ควรได้รับเบื้องต้น"
// and condition columns of KMCH_Service_Packages_Draft_v0.2 (sheets A-D). Area-based
// targeting in the workbook (watch-list sub-districts, factory MOU list) is for outreach
// planning only and is never applied to an individual (G6).
// Packages are always optional extras: they never replace a plan item.

import {
  getCarePackage,
  occupationPackage,
  type CarePackage,
} from '../data/carePackages';
import type { Bi } from '../data/planItems';
import type { CarePlan, ScreeningFormData, VaccineScreeningKey } from '../types/screening';
import { computeBmi } from './calculations';

export interface PackageMatch {
  pkg: CarePackage;
  /** Why it fits this person (at most three, in the order they were found). */
  reasons: Bi[];
}

const b = (th: string, en: string): Bi => ({ th, en });

function historyStatus(data: ScreeningFormData, key: VaccineScreeningKey) {
  return data.vaccineHistory.find((v) => v.key === key)?.status ?? 'unknown';
}

/**
 * Packages for this person, most relevant first. `includeAgeProgramme` is false when
 * the person needs a doctor more than a check-up (same-day item, complex chronic
 * disease or already followed up for diabetes/BP): the age programmes, the NCD
 * screen and the women's add-on are then left out, but certificates, work and
 * vaccine packages still apply.
 */
export function recommendPackages(
  plan: CarePlan,
  data: ScreeningFormData,
  includeAgeProgramme: boolean,
): PackageMatch[] {
  const age = data.ageYears;
  if (age == null) return [];
  const out: PackageMatch[] = [];
  const add = (pkg: CarePackage, reasons: Bi[]) => {
    if (reasons.length > 0) out.push({ pkg, reasons: reasons.slice(0, 3) });
  };

  const planKeys = new Set(plan.items.map((i) => i.key));
  const bmi = computeBmi(data.weightKg, data.heightCm);
  const chronic = data.chronicConditions.filter((c) => c !== 'none' && c !== 'other');
  const hasDmHt = chronic.includes('diabetes') || chronic.includes('hypertension');
  const factory = data.occWorkSetting === 'factory';
  const contract = data.throughContract === 'yes';
  const industries = factory ? data.occIndustries : [];
  const certs = data.healthCertPurposes;

  // ---- A: age programmes (one of them) ----
  if (includeAgeProgramme) {
    const student = data.personType === 'student';
    if (age >= 17 && age <= 25 && (student || age < 20)) {
      const reasons = [
        student
          ? b('เป็นนักศึกษา — ตรวจประจำปีหรือตรวจแรกเข้า', 'You are a student – yearly or entry check-up')
          : b('อายุไม่เกิน 25 ปี (วัยเริ่มทำงาน)', 'Age 25 or under (starting work)'),
      ];
      if (historyStatus(data, 'hepb') !== 'done') {
        reasons.push(b('ยังไม่ทราบภูมิคุ้มกันไวรัสตับอักเสบบี', 'Hepatitis B immunity not known yet'));
      }
      add(getCarePackage('PKG-STU'), reasons);
    } else if (age >= 20 && age <= 39) {
      add(getCarePackage('PKG-2039'), [b('ตรวจสุขภาพประจำปีตามวัย (20–39 ปี)', 'Yearly check-up for your age (20–39)')]);
    } else if (age >= 40 && age <= 49) {
      const reasons = [b('ตรวจสุขภาพประจำปีตามวัย (40–49 ปี)', 'Yearly check-up for your age (40–49)')];
      if (data.familyHxDiabetes === 'yes') reasons.push(b('มีคนในครอบครัวเป็นเบาหวาน', 'Diabetes runs in your family'));
      if (data.smoking === 'current') reasons.push(b('สูบบุหรี่', 'You smoke'));
      add(getCarePackage('PKG-4049'), reasons);
    } else if (age >= 50) {
      const reasons = [b('ตรวจสุขภาพประจำปีตามวัย (50 ปีขึ้นไป)', 'Yearly check-up for your age (50+)')];
      if (age <= 70) reasons.push(b('อยู่ในช่วงอายุคัดกรองมะเร็งลำไส้ (50–70 ปี)', 'In the bowel-cancer screening age (50–70)'));
      add(getCarePackage('PKG-50UP'), reasons);
    }

    // PKG-60UP: older-adult check with the independence / memory / mood assessment.
    if (age >= 60) {
      const reasons = [b('อายุ 60 ปีขึ้นไป — ประเมินกิจวัตรประจำวัน ความจำ และการหกล้มปีละครั้ง', 'Age 60+ – yearly check of daily activities, memory and falls')];
      if (hasDmHt && data.dmHtFollowup6m === 'no') {
        reasons.push(b('มีเบาหวาน/ความดันแต่ยังไม่ได้ติดตามกับแพทย์', 'Diabetes / BP without a recent doctor follow-up'));
      }
      add(getCarePackage('PKG-60UP'), reasons);
    }

    // PKG-WOMEN: cervix 30-59 (NHSO: 30+ within the 25-59 group, every 5 years) not screened recently; breast 40+ as advised by a doctor.
    if (data.sex === 'female' && data.pregnant !== 'yes') {
      const reasons: Bi[] = [];
      if (age >= 30 && age <= 59 && historyStatus(data, 'cervical_cancer') !== 'done') {
        reasons.push(b('ผู้หญิงอายุ 30–59 ปีที่ยังไม่ได้ตรวจมะเร็งปากมดลูกใน 5 ปี', 'Woman aged 30–59 without a cervical screen in the last 5 years'));
      }
      if (reasons.length > 0 && factory && (industries.includes('textile_leather') || industries.includes('electronics'))) {
        reasons.push(b('ทำงานโรงงานกลุ่มที่มีพนักงานหญิงมาก (ตัดเย็บ/อิเล็กทรอนิกส์)', 'Works in a factory group with many women (garments / electronics)'));
      }
      add(getCarePackage('PKG-WOMEN'), reasons);
    }

    // PKG-NCD: 35+ without a diabetes/BP diagnosis and with a reason to screen.
    if (age >= 35 && !hasDmHt) {
      const reasons: Bi[] = [];
      if (planKeys.has('fbs') || planKeys.has('bp')) {
        reasons.push(b('อายุ 35 ปีขึ้นไปและยังไม่มีผลน้ำตาล/ความดันล่าสุด', 'Age 35+ with no recent blood sugar / BP result'));
      }
      if (data.familyHxDiabetes === 'yes') reasons.push(b('มีคนในครอบครัวเป็นเบาหวาน', 'Diabetes runs in your family'));
      if (bmi != null && bmi >= 25) reasons.push(b('น้ำหนักเกินเกณฑ์ (BMI 25 ขึ้นไป)', 'Above healthy weight (BMI 25+)'));
      add(getCarePackage('PKG-NCD'), reasons);
    }
  }

  // ---- B: medical certificates ----
  if (certs.includes('driving_license')) {
    add(getCarePackage('CERT-DL'), [b('ต้องใช้ใบรับรองแพทย์เพื่อทำ/ต่อใบขับขี่', 'You need a certificate for a driving licence')]);
  }
  const preEmployment = certs.includes('job') && (contract || factory);
  if (preEmployment) {
    add(getCarePackage('PRE-EMP'), [b('เริ่มงานใหม่กับสถานประกอบการ — ตรวจครั้งแรกภายใน 30 วัน', 'Starting a new job with an employer – first check within 30 days')]);
  }
  if (certs.includes('study') || (certs.includes('job') && !preEmployment)) {
    add(getCarePackage('CERT-5'), [b('ต้องใช้ใบรับรองแพทย์ 5 โรคเพื่อสมัครเรียน/สมัครงาน', 'You need a 5-disease certificate for study or a job')]);
  }

  // ---- C: factory workers (OCC-BASE + the module of each industry) ----
  if (factory || contract) {
    const risk = data.occRiskLevelEmployer;
    const frequency =
      risk === 'very_high'
        ? b('นายจ้างประเมินความเสี่ยงสูงมาก — ตรวจทุก 3 เดือน', 'Employer rates the risk very high – check every 3 months')
        : risk === 'high'
          ? b('นายจ้างประเมินความเสี่ยงสูง — ตรวจทุก 6 เดือน', 'Employer rates the risk high – check every 6 months')
          : null;
    if (industries.length === 0) {
      const reasons = [b('ทำงานในโรงงาน/สถานประกอบการคู่สัญญา — ตรวจประจำปี', 'Works in a factory / contract workplace – yearly check')];
      if (frequency) reasons.push(frequency);
      add(getCarePackage('OCC-BASE'), reasons);
    }
    for (const industry of industries) {
      const pkg = occupationPackage(industry);
      const reasons = [b('ทำงานโรงงานกลุ่มนี้ — ตรวจพื้นฐานและตรวจตามสิ่งคุกคามของงาน', 'Works in this factory group – basic check plus tests for its work hazards')];
      if (frequency) reasons.push(frequency);
      add(pkg, reasons);
    }
  }

  // ---- D: vaccine packages ----
  if (contract && historyStatus(data, 'influenza') !== 'done') {
    add(getCarePackage('VAC-ORG-FLU'), [b('ฉีดผ่านองค์กรคู่สัญญา ปีละครั้งก่อนฤดูฝน', 'Given through your contract employer, yearly before the rainy season')]);
  }
  if (
    (industries.includes('can_food_beverage') || industries.includes('recycling_waste')) &&
    historyStatus(data, 'hepb') !== 'done'
  ) {
    add(getCarePackage('VAC-ORG-HEP'), [b('ทำงานสัมผัสอาหารหรือของเสีย — ตรวจภูมิก่อน แล้วฉีดเฉพาะเมื่อไม่มีภูมิ', 'Handles food or waste – immunity test first, vaccine only if not immune')]);
  }
  if (
    industries.some((i) => i === 'metal' || i === 'recycling_waste' || i === 'wood_furniture') &&
    historyStatus(data, 'td_tdap') !== 'done'
  ) {
    add(getCarePackage('VAC-INJ'), [b('งานเสี่ยงบาดแผลและยังไม่ได้ฉีดกระตุ้นใน 10 ปี', 'Work with injury risk and no booster in the last 10 years')]);
  }
  const elderDue =
    historyStatus(data, 'pneumococcal') !== 'done' || historyStatus(data, 'shingles') !== 'done';
  if (elderDue && (age >= 65 || (age >= 50 && chronic.length > 0))) {
    add(getCarePackage('VAC-ELDER'), [
      age >= 65
        ? b('อายุ 65 ปีขึ้นไป — วัคซีนปอดอักเสบ งูสวัด และไข้หวัดใหญ่', 'Age 65+ – pneumonia, shingles and influenza vaccines')
        : b('อายุ 50 ปีขึ้นไปและมีโรคประจำตัว', 'Age 50+ with a long-term condition'),
    ]);
  }

  return out;
}
