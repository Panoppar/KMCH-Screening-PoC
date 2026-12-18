// Display Spec v0.2 steps S8-S12: turns the rule engine's plan items into what
// a service user reads - what to do, why, where, when and what it costs - with
// the hospital's own service list (Excel "ราคา KMCH") as the source of names,
// places and prices. Never exposes scores, colours, levels or rule codes (D2).

import { getKmchService } from '../data/kmchServiceSheet';
import {
  CARD_FIXED_TITLE,
  CARD_ORDER,
  PLAN_ITEMS,
  SCHEME_LABELS,
  type Availability,
  type Bi,
  type CardKey,
  type PlanItemDef,
} from '../data/planItems';
import { RULE_PRIORITY, RULE_TEXT } from '../data/ruleText';
import type {
  CarePlan,
  CarePlanItem,
  CoverageScheme,
  ScreeningFormData,
  TimeWindowCode,
} from '../types/screening';
import { TIME_WINDOW_ORDER } from '../types/screening';
import { computeBmi } from './calculations';
import { isFluRiskGroup } from './eligibility';
import { recommendPackages } from './packageRecommendation';

export type CostKind = 'free' | 'free_program' | 'scheme' | 'price' | 'ask' | 'none';

export interface DisplayRow {
  key: string;
  name: Bi;
  availability: Availability;
  where: Bi;
  cost: Bi;
  costKind: CostKind;
  price: number | null;
  tip?: Bi;
  secondTier?: Bi;
  /** Service-sheet rows behind it (staff view). */
  kmchRefs: string[];
  svCode: string;
  triggeredBy: string[];
  timeWindow: TimeWindowCode;
  sensitive: boolean;
}

export interface DisplayCard {
  id: string;
  cardKey: CardKey;
  window: TimeWindowCode;
  title: Bi;
  reasons: Bi[];
  rows: DisplayRow[];
  /** Wording that must stay neutral in push notifications (D10). */
  sensitive: boolean;
}

export interface DisplayGroup {
  window: TimeWindowCode;
  cards: DisplayCard[];
}

export interface PackageDisplay {
  code: string;
  name: Bi;
  price: number | null;
  /** Price is the workbook's draft (ราคาเสนอ), not yet a KMCH price. */
  priceDraft: boolean;
  frequency: Bi;
  /** Why this package fits the person. */
  reasons: Bi[];
  /** Programme items the plan already asks for. */
  overlaps: Bi[];
  /** Up to six extra items; `moreExtras` = there are more (ฯลฯ). */
  extras: Bi[];
  moreExtras: boolean;
}

/** Caregiver-side card about an older person (path A). Outside the plan's time windows (P3). */
export interface ElderDisplay {
  id: string;
  kind: 'memory_check' | 'none' | 'incomplete';
  title: Bi;
  reasons: Bi[];
  rows: DisplayRow[];
  notes: Bi[];
}

export interface CarePlanDisplay {
  groups: DisplayGroup[];
  elder: ElderDisplay[];
  advice: Array<{ key: string; text: Bi }>;
  /** Optional packages, most relevant first (empty = none to offer). */
  packages: PackageDisplay[];
  /** Cards due within 6 months / routine cards, for the headline. */
  soonCount: number;
  routineCount: number;
  soonestWindow: TimeWindowCode | null;
  hasToday: boolean;
  isEmpty: boolean;
}

export interface DisplayOptions {
  today?: Date;
  /** Whole-health pathway shows the optional programme; targeted pathways do not. */
  showPackage?: boolean;
}

// ---------- S9: where ----------

