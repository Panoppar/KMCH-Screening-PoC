// Admin app calls. The bearer token comes from POST /admin/auth/login and is kept
// in sessionStorage only (closing the browser signs the staff member out).

import { ApiError, send } from './client';
import type {
  AdminFlagList,
  AdminSession,
  DashboardData,
  ExportFormat,
  ExportKind,
  ScreeningRecord,
} from './types';

const KEY = 'kmch.admin.session';

export function loadAdminSession(): AdminSession | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    const s = raw ? (JSON.parse(raw) as AdminSession) : null;
    return s && new Date(s.expiresAt) > new Date() ? s : null;
  } catch {
    return null;
  }
}

function storeSession(s: AdminSession | null) {
  try {
    if (s) sessionStorage.setItem(KEY, JSON.stringify(s));
    else sessionStorage.removeItem(KEY);
  } catch {
    // sessionStorage blocked: the session lives for this page only
  }
}

const tok = () => loadAdminSession()?.accessToken ?? null;

export interface Range {
  from: string; // YYYY-MM-DD
  to: string;
}

const q = (params: Record<string, string | undefined>) =>
  '?' +
  Object.entries(params)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}=${encodeURIComponent(v!)}`)
    .join('&');

export const adminApi = {
  async login(username: string, password: string): Promise<AdminSession> {
    const s = (await send('POST', '/admin/auth/login', () => null, { username, password })).body as AdminSession;
    storeSession(s);
    return s;
  },

  logout() {
    storeSession(null);
  },

  async dashboard(range: Range): Promise<DashboardData> {
    return (await send('GET', `/admin/dashboard${q({ ...range })}`, tok)).body as DashboardData;
  },

  async flags(range: Range, group?: string): Promise<AdminFlagList> {
    return (await send('GET', `/admin/flags${q({ ...range, group })}`, tok)).body as AdminFlagList;
  },

  async screening(screeningId: string): Promise<ScreeningRecord> {
    return (await send('GET', `/admin/screenings/${encodeURIComponent(screeningId)}`, tok)).body as ScreeningRecord;
  },

  /** Downloads the export file in the browser. */
  async download(kind: ExportKind, range: Range, format: ExportFormat, group?: string): Promise<void> {
    const res = await send('GET', `/admin/exports/${kind}${q({ ...range, format, group })}`, tok);
    if (!res.blob) throw new ApiError(500, 'no_file', 'The server did not return a file');
    const url = URL.createObjectURL(res.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = res.filename ?? `kmch-screening-${kind}-${range.from}_${range.to}.${format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
};
