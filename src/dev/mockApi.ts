// DEVELOPMENT ONLY. Answers the Screening API in the browser so the patient and
// admin apps can be tried before the real backend exists (VITE_USE_MOCK_API=true
// with `npm run dev`). It is loaded only behind `import.meta.env.DEV`, so it is
// never part of a production build.
//
// It follows docs/api/openapi.yaml and doubles as a reference of what the real
// backend computes (dashboard counts, flags, exports). Data lives in this
// browser's localStorage under `kmch.dev.mockdb`.

import { FLAG_DEFINITIONS, FLAG_GROUP_LABELS, FORM_VERSION, scoreScreening, toCamel, toSnake } from '../engine';
import { getCarePackage } from '../data/carePackages';
import { PATIENT_PRESETS } from './fixtures';
import type { ScreeningFormData } from '../types/screening';
import type {
  AdminFlagRow,
  BookingHandoffRequest,
  CountRow,
  DashboardData,
  FlagRecord,
  ScreeningDraft,
  ScreeningRecord,
  SubmitScreeningRequest,
} from '../api/types';

interface Handoff {
  handoffId: string;
  token: string;
  screeningId: string;
  packageCode: string;
  status: 'pending' | 'booked' | 'cancelled';
  createdAt: string;
}

interface Db {
  screenings: ScreeningRecord[];
  drafts: Record<string, ScreeningDraft>;
  handoffs: Handoff[];
}

const KEY = 'kmch.dev.mockdb';
const PATIENT_TOKEN = 'dev-token';
const PATIENT_ID = 'U-dev-0001';
const ADMIN_TOKEN = 'dev-admin-token';
/** Seeds the flag_routes table: what the hospital would set. */
const FLAG_ROUTES: Record<string, string> = Object.fromEntries(
  Object.values(FLAG_DEFINITIONS).map((d) => [d.code, d.suggestedRoute.th]),
);

const uid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;

function load(): Db {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Db;
  } catch {
    // fall through to a new database
  }
  const db: Db = { screenings: seed(), drafts: {}, handoffs: [] };
  save(db);
  return db;
}

function save(db: Db) {
  localStorage.setItem(KEY, JSON.stringify(db));
}

function score(req: SubmitScreeningRequest, lineUserId: string, submittedAt: string): ScreeningRecord {
  const out = scoreScreening({ pathway: req.pathway, targetedModule: req.targetedModule, answers: req.answers });
  const flags: FlagRecord[] = out.flags.map((f) => ({
    flagId: uid('flg'),
    flagCode: f.flagCode,
    flagGroup: f.flagGroup,
    foundTh: f.foundTh,
    recommendedActionTh: f.recommendedActionTh,
    routedTo: FLAG_ROUTES[f.flagCode] ?? null,
    createdAt: submittedAt,
  }));
  return {
    screeningId: uid('scr'),
    lineUserId,
    submittedAt,
    formVersion: req.formVersion,
    ruleVersion: out.ruleVersion,
    pathway: req.pathway,
    targetedModule: req.targetedModule,
    answers: req.answers,
    carePlan: out.carePlan,
    flags,
    recommendedPackageCodes: out.recommendedPackageCodes,
  };
}

/** Sample screenings for the admin pages: every fixture once or twice over the last 3 weeks. */
function seed(): ScreeningRecord[] {
  const out: ScreeningRecord[] = [];
  const now = Date.now();
  const employers = ['บริษัท ตัวอย่าง จำกัด', 'บริษัท ทดสอบการผลิต จำกัด'];
  PATIENT_PRESETS.forEach((p, i) => {
    for (let k = 0; k < 1 + (i % 2); k++) {
      const at = new Date(now - ((i * 7 + k * 5) % 21) * 86400000 - (i % 9) * 3600000).toISOString();
      const answers: ScreeningFormData = {
        ...p.data,
        employerName: p.data.throughContract === 'yes' ? employers[i % 2] : '',
      };
      out.push(
        score(
          {
            formVersion: FORM_VERSION,
            pathway: 'whole',
            targetedModule: null,
            personType: answers.personType,
            arrivalRoute: answers.throughContract === 'yes' ? 'employer' : 'self',
            employerName: answers.employerName || null,
            answers,
          },
          `U-seed-${i}-${k}`,
          at,
        ),
      );
    }
  });
  return out;
}

type Res = { status: number; body?: unknown; blob?: Blob; filename?: string };
const ok = (body: unknown, status = 200): Res => ({ status, body: toSnake(body) });
const fail = (status: number, code: string, message: string): Res => ({ status, body: { error: { code, message } } });

function inRange(iso: string, q: URLSearchParams) {
  const d = iso.slice(0, 10);
  return (!q.get('from') || d >= q.get('from')!) && (!q.get('to') || d <= q.get('to')!);
}

function count(values: Array<string | null | undefined>, label: (k: string) => string): CountRow[] {
  const m = new Map<string, number>();
  for (const v of values) if (v) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m.entries()].map(([key, n]) => ({ key, label: label(key), count: n })).sort((a, b) => b.count - a.count);
}