/** Clinic names for the service rows used by the plan (the sheet is Thai-only). */
const SERVICE_EN: Record<string, string> = {
  'CLN-01': 'Endoscopy & Gastroenterology Center',
  'CLN-02': 'Brain & Headache Center',
  'CLN-04': 'Internal Medicine & Hematology Clinic',
  'CLN-05': 'Cardiology Center',
  'CLN-06': 'Rehabilitation Medicine Clinic',
  'CLN-07': 'Physiotherapy Clinic',
  'CLN-08': 'Psychological Counseling Center',
  'CLN-09': 'Dental Clinic',
  'CLN-10': 'Pediatrics & Allergy Clinic',
  'CLN-11': 'Lung & Sleep Center',
  'CLN-12': 'Kidney Clinic',
  'CLN-13': 'Obstetrics & Gynecology Clinic',
  'CLN-14': 'Psychiatry Clinic',
  'CLN-15': 'Memory Clinic',
};

/** Where a non-clinic service is delivered: the sheet only gives a category. */
const CATEGORY_WHERE: Record<string, Bi> = {
  'วัคซีน': { th: 'บริการวัคซีน KMCH', en: 'KMCH vaccination service' },
  'รังสีวิทยาและภาพวินิจฉัย': { th: 'แผนกรังสีวิทยาและภาพวินิจฉัย KMCH', en: 'KMCH Radiology' },
};

function serviceWhere(serviceIds: string[]): Bi {
  const rows = serviceIds.map((id) => getKmchService(id)).filter((r) => r != null);
  if (rows.length === 0) return { th: 'โรงพยาบาล KMCH', en: 'KMCH hospital' };
  if (rows.every((r) => r.id.startsWith('CLN-'))) {
    return {
      th: `${rows.map((r) => r.nameTh).join(' / ')} KMCH`,
      en: `KMCH ${rows.map((r) => SERVICE_EN[r.id] ?? r.nameTh).join(' / ')}`,
    };
  }
  return CATEGORY_WHERE[rows[0].category] ?? { th: 'โรงพยาบาล KMCH', en: 'KMCH hospital' };
}

function resolveWhere(def: PlanItemDef): Bi {
  switch (def.availability) {
    case 'station':
      return def.where ?? { th: 'จุดคัดกรองเมื่อมาโรงพยาบาล', en: 'Screening point when you visit' };
    case 'referral':
      if (def.freeOfCharge) return def.referralTo ?? { th: 'หน่วยงานภายนอก', en: 'External service' };
      return {
        th: `ส่งต่อ ${def.referralTo?.th ?? 'หน่วยบริการใกล้บ้าน'} — เจ้าหน้าที่จะประสานให้`,
        en: `Referral to ${def.referralTo?.en ?? 'a service near you'} – staff will arrange it`,
      };
    case 'unconfirmed':
      return {
        th: 'โรงพยาบาลกำลังตรวจสอบสถานที่ให้บริการ — แพทย์จะแจ้งในวันนัด',
        en: 'The hospital is confirming where this is offered – your doctor will tell you at your visit',
      };
    case 'package_only':
      return {
        th: 'ตรวจได้ในโปรแกรมตรวจสุขภาพ — สอบถามการตรวจแยกที่จุดลงทะเบียน',
        en: 'Available within the health check programmes – ask at registration about a separate test',
      };
    default:
      return def.where ?? serviceWhere(def.serviceIds ?? []);
  }
}

// ---------- S10: cost ----------

/** Schemes for which KMCH is confirmed as a service unit (open question Q6). */
const KMCH_IS_PROVIDER: Partial<Record<CoverageScheme, boolean>> = {};

const baht = (n: number): Bi => ({
  th: `${n.toLocaleString('th-TH')} บาท`,
  en: `${n.toLocaleString('en-US')} baht`,
});

function sheetPrice(ids: string[], data: ScreeningFormData): number | null {
  let total = 0;
  for (const id of ids) {
    // Student price for the influenza vaccine (sheet row VAC-03).
    const effectiveId = id === 'VAC-04' && data.personType === 'student' ? 'VAC-03' : id;
    const price = getKmchService(effectiveId)?.price;
    if (price == null) return null;
    total += price;
  }
  return total;
}

function inFluCampaign(today: Date): boolean {
  const month = today.getMonth(); // 0-based; May..Aug
  return month >= 4 && month <= 7;
}

