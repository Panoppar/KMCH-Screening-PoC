# dev branch: development tools for the patient app

This branch is `main` plus development-only tools. **Never deploy from it.**
`main` is merged into `dev` (never the other way); new work goes to `main`
through a feature branch and pull request. A check on `main` rejects every
file listed here.

| Path | What it is |
|---|---|
| `src/dev/mockApi.ts`, `src/dev/fixtures.ts` | In-browser mock API and sample patients |
| `.env.mock`, `npm run dev:mock` | Run the app with the mock API, no backend or LINE: http://localhost:5173/ |
| `Dockerfile.dev` | Test-stack image: `--mode devstack`, honours `VITE_SKIP_LINE_AUTH=true` to skip LINE against a backend with `LINE_AUTH_DEV_BYPASS=true` (the backend's dev-branch `docker-compose.dev.yml`) |
| `dev/` | This note |

Keep it current with `git merge main` on this branch.
