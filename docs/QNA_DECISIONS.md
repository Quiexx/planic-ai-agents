# QNA & DECISIONS

## Open Questions / Gaps
- [2025-08-18] [FP???] Q: … Owner: … Status: open
- [2025-08-18] [FP???] GAP: … Owner: … Status: open

## Answers
- [2025-08-19] [FP???] A: … Links: ADR-20250819-… Status: closed

## ADR (short form, inline)
- ADR-001 — Taiga history & sync policy (Accepted)
  - Context: история статусов только из REST; CSV — первичное.
  - Decision: `created_at` канон; маппинг статусов per‑project; расписание синка ≤ 1/час; soft‑delete отсутствующих.
  - Consequences: требуется `statuses_map` и настройки проекта.
  - Links: `docs-old/adr/ADR-001-taiga-history-and-sync-policy.md`.

- ADR-002 — Data model ids & keys (Accepted)
  - Context: большие порядки; `id` и `ref` в CSV.
  - Decision: PK/идемпотентность по `taiga_id` (строка); `ref` уникален в проекте; порядки `NUMERIC(20,0)`; soft delete.
  - Consequences: уникальные индексы; миграции обратимые.
  - Links: `docs-old/adr/ADR-002-data-model-ids-and-keys.md`.

- ADR-003 — Planning engine rules (Accepted)
  - Decision: топосорт; дневная укладка; буфер отдельным слоем; запрет в прошлое; наследование `plan_start_date`; иерархические старт‑ограничения.
  - Links: `docs-old/adr/ADR-003-planning-engine-rules.md`.

- ADR-004 — Validation & warnings (Accepted)
  - Decision: 200/207 для `/sync`; формат `warnings[]`; коэффициент оценок per‑project.
  - Links: `docs-old/adr/ADR-004-validation-and-warnings.md`.

- ADR-007 — Project config & CSV URLs (Accepted)
  - Decision: хранить URL‑ы CSV в проекте; `/sync` по умолчанию использует сохранённые.
  - Links: `docs-old/adr/ADR-007-project-config-and-csv-urls.md`.

- ADR-008 — Absences model & UI (Accepted)
  - Decision: ввод диапазоном, хранение по дням.
  - Links: `docs-old/adr/ADR-008-absences-model-and-ui.md`.

- ADR-009 — DB indexing for UI (Accepted)
  - Decision: индексы на `projects(name, created_at)`, `work_item_days(day, assignee_user_id)`, `resource_days(day, assignee_user_id)`, lookups по `(project_id, ref)`.
  - Links: `docs-old/adr/ADR-009-db-indexing-for-ui-search-and-filters.md`.

- ADR-010 — Recalc error in OpenAPI (Accepted)
  - Decision: `/projects/{projectId}/recalc` содержит `500` с `Error`.
  - Links: `docs-old/adr/ADR-010-skeleton-openapi-recalc-error.md`.

- ADR-2025-08-18 — Rescue policies
  - add-project-navigation-flow: Home CTA ведёт на `/project/new`; submit → `POST /projects`. Link: `docs-old/adr/ADR-2025-08-18-add-project-navigation-flow.md`.
  - coverage-doc-source-of-truth: `docs-old/Coverage.md` — источник CTA‑связок. Link: `docs-old/adr/ADR-2025-08-18-coverage-doc-source-of-truth.md`.
  - db-fallbacks-and-error-policy: фолбэки запрещены; 5xx при сбоях БД. Link: `docs-old/adr/ADR-2025-08-18-db-fallbacks-and-error-policy.md`.
  - pack-status-artifacts-policy: артефакты обязательны при смене статуса. Link: `docs-old/adr/ADR-2025-08-18-pack-status-artifacts-policy.md`.
  - projects-post-auth-and-sync-207-policy: `/projects` статусы 201/400/401/5xx; `/sync` 200/207. Link: `docs-old/adr/ADR-2025-08-18-projects-post-auth-and-sync-207-policy.md`.

## Conflicts and decisions impacting consolidated docs
- API filters for Gantt/Resources: исключены из MVP. Отражено в `API.yaml` (параметры удалены) и `UX_MAP.md`. Source: `docs-old/ANSWERS.md#Ответы-на-#ui-2025-08-14-batch2`.
- Error handling: добавлены `401/429/500` где требуется. Source: ADR‑004, ADR‑010.