interface CostContext {
  data: ScreeningFormData;
  today: Date;
  hasChronic: boolean;
  fluEligible: boolean;
}

function resolveCost(
  def: PlanItemDef,
  ctx: CostContext,
): { cost: Bi; kind: CostKind; price: number | null } {
  const price = def.serviceIds ? sheetPrice(def.serviceIds, ctx.data) : null;

  if (def.sameVisitAs) {
    return {
      cost: { th: 'รวมในการพบแพทย์ครั้งเดียวกัน', en: 'Part of the same doctor visit' },
      kind: 'none',
      price: null,
    };
  }
  if (def.freeOfCharge) {
    const cost =
      def.availability === 'referral'
        ? { th: 'โทรฟรี', en: 'Free call' }
        : { th: 'ไม่มีค่าใช้จ่าย', en: 'No charge' };
    return { cost, kind: 'free', price: 0 };
  }
  if (def.availability === 'station') {
    return { cost: { th: '', en: '' }, kind: 'none', price: null };
  }

  // 1. Free programme (influenza campaign, 7 risk groups)
  if (def.freeProgram === 'flu' && ctx.fluEligible) {
    const window = { th: '1 พ.ค.–31 ส.ค.', en: '1 May–31 Aug' };
    if (inFluCampaign(ctx.today)) {
      return {
        cost: { th: `ฟรี ช่วงรณรงค์ ${window.th} (กลุ่มเสี่ยง)`, en: `Free during the campaign, ${window.en} (at-risk group)` },
        kind: 'free_program',
        price,
      };
    }
    const base = price != null ? baht(price) : { th: '', en: '' };
    return {
      cost: {
        th: `${base.th} · ฟรีสำหรับกลุ่มเสี่ยง ช่วงรณรงค์ ${window.th}`,
        en: `${base.en} · free for at-risk groups during the campaign, ${window.en}`,
      },
      kind: 'free_program',
      price,
    };
  }

  // 2-3. Treatment scheme
  // A person can hold several schemes; every one that covers this item is named,
  // and which one to use is settled at registration, not by the system.
  const coveringSchemes = def.schemeCovered && (!def.schemeCovered.onlyIfChronic || ctx.hasChronic)
    ? ctx.data.coverageSchemes.filter((s) => def.schemeCovered!.schemes.includes(s))
    : [];
  if (coveringSchemes.length) {
    const name = {
      th: coveringSchemes.map((s) => SCHEME_LABELS[s].th).join(' / '),
      en: coveringSchemes.map((s) => SCHEME_LABELS[s].en).join(' / '),
    };
    if (coveringSchemes.length === 1 && KMCH_IS_PROVIDER[coveringSchemes[0]]) {
      return { cost: { th: `ใช้สิทธิ ${name.th} ได้`, en: `Covered by ${name.en}` }, kind: 'scheme', price };
    }
    return {
      cost: {
        th: `ใช้สิทธิ ${name.th} ได้ — ตรวจสอบที่จุดลงทะเบียน`,
        en: `May be covered by ${name.en} – check at registration`,
      },
      kind: 'scheme',
      price,
    };
  }

  // 4. Self-pay price
  if (def.priceText) return { cost: def.priceText, kind: 'price', price };
  if (price != null && price > 0) return { cost: baht(price), kind: 'price', price };

  if (def.availability === 'referral') {
    return {
      cost: { th: 'สอบถามค่าใช้จ่ายที่หน่วยบริการปลายทาง', en: 'Ask the receiving service about costs' },
      kind: 'ask',
      price: null,
    };
  }
  // 5. Unknown
  return {
    cost: { th: 'สอบถามค่าใช้จ่ายที่โรงพยาบาล', en: 'Ask the hospital about the cost' },
    kind: 'ask',
    price: null,
  };
}

// ---------- S12: wording ----------

