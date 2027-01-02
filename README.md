# kmch-screening-frontend — KMCH Proactive Health Screening patient app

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
package installed from a pinned tag on GitHub
(`"github:Panoppar/kmch-screening-engine#v0.1.0"` in `package.json`). It must
match the backend's tag; see the engine's README, "Versioning".

## Run it

`npm install` fetches and builds the engine from GitHub. To try an unreleased
engine change, `npm install ../kmch-screening-engine` and don't commit that.

```bash
npm install
npm run dev        # against a real backend (set VITE_API_BASE_URL)
npm run build      # type check + production build into dist/
```

Configuration is by `VITE_*` environment variables: see `.env.example`.

### Branches: main is production, dev has the development tools

- `main` is deployment-ready: no mock API, no sample patients, and the
  production build cannot skip the LINE login.
- `dev` is `main` plus development tools only: the in-browser mock API and
  sample patients (`src/dev/`, `.env.mock`) and `Dockerfile.dev`, which builds
  with `--mode devstack` so `VITE_SKIP_LINE_AUTH=true` skips LINE against a
  backend running `LINE_AUTH_DEV_BYPASS=true` (the backend's dev-branch test
  stack). See `dev/README.md` on that branch.
- Work goes to `main` (feature branch → pull request); `main` is merged into
  `dev`, never the other way. A check on `main` fails if dev-only files
  appear there.

Other documents: [docs/poc-documentation.html](docs/poc-documentation.html)
(PoC documentation), [docs/health-status-panel.md](docs/health-status-panel.md)
(health status panel design).

## Structure

- `src/api/` — API client, wire types (`src/api/types.ts`), request mapping
- `src/line/` — LIFF sign-in and LINE ID token (the LINE skip works only in a dev-branch `devstack` build)
- `src/utils/toHealthStatus.ts`, `src/utils/historySummary.ts` — display-only
  adapters that stay here because they depend on this app's own component
  types/API types; everything else that used to be in `src/utils/`, plus all
  of `src/engine/`, `src/data/` and `src/types/`, moved to
  `kmch-screening-engine`
- `src/pages/`, `src/components/` — patient app screens

Clinical thresholds and rule IDs follow `KMCH_Risk_Screening_Care_Plan_IOC_v1.3.1`
and the Display Spec v0.2. Patient wording is a draft for hospital review.

<!-- kmch-stack-repos:start -->
## Related repositories

Part of the KMCH stack; see the [stack overview](https://github.com/Panoppar/kmch-bi/blob/main/docs/stack.md) for how they fit together, ports and the order to start them in.

| Repo | What |
|---|---|
| [kmch-screening-frontend](https://github.com/Panoppar/kmch-screening-frontend) (this repo) | Patient screening app (LINE LIFF) and satisfaction survey |
| [kmch-screening-backend](https://github.com/Panoppar/kmch-screening-backend) | Screening API |
| [kmch-screening-db](https://github.com/Panoppar/kmch-screening-db) | Screening database migrations (golang-migrate) |
| [kmch-screening-engine](https://github.com/Panoppar/kmch-screening-engine) | Shared scoring engine and types for the app and the API |
| [csvdyn](https://github.com/Panoppar/csvdyn) | Desktop app that de-identifies hospital CSV exports on the staff PC |
| [kmch-admin](https://github.com/Panoppar/kmch-admin) | Staff upload page: lands csvdyn output in the warehouse |
| [kmch-bi](https://github.com/Panoppar/kmch-bi) | Data warehouse (bronze/silver/gold), pipeline and Metabase dashboards |
| [ML](https://github.com/Panoppar/ML) | Area clustering and priority models on the warehouse |
| [VM_Hardening](https://github.com/Panoppar/VM_Hardening) (private) | Front door (Caddy + Coraza WAF, HTTPS), monitoring and server hardening |
<!-- kmch-stack-repos:end -->
