# QNA & DECISIONS

## Open Questions / Gaps
- [2025-08-19] [FP005] Q: Где размещать UI для CRUD отсутствий? Варианты: отдельная страница `front/src/pages/Absences.tsx` или интеграция панели на `front/src/pages/Resources.tsx`. Owner: PO/UX. Status: closed
- [2025-08-19] [FP002] Q: Нужен ли явный флаг `recalc` по умолчанию true на `/sync` в UI? Сейчас API поддерживает, но UX может скрыть. Owner: PO/UX. Status: closed
- [2025-08-19] [FP001] Q: FR-001 включает обновление настроек проекта (`PUT /projects/{projectId}`), но в `UX_MAP.md` нет соответствующего CTA/Page. Где должен быть UI для редактирования (например, `front/src/pages/Settings.tsx` или `front/src/pages/GlobalSettings.tsx`)? Включать ли это в FP001? Owner: PO/UX. Status: closed
- [2025-08-19] [ALL] Q: Все CTA в `UX_MAP.md` имеют Mock Status = `unknown`. Принять ли стартовое значение `mock` для всех и уточнять до `mixed/real` по мере реализации FP? Owner: PO/UX. Status: closed

## Answers
- [2025-08-19] [FP005] A: Предлагаю сделать отдельную страницу для проекта (по адресу /projects/{projectId}). На ней должно будет отображаться название проекта, кнопка перехода на страницу настройки этого проекта, кнопки sync + recalc, кнопки перехода на gantt и resource для этого проекта. На странице настроек проекта (front/src/pages/Settings) уже есть UI настроек отсутствий. Status: closed
- [2025-08-19] [FP002] A: нужен. Status: closed
- [2025-08-19] [FP001] A: используем front/src/pages/Settings, но он должен открываться по адресу /projects/{projectId}/settings. В FP001 не включать. В FP001 должен быть переход на страницу проекта с кнопкой редиректа на настройки проекта, но реализацию настроек проекта надо вынести в отдельный FP. Status: closed
- [2025-08-19] [ALL] A: Уточнять по мере реализации. Status: closed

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