const PERSON: Record<string, string> = { student: 'นักศึกษา สจล.', staff: 'บุคลากร สจล.', general: 'บุคคลทั่วไป' };
const ROUTE: Record<string, string> = { self: 'มาด้วยตนเอง', employer: 'มาตามสัญญานายจ้าง/คู่สัญญา' };

function dashboard(db: Db, q: URLSearchParams): DashboardData {
  const list = db.screenings.filter((s) => inRange(s.submittedAt, q));
  const byDay = new Map<string, number>();
  for (const s of list) byDay.set(s.submittedAt.slice(0, 10), (byDay.get(s.submittedAt.slice(0, 10)) ?? 0) + 1);
  const domains = new Map<string, { label: string; normal: number; watch: number; act: number }>();
  for (const s of list) {
    const out = scoreScreening({ pathway: s.pathway, targetedModule: s.targetedModule, answers: s.answers });
    for (const r of out.domainResults) {
      if (r.domain === 'overall' || r.tone === 'info') continue;
      const d = domains.get(r.domain) ?? { label: r.labelTh, normal: 0, watch: 0, act: 0 };
      if (r.tone === 'good') d.normal++;
      else if (r.tone === 'watch') d.watch++;
      else d.act++;
      domains.set(r.domain, d);
    }
  }
  const flags = list.flatMap((s) => s.flags);
  const ids = new Set(list.map((s) => s.screeningId));
  const handoffs = db.handoffs.filter((h) => ids.has(h.screeningId));
  const codes = ['PKG-U30', 'PKG-2039', 'PKG-4049', 'PKG-50UP'];
  return {
    from: q.get('from') ?? '',
    to: q.get('to') ?? '',
    totalScreenings: list.length,
    screeningsByDay: [...byDay.entries()].sort().map(([date, n]) => ({ date, count: n })),
    byPersonType: count(list.map((s) => s.answers.personType), (k) => PERSON[k] ?? k),
    byArrivalRoute: count(
      list.map((s) => (s.answers.throughContract === 'yes' ? 'employer' : s.answers.throughContract === 'no' ? 'self' : null)),
      (k) => ROUTE[k] ?? k,
    ),
    topEmployers: count(list.map((s) => s.answers.employerName.trim() || null), (k) => k).slice(0, 5),
    domainResults: [...domains.entries()].map(([domain, d]) => ({ domain, ...d })),
    flagsByGroup: count(flags.map((f) => f.flagGroup), (k) => FLAG_GROUP_LABELS[k as 'chronic']?.th ?? k),
    flagsByRoute: count(flags.map((f) => f.routedTo ?? 'ยังไม่กำหนด'), (k) => k),
    packages: codes.map((code) => ({
      packageCode: code,
      label: getCarePackage(code).nameTh,
      recommended: list.filter((s) => s.recommendedPackageCodes.includes(code)).length,
      handoffs: handoffs.filter((h) => h.packageCode === code).length,
      booked: handoffs.filter((h) => h.packageCode === code && h.status === 'booked').length,
    })),
  };
}

function flagRows(db: Db, q: URLSearchParams): AdminFlagRow[] {
  const group = q.get('group');
  return db.screenings
    .filter((s) => inRange(s.submittedAt, q))
    .flatMap((s) =>
      s.flags.map((f) => ({
        ...f,
        screeningId: s.screeningId,
        submittedAt: s.submittedAt,
        ageYears: s.answers.ageYears,
        sex: s.answers.sex,
      })),
    )
    .filter((f) => !group || f.flagGroup === group)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
}

