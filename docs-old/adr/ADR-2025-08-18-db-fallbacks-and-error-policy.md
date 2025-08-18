# ADR — 2025-08-18 — DB fallbacks and error policy for write endpoints (Draft)

Status: Accepted

Context
- Current behavior (back/src/projects.controller.ts): `POST /projects` wraps DB insert in `try/catch` and on any error returns a synthetic project object. Nest default keeps status `201`. Similar silent fallbacks exist in `GET /projects` and `GET /projects/{id}`.
- Symptoms: `201 Created` without persistence when DB is not configured (`DATABASE_URL` missing) or migrations are not applied (no `projects` table).
- Contract: `docs/04_API_Contract.yaml` already defines `400` and `500` for `/projects` POST. Returning `201` on DB failure contradicts intended error semantics and hides operational issues.
- Tests: Integration test `back/test/integration/projects/create-persists.spec.ts` expects actual persistence. E2E only checking `201` may pass while DB is down, which is misleading.

Decision
1. Write endpoints (POST/PUT/DELETE): no "successful" fallbacks on DB errors. Return `5xx` with unified `Error { code, message }`.
   - Error code: `db_unavailable` for connectivity/migration issues; `internal_error` for unexpected SQL failures.
2. Read endpoints (GET): fallbacks are forbidden.
3. Readiness/health checks:
   - `/healthz` (app up) and `/readyz` (DB reachable, migrations applied).
4. Dev Setup:
   - `.env` with `DATABASE_URL` is required; `npm run migrate` is mandatory before start; fail fast on missing env or unapplied migrations.
5. Testing policy:
   - Add negative tests verifying `POST /projects` responds with `5xx` when DB is unavailable or schema is missing; remove acceptance of synthetic responses in write flows.

Consequences
- Clear failure modes and operational visibility; eliminates false positive `201`.
- Requires removing/altering existing try/catch fallbacks for write paths and adding centralized error handling.
- May require adjusting E2E tests that relied on synthetic success in environments without DB.
- No change to OpenAPI schemas needed (500 already present), but `Error.code` value set should be documented in `04_API_Contract.yaml` and `docs/Coverage.md`.

Implementation sketch (non-binding, for planning)
- Centralize DB error mapping to `Error { code, message }` with proper HTTP status.
- Gate read fallbacks by env flag and disable them in prod builds.
- Add health/readiness endpoints and CI checks to enforce migrations before serving traffic.

References
- `docs/04_API_Contract.yaml`
- `docs/08_Dev_Setup.md` (to be updated)
- `back/test/integration/projects/create-persists.spec.ts`
