/**
 * Who is screening. In LINE the person is known by their LINE user id
 * (LIFF `liff.getProfile().userId`), which links each screening to the
 * same person across visits. This mock-up has no LIFF, so it uses a fixed
 * demo id kept in the browser.
 *
 * TODO(liff): replace with
 *   await liff.init({ liffId: import.meta.env.VITE_LIFF_ID });
 *   const { userId } = await liff.getProfile();
 */
const KEY = 'kmch.mockLineUserId';
const DEMO_ID = 'U-mock-0001';

export function getLineUserId(): string {
  try {
    return localStorage.getItem(KEY) ?? DEMO_ID;
  } catch {
    return DEMO_ID;
  }
}
