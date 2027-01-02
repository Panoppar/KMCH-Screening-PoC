// Who is using the patient app. The app runs inside LINE (LIFF): the person is
// identified by their LINE account, and every API call carries the LINE ID token
// so the backend can verify it with LINE.
//
// Needs VITE_LIFF_ID. Without it the app shows "open in LINE", except in
// development with VITE_USE_MOCK_API=true, where a test account is used.

import { config } from '../config';

export interface LineSession {
  userId: string;
  displayName: string;
  pictureUrl?: string;
  idToken: string;
}

export type LineState =
  | { status: 'ready'; session: LineSession }
  | { status: 'outside_line' }
  | { status: 'error'; message: string };

interface Liff {
  init(opts: { liffId: string }): Promise<void>;
  isLoggedIn(): boolean;
  login(opts?: { redirectUri?: string }): void;
  getIDToken(): string | null;
  getProfile(): Promise<{ userId: string; displayName: string; pictureUrl?: string }>;
  isInClient(): boolean;
  openWindow(opts: { url: string; external?: boolean }): void;
  closeWindow(): void;
}

declare global {
  interface Window {
    liff?: Liff;
  }
}

const LIFF_SDK = 'https://static.line-scdn.net/liff/edge/2/sdk.js';

let current: LineSession | null = null;

export function getIdToken(): string | null {
  return current?.idToken ?? null;
}

export function getLiff(): Liff | null {
  return window.liff ?? null;
}

function loadSdk(): Promise<Liff> {
  if (window.liff) return Promise.resolve(window.liff);
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = LIFF_SDK;
    s.async = true;
    s.onload = () => (window.liff ? resolve(window.liff) : reject(new Error('LIFF SDK did not load')));
    s.onerror = () => reject(new Error('LIFF SDK did not load'));
    document.head.appendChild(s);
  });
}

export async function initLine(): Promise<LineState> {
  // Dev/test only: skip LIFF entirely and go straight to the app, sending a fixed
  // bearer token the backend's own LINE_AUTH_DEV_BYPASS accepts as the user id
  // directly (see docker-compose.yml). Takes priority over VITE_LIFF_ID so it also
  // works for testing against the real backend, not just the mock API.
  // import.meta.env.MODE is replaced at build time, so a production build drops this block.
  if (import.meta.env.MODE === 'devstack' && config.skipLineAuth) {
    current = { userId: 'docker-test-user-1', displayName: 'Docker Test User', idToken: 'docker-test-user-1' };
    return { status: 'ready', session: current };
  }
  if (!config.liffId) {
    if (import.meta.env.DEV && config.useMockApi) {
      current = { userId: 'U-dev-0001', displayName: 'ผู้ทดสอบ', idToken: 'dev-token' };
      return { status: 'ready', session: current };
    }
    return { status: 'outside_line' };
  }
  try {
    const liff = await loadSdk();
    await liff.init({ liffId: config.liffId });
    if (!liff.isLoggedIn()) {
      // Opened in a normal browser: LINE login, then LIFF brings the person back here.
      liff.login({ redirectUri: window.location.href });
      return new Promise(() => {}); // the page navigates away
    }
    const idToken = liff.getIDToken();
    if (!idToken) return { status: 'error', message: 'LINE ID token is missing (check the LIFF "openid" scope)' };
    const profile = await liff.getProfile();
    current = { userId: profile.userId, displayName: profile.displayName, pictureUrl: profile.pictureUrl, idToken };
    return { status: 'ready', session: current };
  } catch (e) {
    return { status: 'error', message: e instanceof Error ? e.message : String(e) };
  }
}

/** Opens another web page (the booking system). Inside LINE it stays in the LINE browser. */
export function openPage(url: string) {
  const liff = getLiff();
  if (liff && liff.isInClient()) liff.openWindow({ url, external: false });
  else window.location.assign(url);
}
