# ADR-010: Include 500 Error response for /projects/{projectId}/recalc in OpenAPI

- Status: Accepted
- Date: 2025-08-15
- Context: PACK_0_SKELETON requires that all paths define unified error responses. Unit tests validate that `/projects/{projectId}/recalc` includes a `'500'` response referencing `#/components/schemas/Error`.
- Decision: Update `docs/04_API_Contract.yaml` to add a `'500'` response with the unified `Error` schema to `/projects/{projectId}/recalc`.
- Consequences: Aligns contract with skeleton tests and ADR-004 (validation and warnings). No behavioral server changes yet; only contract consistency.
- Alternatives: Keep as-is and relax tests (rejected; tests drive contract in this phase).
