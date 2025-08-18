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
  - Steps: клик «Добавить проект» → навигация `/project/new`; заполнить форму; нажать «Создать»
  - Expected (UI): после успешного создания возврат на Home, проект виден в списке; при 4xx/5xx — toast/inline‑ошибка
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

## 3. System / Integration / Unit (summary)
- Back:
  - Projects: `POST /projects` сохраняет в БД; 5xx при недоступной БД (нет фолбэков). `GET /projects` пагинирует/сортирует/поиск name.
  - Sync: идемпотентность по `taiga_id`; soft‑delete отсутствующих; warnings по формату ADR‑004; REST история — retry/backoff, `created_at`.
  - Planning: запрет старта в прошлое; буфер отдельным слоем; наследование `plan_start_date`; иерархические ограничения; циклы = ошибка (warnings с указанием сущностей).
  - Absences: диапазон разворачивается в дневные записи; фильтры `userId/from/to`; удаление диапазона/дня.
- Front:
  - Home: вызовы `GET /projects` при монтировании и изменении поиска/пагинации/сортировки; состояния loading/empty/error.
  - ProjectNew: сабмит вызывает `POST /projects` с телом `ProjectCreateRequest` и абсолютным API‑URL.
  - Import: `POST /projects/{id}/sync` — обрабатываются 200/207; таблица предупреждений.
  - Gantt/Resources: запросы при изменении диапазона `from/to`.

## 4. RTM (Requirements Traceability Matrix)
```yaml
rtm:
  - req: FR-001
    tests:
      uat: [UAT-001]
      system: [INT-projects-create, INT-projects-list]
      unit: []
    code_targets:
      front: ["front/src/pages/Home.tsx","front/src/pages/ProjectNew.tsx"]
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