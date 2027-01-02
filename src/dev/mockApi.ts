// DEVELOPMENT ONLY. Answers the Screening API in the browser so the patient
// app can be tried before the real backend exists (VITE_USE_MOCK_API=true
// with `npm run dev`). It is loaded only behind `import.meta.env.DEV`, so it
// is never part of a production build.
//
// Follows the backend's docs/api/openapi.yaml (patient/booking paths only —
// the admin app and its endpoints are a separate project now). Data lives in
// this browser's localStorage under `kmch.dev.mockdb`.

import { FLAG_DEFINITIONS, FORM_VERSION, scoreScreening, toCamel, toSnake } from 'kmch-screening-engine';
import { BOOKABLE_PACKAGE_IDS } from 'kmch-screening-engine/data/carePackages';
import { PATIENT_PRESETS } from './fixtures';
import type {
  BookingHandoffRequest,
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

/** A few sample screenings for the one dev patient, so History/Results have something to show. */
function seed(): ScreeningRecord[] {
  const now = Date.now();
  return PATIENT_PRESETS.slice(0, 3).map((p, i) =>
    score(
      {
        formVersion: FORM_VERSION,
        pathway: 'whole',
        targetedModule: null,
        personType: p.data.personType,
        arrivalRoute: p.data.throughContract === 'yes' ? 'employer' : 'self',
        employerName: p.data.employerName || null,
        answers: p.data,
      },
      PATIENT_ID,
      new Date(now - i * 7 * 86400000).toISOString(),
    ),
  );
}

type Res = { status: number; body?: unknown };
const ok = (body: unknown, status = 200): Res => ({ status, body: toSnake(body) });
const fail = (status: number, code: string, message: string): Res => ({ status, body: { error: { code, message } } });

export async function mockFetch(method: string, fullPath: string, token: string | null, body: unknown): Promise<Res> {
  await new Promise((r) => setTimeout(r, 250));
  const db = load();
  const [path] = fullPath.split('?');
  const parts = path.split('/').filter(Boolean);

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
  if (path === '/satisfaction' && method === 'POST') {
    return { status: 204 };
  }
  if (path === '/booking-handoffs' && method === 'POST') {
    const req = toCamel<BookingHandoffRequest>(body);
    if (!BOOKABLE_PACKAGE_IDS.includes(req.packageCode)) {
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
