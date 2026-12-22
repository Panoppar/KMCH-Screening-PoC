# KMCH Proactive Health Screening — PoC (release/poc-prd)

Health screening for King Mongkut Chaokhunthahan Hospital (KMCH), part of the
Digital Healthcare Platform. Two apps from one code base:

- **Patient app** (`/`) — opened from the hospital LINE (LIFF): screening
  questionnaire, plain-language care plan, package booking hand-off, history.
- **Admin app** (`/admin/`) — staff sign-in: dashboard, red flag report by
  group, individual results, CSV/XLSX export.

Results are scored by the backend with the engine in `src/engine`. The backend
is not built yet: **read [`docs/HANDOFF.md`](docs/HANDOFF.md)** (Thai) for what
is done, what remains and how to build it. The API contract is
[`docs/api/openapi.yaml`](docs/api/openapi.yaml).

## Run it

```bash
npm install
npm run dev:mock      # both apps with an in-browser mock API (no backend, no LINE)
                      #   patient http://localhost:5173/   admin http://localhost:5173/admin/
npm test              # engine reference tests
npm run build         # type check + production build of both apps into dist/
npm run build:engine  # engine as one JS file for a Node.js backend (dist-engine/)
```

Configuration is by `VITE_*` environment variables: see `.env.example`.
The mock API and sample patients (`src/dev/`) are never included in a
production build.

## Structure

- `src/engine/` — scoring entry point used by the backend (`scoreScreening`, `RULE_VERSION`), red flag wording for staff
- `src/utils/carePlanEngine.ts` — C1–C10 levels, red flags, SV1–SV12 care plan
- `src/api/` — API client, types, snake_case conversion
- `src/line/` — LIFF sign-in and LINE ID token
- `src/admin/` — admin app
- `src/pages/`, `src/components/` — patient app screens
- `src/data/` — rule tables, services, packages (`carePackages.ts`), KMCH service sheet
- `src/dev/` — development only: sample patients and the mock API
- `docs/` — hand-off, OpenAPI, database schema, reference images

Clinical thresholds and rule IDs follow `KMCH_Risk_Screening_Care_Plan_IOC_v1.3.1`
and the Display Spec v0.2. Patient wording is a draft for hospital review.
