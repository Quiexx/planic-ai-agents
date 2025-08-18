# CHANGELOG (spec)

## Added
- Полный DDL (03_Data_Model.sql).
- Полный OpenAPI с Gantt/Resource схемами и warnings/counters.
- Testing Strategy + fixtures каталог.
- RUNBOOK, STACK, уточнения UX и сортировки, sticky, узкие непрерывные полосы.
- Устранены противоречия по стеку (только NestJS + TypeORM).

## Fixed
- Чётко определены большие числа (NUMERIC(20,0), сравнение BigInt).
- Диапазон дат на API/Frontend.
- Отображение имён исполнителей в UI и ресурсном плане.

## 2025-08-15
- PACK_0_SKELETON: зелёные тесты для SKEL-API-CONTRACT, SKEL-FRONT-SCAFFOLD и SKEL-DB-SCHEMA. Добавлен ADR-010 про 500 Error для `/recalc`, обновлён OpenAPI. Реализована начальная миграция `back/db/migrations/1700000000000-initial.ts` по `docs/03_Data_Model.sql` и прогнана на тестовой PostgreSQL (docker). UI-страницы получили a11y‑роли и вызовы fetch. Логи тестов сохранены в `artifacts/`. 

## 2025-08-15
- PACK_1_IMPORT — FP1-PROJECTS-CRUD: tests-green
  - Back: added projects indexes in migration (`idx_projects_name`, `idx_projects_created_at`); updated test HTTP server to validate ProjectCreateRequest and stub GET/PUT by id
  - Front: `HomePage` now supports loading/empty/error, search/sort/pagination; `ImportPage` a11y dropzone + apply posts `/projects/{id}/sync`
  - ADR: `docs/adr/ADR-009-db-indexing-for-ui-search-and-filters.md` set to Accepted
  - Artifacts:
    - `artifacts/back-tests-PACK_1_IMPORT-tests-green-2025-08-15.log`
    - `artifacts/front-tests-PACK_1_IMPORT-tests-green-2025-08-15.log`
- PACK_1_IMPORT — FP1-CSV-IMPORT: tests-green
  - Back: implemented CSV parsing with `csv-parse` (comma/semicolon, header synonyms) and warnings aggregation; `/projects/{id}/sync` uses parser in test server
  - Artifacts:
    - `artifacts/back-tests-PACK_1_IMPORT-sync-full-green-2025-08-15.log`
    - `artifacts/warnings-sync-PACK_1_IMPORT-2025-08-15.json` 

## 2025-08-18
- Synced GAPS/QUESTIONS, created ADR for PACK_1_IMPORT (rescue):
  - ADR-2025-08-18-coverage-doc-source-of-truth
  - ADR-2025-08-18-add-project-navigation-flow
  - ADR-2025-08-18-projects-post-auth-and-sync-207-policy
  - ADR-2025-08-18-pack-status-artifacts-policy
- Updated docs/Coverage.md as single source of truth; removed docs/UX/Coverage.md.
- Updated docs/RESCUE/PACK_1_IMPORT.md with Integration with process section. 

## 2025-08-18
- PACK_1_IMPORT — tests-green
  - Front: CTA "Add Project" navigates to `/project/new`; submit calls `POST /projects`; UI updates; RTL tests green
  - Back: `POST /projects/{id}/sync` returns 207 with `warnings[]` per OpenAPI; e2e environment auto-migrates; uses `E2E_DATABASE_URL` fallback
  - Artifacts:
    - `artifacts/back-tests-PACK_1_IMPORT-2025-08-18.log`
    - `artifacts/front-tests-PACK_1_IMPORT-2025-08-18.log`
    - `artifacts/back-coverage-PACK_1_IMPORT-2025-08-18.json`
    - `artifacts/front-coverage-PACK_1_IMPORT-2025-08-18.json` 
