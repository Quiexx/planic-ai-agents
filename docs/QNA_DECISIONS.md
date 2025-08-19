# QNA & DECISIONS

## Open Questions / Gaps
- [2025-08-19] [FP005] Q: Где размещать UI для CRUD отсутствий? Варианты: отдельная страница `front/src/pages/Absences.tsx` или интеграция панели на `front/src/pages/Resources.tsx`. Owner: PO/UX. Status: closed
- [2025-08-19] [FP002] Q: Нужен ли явный флаг `recalc` по умолчанию true на `/sync` в UI? Сейчас API поддерживает, но UX может скрыть. Owner: PO/UX. Status: closed
- [2025-08-19] [FP001] Q: FR-001 включает обновление настроек проекта (`PUT /projects/{projectId}`), но в `UX_MAP.md` нет соответствующего CTA/Page. Где должен быть UI для редактирования (например, `front/src/pages/Settings.tsx` или `front/src/pages/GlobalSettings.tsx`)? Включать ли это в FP001? Owner: PO/UX. Status: closed
- [2025-08-19] [ALL] Q: Все CTA в `UX_MAP.md` имеют Mock Status = `unknown`. Принять ли стартовое значение `mock` для всех и уточнять до `mixed/real` по мере реализации FP? Owner: PO/UX. Status: closed
- [2025-08-19] [FP001] Q: В `UX_MAP.md`/`WORKPLAN.yaml` запланирована страница проекта `front/src/pages/Project.tsx` (route `/projects/{projectId}`), но файл отсутствует в репозитории. Подтвердите, что создание этой страницы входит в FP001 (минимум: заголовок проекта + навкнопки на настройки/импорт/графики). Owner: ENG. Status: closed
- [2025-08-19] [FP001] Q: Для FP001 на странице проекта требуется только навигация или также отображение деталей `Project` из `GET /projects/{projectId}` (имя, даты)? Owner: PO/UX. Status: closed
- [2025-08-19] [FP005] Q: Несоответствие в `UX_MAP.md` (FP Assignment): для CTA-006 указаны endpoint `/projects/{projectId}/settings`, но в `API.yaml` определены только `/projects/{projectId}/absences` (POST/GET/DELETE). Предлагаю поправить FP Assignment на `/absences` для консистентности. Owner: ENG. Status: closed

## Answers
- [2025-08-19] [FP005] A: Предлагаю сделать отдельную страницу для проекта (по адресу /projects/{projectId}). На ней должно будет отображаться название проекта, кнопка перехода на страницу настройки этого проекта, кнопки sync + recalc, кнопки перехода на gantt и resource для этого проекта. На странице настроек проекта (front/src/pages/Settings) уже есть UI настроек отсутствий. Status: closed
- [2025-08-19] [FP002] A: нужен. Status: closed
- [2025-08-19] [FP001] A: используем front/src/pages/Settings, но он должен открываться по адресу /projects/{projectId}/settings. В FP001 не включать. В FP001 должен быть переход на страницу проекта с кнопкой редиректа на настройки проекта, но реализацию настроек проекта надо вынести в отдельный FP. Status: closed
- [2025-08-19] [ALL] A: Уточнять по мере реализации. Status: closed
- [2025-08-19] [FP001] A: Подтверждаю
- [2025-08-19] [FP001] A: Имя проекта, дата создания, навигация
- [2025-08-19] [FP005] A: В `API.yaml` нужно поправить на `/projects/{projectId}/settings`.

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

- ADR-2025-08-19 — FP001 Project page scope (Accepted)
  - Decision: Включить страницу проекта `front/src/pages/Project.tsx` в FP001; минимальный контент: отображать `name` и `createdAt` из `GET /projects/{projectId}`, а также навигацию на `/projects/{projectId}/settings`, `/import`, `/gantt`, `/resources`.
  - Consequences: `UX_MAP.md` обновлён (CTA-008 notes); `WORKPLAN.yaml` — блокер про «уточнить минимальный контент» снят.
  - Links: Q&A от 2025-08-19 ([FP001] A: «Подтверждаю»; «Имя проекта, дата создания, навигация»).

- ADR-2025-08-19B — Absences endpoints consolidation (Accepted)
  - Decision: Заменить в `API.yaml` абсентсы на единый namespace `/projects/{projectId}/settings` (POST/GET/DELETE) согласно ответу стейкхолдера.
  - Consequences: `UX_MAP.md` обновлён (CTA-006 → `/settings`); требуется обновить `API.yaml` на следующем шаге.
  - Links: Q&A от 2025-08-19 ([FP005] A: «В API.yaml нужно поправить на /projects/{projectId}/settings»).

- ADR-2025-08-19C — Post-create redirect to Project page (Accepted)
  - Decision: После успешного `POST /projects` редиректить на страницу проекта `/projects/{projectId}` вместо Home.
  - Consequences: Обновлены UX_MAP (CTA-002 notes, sequence) и диаграммы; тестовые сценарии на следующих этапах должны учитывать новый редирект.
  - Links: Stakeholder note 2025-08-19 ("редиректиться на страницу проекта").

- ADR-2025-08-19D — Home UI simplification & navigation changes (Accepted)
  - Decision: На Home элементы списка проекта кликабельны и ведут на страницу проекта; убрать ссылки Gantt/Resources/Import из списка; скрыть левую/правую панели и навигацию в шапке; «Planic» в шапке — переход на Home; добавить иконку шестерёнки в шапке с переходом на Global Settings.
  - Consequences: Изменены описания CTA-001 в UX_MAP.md и диаграммы. Реализация в рамках FP001.

- ADR-2025-08-19E — Project delete (API + UI) (Accepted)
  - Decision: Добавить `DELETE /projects/{projectId}` в API и кнопку удаления на странице проекта с модальным подтверждением и редиректом на Home после 204.
  - Consequences: Обновлены `API.yaml` и `UX_MAP.md` (CTA-009). Реализация в рамках FP001.

## Conflicts and decisions impacting consolidated docs
- API filters for Gantt/Resources: исключены из MVP. Отражено в `API.yaml` (параметры удалены) и `UX_MAP.md`. Source: `docs-old/ANSWERS.md#Ответы-на-#ui-2025-08-14-бatch2`.
- Error handling: добавлены `401/429/500` где требуется. Source: ADR‑004, ADR‑010.