const SELFCARE_NAMES: Record<string, Bi> = {
  insulin: { th: 'การฉีดอินซูลิน', en: 'insulin injections' },
  glucose_check: { th: 'การเจาะน้ำตาลปลายนิ้ว', en: 'fingerstick sugar checks' },
  bp_check: { th: 'การวัดความดัน', en: 'blood pressure checks' },
  wound_care: { th: 'การทำแผล', en: 'wound care' },
  tube_feeding: { th: 'การให้อาหารทางสาย', en: 'tube feeding' },
  other: { th: 'การดูแลตนเองที่บ้าน', en: 'care at home' },
};

function fill(text: Bi, values: { procedure?: Bi; age?: number | null }): Bi {
  const procedureTh = values.procedure?.th ?? 'การดูแลตนเองที่บ้าน';
  const procedureEn = values.procedure?.en ?? 'care at home';
  let th = text.th.replace('{procedure}', procedureTh);
  let en = text.en.replace('{procedure}', procedureEn);
  if (values.age == null) {
    th = th.replace('เด็กอายุ {age} ปี', 'เด็กที่คุณดูแล');
    en = en.replace('your {age}-year-old child', 'your child');
  } else {
    th = th.replace('{age}', String(values.age));
    en = en.replace('{age}', String(values.age));
  }
  return { th, en };
}

function buildRow(
  def: PlanItemDef,
  ctx: CostContext,
  svCode: string,
  triggeredBy: string[],
  timeWindow: TimeWindowCode,
): DisplayRow {
  const cost = resolveCost(def, ctx);
  return {
    key: def.key,
    name: def.name,
    availability: def.availability,
    where: resolveWhere(def),
    cost: cost.cost,
    costKind: cost.kind,
    price: cost.price,
    tip: def.tip,
    secondTier: def.secondTier,
    kmchRefs: def.serviceIds ?? [],
    svCode,
    triggeredBy,
    timeWindow,
    sensitive: Boolean(def.sensitive),
  };
}

function ruleRank(ruleId: string): number {
  const index = RULE_PRIORITY.indexOf(ruleId);
  return index === -1 ? RULE_PRIORITY.length : index;
}

const AVAILABILITY_RANK: Record<Availability, number> = {
  available: 0,
  station: 0,
  package_only: 1,
  referral: 2,
  unconfirmed: 3,
};

function fastest(windows: TimeWindowCode[]): TimeWindowCode {
  return windows.reduce((a, b) => (TIME_WINDOW_ORDER.indexOf(b) < TIME_WINDOW_ORDER.indexOf(a) ? b : a));
}

