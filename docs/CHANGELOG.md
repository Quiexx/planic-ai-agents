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
