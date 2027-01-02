import { config } from '../config';
import { toCamel, toSnake } from 'kmch-screening-engine/caseConvert';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export interface RawResponse {
  status: number;
  body: unknown;
  blob?: Blob;
  filename?: string;
}

type TokenGetter = () => string | null;

/**
 * One function for every API call. Bodies are sent as snake_case JSON and
 * replies converted back to camelCase. In development with VITE_USE_MOCK_API=true
 * the call is answered in the browser by src/dev/mockApi, which exists only on
 * the dev branch (main has no mock code); that branch is removed from
 * production builds because import.meta.env.DEV is false there.
 */
type MockModule = {
  mockFetch: (
    method: string,
    path: string,
    token: string | null | undefined,
    body: unknown,
  ) => Promise<{ status: number; body?: unknown } & Record<string, unknown>>;
};

export async function send(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  path: string,
  getToken: TokenGetter,
  body?: unknown,
): Promise<RawResponse> {
  const token = getToken();
  const payload = body === undefined ? undefined : toSnake(body);

  if (import.meta.env.DEV && config.useMockApi) {
    // import.meta.glob finds nothing on main, where src/dev/ does not exist.
    const load = import.meta.glob<MockModule>('../dev/mockApi.ts')['../dev/mockApi.ts'];
    if (!load) throw new ApiError(0, 'no_mock_api', 'The mock API is only on the dev branch (src/dev/mockApi.ts)');
    const { mockFetch } = await load();
    const res = await mockFetch(method, path, token, payload);
    if (res.status >= 400) {
      const err = (res.body ?? {}) as { error?: { code?: string; message?: string } };
      throw new ApiError(res.status, err.error?.code ?? 'error', err.error?.message ?? 'Request failed');
    }
    return { ...res, body: res.body === undefined ? undefined : toCamel(res.body) };
  }

  if (!config.apiBaseUrl) throw new ApiError(0, 'not_configured', 'VITE_API_BASE_URL is not set');

  let res: Response;
  try {
    res = await fetch(`${config.apiBaseUrl}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(payload !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: payload === undefined ? undefined : JSON.stringify(payload),
    });
  } catch {
    throw new ApiError(0, 'network', 'Network error');
  }

  const type = res.headers.get('Content-Type') ?? '';
  if (!res.ok) {
    let code = 'error';
    let message = res.statusText;
    if (type.includes('json')) {
      const err = (await res.json().catch(() => ({}))) as { error?: { code?: string; message?: string } };
      code = err.error?.code ?? code;
      message = err.error?.message ?? message;
    }
    throw new ApiError(res.status, code, message);
  }
  if (res.status === 204) return { status: 204, body: undefined };
  if (type.includes('json')) return { status: res.status, body: toCamel(await res.json()) };

  const disposition = res.headers.get('Content-Disposition') ?? '';
  const filename = /filename="?([^";]+)"?/.exec(disposition)?.[1];
  return { status: res.status, body: undefined, blob: await res.blob(), filename };
}
