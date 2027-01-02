# KMCH Proactive Health Screening — patient app (feature/patient-app-only)

<!-- kmch-stack:start -->
> Part of the **KMCH stack**. How the repos fit together: [stack overview](https://github.com/Panoppar/kmch-bi/blob/main/docs/stack.md). Related repos are listed at the end of this page.
<!-- kmch-stack:end -->

Health screening for King Mongkut Chaokhunthahan Hospital (KMCH), part of the
Digital Healthcare Platform. Patient app only — opened from the hospital LINE
(LIFF): screening questionnaire, plain-language care plan, package booking
hand-off, history.

The staff admin app, the Screening API backend and the database all live in
their own repos now, not this one:
- **kmch-screening-backend** — the API this app talks to
- **kmch-screening-db** — the MySQL schema (golang-migrate migrations)
- **kmch-screening-engine** — the scoring engine, rule data and shared types
  this app and the backend both depend on (see "Structure" below)
- the staff admin app is a separate project, not yet split out as its own repo

Scoring itself (`scoreScreening`, the rule tables, `ScreeningFormData`/
`CarePlan` types) is **not** in this repo — see `kmch-screening-engine`, a
sibling checkout this app depends on via `"file:../kmch-screening-engine"`
in `package.json` (see that repo's README for why it's wired this way, not
as a normal npm install).

## Run it

Needs `../kmch-screening-engine` checked out as a sibling folder.

```bash
npm install
npm run dev:mock   # in-browser mock API, no real backend or LINE needed
                   #   http://localhost:5173/
npm run build      # type check + production build into dist/
```

Configuration is by `VITE_*` environment variables: see `.env.example`.
The mock API and sample patients (`src/dev/`) are never included in a
production build.

### Testing against the real backend without a real LINE login

Set `VITE_SKIP_LINE_AUTH=true` (see `.env.example`) to skip the LIFF/LINE
login screen entirely and go straight to the assessment form, using a fixed
dev bearer token. This only works against a backend running with
`LINE_AUTH_DEV_BYPASS=true` (never production) — see
`kmch-screening-backend`'s docker-compose.yml, which sets both for its local
integration-test stack.

## Structure

- `src/api/` — API client, wire types (`src/api/types.ts`), request mapping
- `src/line/` — LIFF sign-in and LINE ID token (`VITE_SKIP_LINE_AUTH` bypass included)
- `src/utils/toHealthStatus.ts`, `src/utils/historySummary.ts` — display-only
  adapters that stay here because they depend on this app's own component
  types/API types; everything else that used to be in `src/utils/`, plus all
  of `src/engine/`, `src/data/` and `src/types/`, moved to
  `kmch-screening-engine`
- `src/pages/`, `src/components/` — patient app screens
- `src/dev/` — development only: sample patients and the mock API

Clinical thresholds and rule IDs follow `KMCH_Risk_Screening_Care_Plan_IOC_v1.3.1`
and the Display Spec v0.2. Patient wording is a draft for hospital review.

<!-- kmch-stack-repos:start -->
## Related repositories

Part of the KMCH stack; see the [stack overview](https://github.com/Panoppar/kmch-bi/blob/main/docs/stack.md) for how they fit together, ports and the order to start them in.

| Repo | What |
|---|---|
| [KMCH-Screening-PoC](https://github.com/Panoppar/KMCH-Screening-PoC) (this repo) | Patient screening app (LINE LIFF) and satisfaction survey |
| [kmch-screening-backend](https://github.com/Panoppar/kmch-screening-backend) | Screening API |
| [kmch-screening-db](https://github.com/Panoppar/kmch-screening-db) | Screening database migrations (golang-migrate) |
| [kmch-screening-engine](https://github.com/Panoppar/kmch-screening-engine) | Shared scoring engine and types for the app and the API |
| [csvdyn](https://github.com/Panoppar/csvdyn) | Desktop app that de-identifies hospital CSV exports on the staff PC |
| [kmch-admin](https://github.com/Panoppar/kmch-admin) | Staff upload page: lands csvdyn output in the warehouse |
| [kmch-bi](https://github.com/Panoppar/kmch-bi) | Data warehouse (bronze/silver/gold), pipeline and Metabase dashboards |
| [ML](https://github.com/Panoppar/ML) | Area clustering and priority models on the warehouse |
<!-- kmch-stack-repos:end -->
