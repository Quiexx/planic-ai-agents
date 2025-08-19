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