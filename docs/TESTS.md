# TESTS

## 1. Strategy
- Levels: UAT (e2e), System/Integration, Unit.
- Triggers: on PR + nightly.
- Coverage thresholds (global):
  - Backend: lines ≥ 60%, functions ≥ 50%, branches ≥ 45%, statements ≥ 60%
  - Frontend: lines ≥ 80%, functions ≥ 70%, branches ≥ 65%, statements ≥ 80%
  
  Evidence: сохранять логи и coverage json‑summary в `artifacts/<FP>/<date>/...`.

## 2. UAT / BDD Scenarios (plain language)
- UAT-001: Add Project flow
  - Preconditions: Открыта страница Home
  - Steps: клик «Добавить проект» → навигация `/project/new`; заполнить форму; нажать «Создать`
  - Expected (UI): после успешного создания переход на страницу проекта `/projects/{projectId}`; на странице видны `name` и `createdAt`; при 4xx/5xx — toast/inline‑ошибка
  - Expected (API): `POST /projects` → 201 (Created) с телом `Project`; 400 при ошибке валидации

- UAT-002: Sync (успех)
  - Preconditions: существует проект с валидными CSV URL‑ами
  - Steps: открыть `/import`, нажать «Sync» без переопределения URL
  - Expected (UI): увидеть «Импорт выполнен»
  - Expected (API): `POST /projects/{projectId}/sync` → 200 с `warnings=[]`

- UAT-003: Sync (частичный успех с предупреждениями)
  - Preconditions: проект с «грязными» строками в CSV
  - Steps: нажать «Sync»
  - Expected (UI): показать таблицу предупреждений (code/ref/csvRow) и кнопку «Копировать»
  - Expected (API): `POST /projects/{projectId}/sync` → 207 + `warnings[]`

- UAT-004: Gantt/Resources — диапазоны дат
  - Steps: в Gantt и Resources выбрать диапазон 30/60/90 дней; прокрутка
  - Expected (UI): непрерывные полосы, sticky хедеры/левая панель; отображаются имена исполнителей
  - Expected (API): `GET /projects/{projectId}/gantt?from&to`, `GET /projects/{projectId}/resources?from&to` возвращают данные в диапазоне

- UAT-005: CRUD отсутствий
  - Steps: создать отсутствие диапазоном; проверить снижение доступности в Resources; удалить диапазон
  - Expected (API): `POST /projects/{id}/absences` → 201; `GET` отражает записи; `DELETE` → 204

- UAT-006: Home UI & navigation
  - Preconditions: Открыта страница Home
  - Steps: дождаться загрузки списка; клик по элементу проекта
  - Expected (UI): редирект на `/projects/{id}`; в элементах списка НЕТ ссылок на Gantt/Resources/Import; на Home скрыты левая/правая панели и навигация в шапке; надпись «Planic» в шапке ведёт на Home; иконка шестерёнки в шапке ведёт на Global Settings

- UAT-007: Delete Project flow (with confirm)
  - Preconditions: открыта страница проекта `/projects/{id}`
  - Steps: нажать «Удалить проект» → подтвердить в модальном окне
  - Expected (UI): после успешного удаления — редирект на Home, удалённый проект не отображается в списке; при 4xx/5xx — показать ошибку и остаться на странице проекта
  - Expected (API): `DELETE /projects/{projectId}` → 204; 404 если не найден

## 3. System / Integration / Unit (summary)
- Back:
  - Projects: `POST /projects` сохраняет в БД; 5xx при недоступной БД (нет фолбэков). `GET /projects` пагинирует/сортирует/поиск name. `GET /projects/{projectId}` возвращает детали проекта. `DELETE /projects/{projectId}` → 204 (и 404 при отсутствии).
  - Sync: идемпотентность по `taiga_id`; soft‑delete отсутствующих; warnings по формату ADR‑004; REST история — retry/backoff, `created_at`.
  - Planning: запрет старта в прошлое; буфер отдельным слоем; наследование `plan_start_date`; иерархические ограничения; циклы = ошибка (warnings с указанием сущностей).
  - Absences: диапазон разворачивается в дневные записи; фильтры `userId/from/to`; удаление диапазона/дня.
- Front:
  - Home: элементы списка кликабельны и ведут на `/projects/{id}`; нет ссылок Gantt/Resources/Import в элементах; скрыты левая/правая панели; «Planic» ведёт на Home; шестерёнка ведёт на Global Settings; загрузка/empty/error состояния сохранены.
  - ProjectNew: сабмит вызывает `POST /projects` с телом `ProjectCreateRequest`; после 201 — редирект на `/projects/{projectId}`.
  - Project: при монтировании запрашивает `GET /projects/{projectId}` и отображает `name` и `createdAt`; навигация на settings/import/gantt/resources; кнопка удаления с подтверждением вызывает `DELETE /projects/{projectId}` и редиректит на Home.
  - Import: `POST /projects/{id}/sync` — обрабатываются 200/207; таблица предупреждений.
  - Gantt/Resources: запросы при изменении диапазона `from/to`.

## 4. RTM (Requirements Traceability Matrix)
```yaml
rtm:
  - req: FR-001
    tests:
      uat: [UAT-001, UAT-006, UAT-007]
      system: [INT-projects-create, INT-projects-list, INT-projects-detail, INT-projects-delete]
      unit: []
    code_targets:
      front: ["front/src/pages/Home.tsx","front/src/pages/ProjectNew.tsx","front/src/pages/Project.tsx"]
      back:  ["back/src/projects.controller.ts"]
  - req: FR-002
    tests:
      uat: [UAT-002, UAT-003]
      system: [INT-sync-idempotent, INT-sync-warnings]
      unit: [UNIT-csv-parse, UNIT-retry]
    code_targets:
      front: ["front/src/pages/Import.tsx"]
      back:  ["back/src/sync/service.ts"]
  - req: FR-003
    tests:
      uat: []
      system: [INT-recalc-success]
      unit: []
    code_targets:
      back:  ["back/src/sync/service.ts"]
  - req: FR-004
    tests:
      uat: [UAT-004]
      system: [INT-gantt-range]
      unit: [UNIT-planner-cases]
    code_targets:
      back:  ["back/src/projects.controller.ts"]
  - req: FR-005
    tests:
      uat: [UAT-004]
      system: [INT-resources-range]
      unit: []
    code_targets:
      back:  ["back/src/projects.controller.ts"]
  - req: FR-006
    tests:
      uat: [UAT-005]
      system: [INT-absences-crud]
      unit: []
    code_targets:
      front: ["front/src/pages/Resources.tsx"]
      back:  ["back/src/projects.controller.ts"]
