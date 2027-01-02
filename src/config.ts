// Every deployment-specific value comes from VITE_* environment variables
// (see .env.example). Nothing here has a production default on purpose: an
// unset value must be visible rather than silently pointing at a wrong place.

const env: Partial<ImportMetaEnv> = import.meta.env ?? {};

export const config = {
  /** Screening API base URL, e.g. https://kmch.example/api/v1 */
  apiBaseUrl: (env.VITE_API_BASE_URL ?? '').replace(/\/$/, ''),
  /** LIFF app id of the patient app (LINE Developers console). */
  liffId: env.VITE_LIFF_ID ?? '',
  /** Hospital LINE Official Account for the "ask in LINE" buttons (@111rtynx, as printed on the
   * hospital leaflets). VITE_LINE_OA_URL overrides it. */
  lineOaUrl: env.VITE_LINE_OA_URL || 'https://line.me/R/ti/p/@111rtynx',
  /** Prices are kept in the data but hidden until the hospital confirms them. */
  showPrices: env.VITE_SHOW_PRICES === 'true',
  /** Development only: answer API calls in the browser (src/dev/mockApi). Ignored in production builds. */
  useMockApi: env.DEV && env.VITE_USE_MOCK_API === 'true',
  /**
   * Dev/test only: skip the LINE login gate entirely and go straight to the app,
   * sending a fixed dev bearer token on every API call. Pairs with the backend's
   * own LINE_AUTH_DEV_BYPASS, which must also be on for that token to be accepted.
   * Honoured only in a `vite build --mode devstack` build (the dev branch's
   * Dockerfile.dev); a normal production build ignores it, whatever is set.
   */
  skipLineAuth: env.MODE === 'devstack' && env.VITE_SKIP_LINE_AUTH === 'true',
};