export function buildCarePlanDisplay(
  plan: CarePlan,
  data: ScreeningFormData,
  options: DisplayOptions = {},
): CarePlanDisplay {
  const today = options.today ?? new Date();
  const bmi = computeBmi(data.weightKg, data.heightCm);
  const ctx: CostContext = {
    data,
    today,
    hasChronic: data.chronicConditions.some((c) => c !== 'none' && c !== 'other'),
    fluEligible: isFluRiskGroup(data, bmi),
  };

  // S8/S9/S10: one row per plan item
  const rowsByItem = new Map<CarePlanItem, DisplayRow>();
  const adviceKeys: string[] = [];
  for (const item of plan.items) {
    const def = PLAN_ITEMS[item.key];
    if (!def) continue;
    if (def.kind === 'advice') {
      if (!adviceKeys.includes(item.key)) adviceKeys.push(item.key);
      continue;
    }
    rowsByItem.set(item, buildRow(def, ctx, item.svCode, item.triggeredBy, item.timeWindow));
  }

  // D3a: items of one card are shown together (one card per child for CR-C10-CHILD)
  const cardItems = new Map<string, { cardKey: CardKey; items: CarePlanItem[] }>();
  for (const item of plan.items) {
    const def = PLAN_ITEMS[item.key];
    if (!def || def.kind === 'advice') continue;
    const id = def.card === 'child' ? `child-${item.instance ?? '0'}` : def.card;
    const entry = cardItems.get(id) ?? { cardKey: def.card, items: [] };
    entry.items.push(item);
    cardItems.set(id, entry);
  }

  const cards: DisplayCard[] = [];
  for (const [id, { cardKey, items }] of cardItems) {
    const rows = items
      .map((i) => rowsByItem.get(i)!)
      .sort((a, b) => AVAILABILITY_RANK[a.availability] - AVAILABILITY_RANK[b.availability]);

    const rules = Array.from(new Set(items.flatMap((i) => i.triggeredBy))).sort(
      (a, b) => ruleRank(a) - ruleRank(b),
    );
    const primary = rules[0];
    const childAge = items.find((i) => i.param !== undefined)?.param ?? null;
    const procedure =
      data.selfcareTasks.filter((t) => t !== 'none').length > 0
        ? {
            th: data.selfcareTasks.filter((t) => t !== 'none').map((t) => SELFCARE_NAMES[t].th).join(' / '),
            en: data.selfcareTasks.filter((t) => t !== 'none').map((t) => SELFCARE_NAMES[t].en).join(' / '),
          }
        : undefined;

    const textFor = (ruleId: string) => {
      const base = RULE_TEXT[ruleId];
      const override = base?.cards?.[cardKey];
      return {
        action: override?.action ?? base?.action,
        reason: override?.reason ?? base?.reason,
        sensitive: Boolean(base?.sensitive),
      };
    };
    const primaryText = textFor(primary);
    const title = fill(
      CARD_FIXED_TITLE[cardKey] ?? primaryText.action ?? { th: 'บริการที่แนะนำ', en: 'Recommended service' },
      { procedure, age: childAge },
    );

    const reasons: Bi[] = [];
    for (const rule of rules) {
      const reason = textFor(rule).reason;
      if (reason && !reasons.some((r) => r.th === reason.th)) reasons.push(reason);
      if (reasons.length === 2) break;
    }

    cards.push({
      id,
      cardKey,
      window: fastest(rows.map((r) => r.timeWindow)),
      title,
      reasons,
      rows,
      sensitive: rows.some((r) => r.sensitive) || rules.some((r) => textFor(r).sensitive),
    });
  }

  // Q4 [P]: the pharmacist review is done on the doctor-visit day, so it is listed with that visit.
  const chronicCard = cards.find((c) => c.cardKey === 'chronic');
  const pharmCard = cards.find((c) => c.cardKey === 'pharm');
  if (chronicCard && pharmCard) {
    pharmCard.window = chronicCard.window;
    for (const row of pharmCard.rows) {
      if (row.availability === 'unconfirmed') {
        row.where = {
          th: 'ทำในวันพบแพทย์ (โรงพยาบาลกำลังตรวจสอบบริการเภสัชกรทบทวนยา)',
          en: 'On the day you see the doctor (the hospital is confirming the pharmacist service)',
        };
      }
    }
  }

  // D4: order by time window, then by clinical priority
  const cardRank = (c: DisplayCard) => CARD_ORDER.indexOf(c.cardKey);
  cards.sort(
    (a, b) =>
      TIME_WINDOW_ORDER.indexOf(a.window) - TIME_WINDOW_ORDER.indexOf(b.window) ||
      cardRank(a) - cardRank(b) ||
      a.id.localeCompare(b.id),
  );

  const groups: DisplayGroup[] = TIME_WINDOW_ORDER.map((window) => ({
    window,
    cards: cards.filter((c) => c.window === window),
  })).filter((g) => g.cards.length > 0);

  const advice = adviceKeys.map((key) => ({
    key,
    text: {
      th: `${PLAN_ITEMS[key].name.th} — ${PLAN_ITEMS[key].where?.th ?? ''}`.replace(/ — $/, ''),
      en: `${PLAN_ITEMS[key].name.en} — ${PLAN_ITEMS[key].where?.en ?? ''}`.replace(/ — $/, ''),
    },
  }));

  const hasToday = groups.some((g) => g.window === 'U4');
  const planKeys = new Set(plan.items.map((i) => i.key));
  const soonCards = cards.filter((c) => c.window !== 'U0');

  // S11: optional health-check packages (Service Packages Draft v0.2). Nothing is offered
  // next to a same-day item; the check-up programmes also wait while a doctor follows the person.
  const packages: PackageDisplay[] = [];
  if (options.showPackage !== false && !hasToday) {
    const checkupFits =
      (plan.c1Status === 'S0' || plan.c1Status === 'S1' || plan.c1Status === 'S2') &&
      data.dmHtFollowup6m !== 'yes';
    for (const { pkg, reasons } of recommendPackages(plan, data, checkupFits)) {
      const overlaps = pkg.includes.filter((c) => c.covers && planKeys.has(c.covers));
      const extras = pkg.includes.filter((c) => !(c.covers && planKeys.has(c.covers)));
      const sheetPrice = getKmchService(pkg.serviceId)?.price ?? null;
      packages.push({
        code: pkg.serviceId,
        name: { th: pkg.nameTh, en: pkg.nameEn },
        price: sheetPrice ?? pkg.draftPrice ?? null,
        priceDraft: sheetPrice == null && pkg.draftPrice != null,
        frequency: pkg.frequency,
        reasons,
        overlaps: overlaps.map((c) => c.name),
        extras: extras.slice(0, 6).map((c) => c.name),
        moreExtras: extras.length > 6,
      });
    }
  }

  // Path A: caregiver cards about the older person (outcome only, K5)
  const elder: ElderDisplay[] = [];
  for (const outcome of plan.elder) {
    const notes: Bi[] = [];
    if (outcome.infrequentContact) {
      notes.push({
        th: 'ผลอาจคลาดเคลื่อนเพราะพบกันไม่บ่อย',
        en: 'The result may be less accurate because you see each other rarely.',
      });
    }
    if (outcome.recommendation === 'memory_check') {
      const def = PLAN_ITEMS.elder_memory_check;
      notes.push({
        th: 'ชวนผู้สูงอายุลงทะเบียน LINE ของตนเองได้ หากต้องการมีแผนดูแลสุขภาพของตัวเอง',
        en: 'You can invite them to register on LINE themselves if they want a personal plan.',
      });
      elder.push({
        id: outcome.id,
        kind: 'memory_check',
        title: RULE_TEXT['CR-ELDER-1'].action,
        reasons: [RULE_TEXT['CR-ELDER-1'].reason],
        rows: [buildRow(def, ctx, def.sv, ['CR-ELDER-1'], 'U2')],
        notes,
      });
    } else if (outcome.recommendation === 'none') {
      elder.push({
        id: outcome.id,
        kind: 'none',
        title: { th: 'ขอบคุณที่ช่วยสังเกตผู้สูงอายุที่คุณดูแล', en: 'Thank you for looking out for the older person you care for' },
        reasons: [],
        rows: [],
        notes: [
          {
            th: 'หากสังเกตเห็นการเปลี่ยนแปลงเพิ่มเติม สามารถประเมินซ้ำได้ทุกเมื่อ',
            en: 'If you notice more changes, you can do the questions again at any time.',
          },
          ...notes,
        ],
      });
    } else if (outcome.recommendation === 'incomplete') {
      elder.push({
        id: outcome.id,
        kind: 'incomplete',
        title: { th: 'การประเมินผู้สูงอายุยังตอบไม่ครบ 8 ข้อ', en: 'The older-person questions are not fully answered' },
        reasons: [],
        rows: [],
        notes: [{ th: 'กรุณาย้อนกลับไปตอบให้ครบทุกข้อ', en: 'Please go back and answer every question.' }],
      });
    }
  }

  return {
    groups,
    elder,
    advice,
    packages,
    soonCount: soonCards.length,
    routineCount: cards.length - soonCards.length,
    soonestWindow: soonCards.length > 0 ? fastest(soonCards.map((c) => c.window)) : null,
    hasToday,
    isEmpty: cards.length === 0 && advice.length === 0 && elder.length === 0,
  };
}