```

## 5. Acceptance Checklist (per FP)

* [ ] Все релевантные UAT сценарии зелёные
* [ ] Пороги coverage достигнуты (см. Strategy)
* [ ] RTM покрывает требования
* [ ] UX_MAP.md актуален (CTA/Endpoints/Pages/Mock)
* [ ] QNA_DECISIONS.md — ADR по крит. решениям

## 6. Test Files Plan (FP001)
- Back (integration/e2e):
  - back/test/integration/projects/create-persists.spec.ts (INT-projects-create)
  - back/test/integration/projects/indexes.spec.ts (INT-projects-list)
  - back/test/integration/projects/details.spec.ts (INT-projects-detail)
  - back/test/integration/projects/delete.spec.ts — to be added (INT-projects-delete)
  - back/test/e2e/projects/projects.e2e-spec.ts (smoke: list/create)
- Front (unit/integration):
  - front/src/__tests__/projects/add-project.cta.test.tsx (UAT-001 CTA)
  - front/src/__tests__/projects/add-project.persistence.test.tsx (persistence)
  - front/src/__tests__/projects/home-add-project.nav.test.tsx (navigation)
  - front/src/__tests__/projects/project-details.load.test.tsx (GET /projects/{projectId} renders name/createdAt)
  - front/src/__tests__/home/home-list.click-navigates.test.tsx — to be added (UAT-006: click on list item navigates)
  - front/src/__tests__/home/home-header.nav-visibility.test.tsx — to be added (UAT-006: header/nav visibility + Planic/gear links)
  - front/src/__tests__/projects/project-delete.confirm-flow.test.tsx — to be added (UAT-007: modal confirm → DELETE → redirect)

---

## 7. FP002 — Project Sync (tests-red SPEC)

### 7.1 UAT / BDD (plain language)
- UAT-002: Sync (успех)
  - Preconditions: существует проект с валидными CSV URL‑ами; открыт `/projects/{projectId}/import`
  - Steps: убедиться, что `epicsCsvUrl/userstoriesCsvUrl/tasksCsvUrl` предзаполнены; убедиться, что `recalc` включён; нажать «Sync CSV»
  - Expected (UI): отображается спиннер, кнопка дизейбл; после завершения — «Импорт выполнен», без таблицы предупреждений
  - Expected (API): `POST /projects/{projectId}/sync` → 200 с `warnings=[]`

- UAT-003: Sync (частичный успех с предупреждениями)
  - Preconditions: проект с «грязными» строками в CSV
  - Steps: нажать «Sync CSV»
  - Expected (UI): показать таблицу предупреждений со столбцами `code/ref/csvRow` (без кнопки «Копировать»)
  - Expected (API): `POST /projects/{projectId}/sync` → 207 + `warnings[]`

- UAT-008: Fetch History (статусы)
  - Preconditions: настроены креды Taiga в БД; открыт `/projects/{projectId}/import`
  - Steps: нажать «Fetch History»
  - Expected (UI): отображается спиннер, кнопка дизейбл; по завершении — без ошибок
  - Expected (API): `POST /projects/{projectId}/sync` (history phase) → 200/207; сервис делает `POST /auth` → `GET /history/<entity>/<id>` c Bearer; статусы обновлены, даты выведены из `statuses_map`

- UAT-009: CSV override префиллы
  - Preconditions: открыт `/projects/{projectId}/import`
  - Steps: увидеть, что три поля URL предзаполнены значениями из БД; при изменении и сабмите запрос уходит с оверрайдом
  - Expected: UI отдаёт введённые URL; при пустых значениях используются сохранённые

- UAT-010: Long-running UX
  - Steps: инициировать «Sync CSV» на большом файле
  - Expected: виден спиннер, кнопка дизейбл на время операции; без авто‑retry

### 7.2 System / Integration / Unit
- Back:
  - INT-sync-idempotent: повторный импорт тех же CSV не создаёт дублей; soft‑delete отсутствующих
  - INT-sync-warnings: при «грязных» CSV возвращаются предупреждения формата ADR‑004
  - INT-taiga-auth: сервис берёт креды из БД, получает токен и вызывает History API
  - INT-history-status-map: статусы из History маппятся через `statuses_map` → корректные `start_date/finish_date`
  - UNIT-csv-parse: BOM, `,`/`;`, пустые строки, синонимы заголовков
  - UNIT-retry: backoff 500/1000/2000 ms на 429/5xx, timeout 15с (auth/history)
  - UNIT-status-map: правила старта/финиша, первый встречный принцип
- Front:
  - import-flow: happy‑path 200
  - import-warnings-207: таблица предупреждений, без кнопки «Копировать»
  - import-spinner: спиннер и дизейбл кнопок во время запроса
  - import-override-prefill: поля URL предзаполнены и передаются при сабмите
  - import-recalc-toggle-default: `recalc` включён по умолчанию
  - import-route: маршрут `/projects/{projectId}/import`

### 7.3 RTM (adds for FR-002)
```yaml
rtm:
  - req: FR-002
    tests:
      uat: [UAT-002, UAT-003, UAT-008, UAT-009, UAT-010]
      system: [INT-sync-idempotent, INT-sync-warnings, INT-taiga-auth, INT-history-status-map]
      unit: [UNIT-csv-parse, UNIT-retry, UNIT-status-map]
    code_targets:
      front: ["front/src/pages/Import.tsx"]
      back:  ["back/src/sync/service.ts"]
```

### 7.4 Planned Test Files (to create/update)
- Back (integration/unit):
  - back/test/integration/sync/idempotent.spec.ts — to be added (INT-sync-idempotent)
  - back/test/integration/sync/warnings.spec.ts — to be added (INT-sync-warnings)
  - back/test/integration/sync/taiga-auth.spec.ts — to be added (INT-taiga-auth)
  - back/test/integration/sync/history-status-map.spec.ts — to be added (INT-history-status-map)
  - back/test/unit/sync/csv-parse.spec.ts — to be added (UNIT-csv-parse)
  - back/test/unit/sync/retry-backoff.spec.ts — to be added (UNIT-retry)
  - back/test/unit/sync/status-map.spec.ts — to be added (UNIT-status-map)
- Front (unit/integration):
  - front/src/__tests__/import/import-flow.test.tsx (exists)
  - front/src/__tests__/import/import-warnings-207.test.tsx (exists)
  - front/src/__tests__/import/import-spinner.test.tsx — to be added
  - front/src/__tests__/import/import-override-prefill.test.tsx — to be added
  - front/src/__tests__/import/import-recalc-toggle-default.test.tsx — to be added
  - front/src/__tests__/import/import-route.test.tsx — to be added