function csv(rows: Array<Array<string | number | null>>): Blob {
  const esc = (v: string | number | null) => {
    const s = v == null ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  // BOM so Excel opens Thai text correctly.
  return new Blob(['\uFEFF' + rows.map((r) => r.map(esc).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
}

function exportFile(db: Db, kind: string, q: URLSearchParams): Res {
  // The mock always returns CSV; the real backend also offers XLSX (format=xlsx).
  const range = `${q.get('from') ?? ''}_${q.get('to') ?? ''}`;
  if (kind === 'flags') {
    const rows = flagRows(db, q);
    return {
      status: 200,
      blob: csv([
        ['submitted_at', 'screening_id', 'age_years', 'sex', 'flag_group', 'flag_code', 'found', 'recommended_action', 'routed_to'],
        ...rows.map((r) => [r.submittedAt, r.screeningId, r.ageYears, r.sex, r.flagGroup, r.flagCode, r.foundTh, r.recommendedActionTh, r.routedTo]),
      ]),
      filename: `kmch-screening-flags-${range}.csv`,
    };
  }
  const d = dashboard(db, q);
  const rows: Array<Array<string | number | null>> = [['section', 'key', 'label', 'value_1', 'value_2', 'value_3']];
  rows.push(['total', 'screenings', 'จำนวนการคัดกรอง', d.totalScreenings, null, null]);
  d.screeningsByDay.forEach((r) => rows.push(['by_day', r.date, r.date, r.count, null, null]));
  d.byPersonType.forEach((r) => rows.push(['person_type', r.key, r.label, r.count, null, null]));
  d.byArrivalRoute.forEach((r) => rows.push(['arrival_route', r.key, r.label, r.count, null, null]));
  d.topEmployers.forEach((r) => rows.push(['employer', r.key, r.label, r.count, null, null]));
  d.domainResults.forEach((r) => rows.push(['domain (normal/watch/act)', r.domain, r.label, r.normal, r.watch, r.act]));
  d.flagsByGroup.forEach((r) => rows.push(['flag_group', r.key, r.label, r.count, null, null]));
  d.flagsByRoute.forEach((r) => rows.push(['flag_route', r.key, r.label, r.count, null, null]));
  d.packages.forEach((r) => rows.push(['package (recommended/handoffs/booked)', r.packageCode, r.label, r.recommended, r.handoffs, r.booked]));
  return { status: 200, blob: csv(rows), filename: `kmch-screening-summary-${range}.csv` };
}

export async function mockFetch(method: string, fullPath: string, token: string | null, body: unknown): Promise<Res> {
  await new Promise((r) => setTimeout(r, 250));
  const db = load();
  const [path, qs] = fullPath.split('?');
  const q = new URLSearchParams(qs ?? '');
  const parts = path.split('/').filter(Boolean);

  // ---- admin ----
  if (path === '/admin/auth/login' && method === 'POST') {
    const b = toCamel<{ username?: string; password?: string }>(body);
    if (!b.username || !b.password) return fail(401, 'invalid_credentials', 'Wrong username or password');
    return ok({
      accessToken: ADMIN_TOKEN,
      expiresAt: new Date(Date.now() + 8 * 3600000).toISOString(),
      staff: { displayName: b.username },
    });
  }
  if (parts[0] === 'admin') {
    if (token !== ADMIN_TOKEN) return fail(401, 'unauthorized', 'Sign in again');
    if (path === '/admin/dashboard') return ok(dashboard(db, q));
    if (path === '/admin/flags') {
      const items = flagRows(db, q);
      return ok({ items, countsByGroup: count(flagRows(db, new URLSearchParams({ from: q.get('from') ?? '', to: q.get('to') ?? '' })).map((f) => f.flagGroup), (k) => FLAG_GROUP_LABELS[k as 'chronic']?.th ?? k) });
    }
    if (parts[1] === 'screenings' && parts[2]) {
      const s = db.screenings.find((x) => x.screeningId === decodeURIComponent(parts[2]));
      return s ? ok(s) : fail(404, 'not_found', 'Screening not found');
    }
    if (parts[1] === 'exports' && parts[2]) return exportFile(db, parts[2], q);
    return fail(404, 'not_found', path);
  }

  // ---- patient (LINE) ----
  if (token !== PATIENT_TOKEN) return fail(401, 'unauthorized', 'LINE sign-in required');
  const me = PATIENT_ID;
  if (path === '/screenings' && method === 'POST') {
    const req = toCamel<SubmitScreeningRequest>(body);
    const rec = score(req, me, new Date().toISOString());
    db.screenings.push(rec);
    delete db.drafts[me];
    save(db);
    return ok(rec, 201);
  }
  if (path === '/me/screenings') return ok({ items: db.screenings.filter((s) => s.lineUserId === me) });
  if (parts[0] === 'me' && parts[1] === 'screenings' && parts[2]) {
    const s = db.screenings.find((x) => x.screeningId === decodeURIComponent(parts[2]) && x.lineUserId === me);
    return s ? ok(s) : fail(404, 'not_found', 'Screening not found');
  }
  if (path === '/me/screening-draft') {
    if (method === 'GET') return db.drafts[me] ? ok(db.drafts[me]) : { status: 204 };
    if (method === 'PUT') {
      db.drafts[me] = toCamel<ScreeningDraft>(body);
      save(db);
      return { status: 204 };
    }
    if (method === 'DELETE') {
      delete db.drafts[me];
      save(db);
      return { status: 204 };
    }
  }
  if (path === '/booking-handoffs' && method === 'POST') {
    const req = toCamel<BookingHandoffRequest>(body);
    if (!['PKG-U30', 'PKG-2039', 'PKG-4049', 'PKG-50UP'].includes(req.packageCode)) {
      return fail(422, 'package_not_bookable', 'This package cannot be booked online');
    }
    const h: Handoff = {
      handoffId: uid('bh'),
      token: uid('tok'),
      screeningId: req.screeningId,
      packageCode: req.packageCode,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    db.handoffs.push(h);
    save(db);
    return ok(
      {
        handoffId: h.handoffId,
        // The real link is the booking system's page (BOOKING_SYSTEM_URL on the backend).
        redirectUrl: `${window.location.origin}/?dev_booking_handoff=${h.token}&package=${h.packageCode}`,
        expiresAt: new Date(Date.now() + 15 * 60000).toISOString(),
      },
      201,
    );
  }
  return fail(404, 'not_found', path);
}
