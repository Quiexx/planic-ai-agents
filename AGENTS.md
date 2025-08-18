# AGENTS.md — правила для Cursor Agent

## Goals / Non-goals
- Реализовывать код по `docs/` без отступлений.
- Нельзя менять `docs/` без явного запроса.

## Stack & Commands
- Backend: Node 20 + NestJS 10 + TypeORM 0.3 + Postgres 15.
- Frontend: React 18 + Vite 5 + TS + Tailwind + @tanstack/react-query + @tanstack/react-virtual.
- Команды (пример): backend `npm run build`, `TS_NODE=true npm run migration:run`, `npm run start:dev`; frontend `npm run dev`.
- ENV: `.env` см. Dev Setup; любые CLI должны видеть `.env` (dotenv/config).

## Workflow
1) Прочитать все файлы в `docs/`, сверить конфликтующие места.
2) Сформировать план правок (файлы/команды/тесты). Изменения DDL/API — предварительно согласовать.
3) Вносить правки пакетами, показывая дифы и запускать команды (build/test/migrate), прикладывать логи.
4) Соблюдать Definition of Done и Acceptance Checklist.

## Question-First Policy
Перед любой реализацией агент обязан:
1) Прочитать все файлы из `docs/` и `examples/csv/*`.
2) Сформировать список пробелов/рисков.
3) Задать **батч вопросов** (сгруппировано по темам) и дождаться ответов.
→ Запрещено писать код/тесты до подтверждения критичных решений.

## Required Workflow (strict TDD)
На каждую задачу:
1) План (список файлов/команд/рисков).
2) Тесты (unit + e2e заглушки) — сначала падают.
3) Код до зелёных тестов.
4) Логи прогонов + артефакты (скриншоты/JSON) приложить.
5) Обновить `CHANGELOG.md` и релевантные файлы в `docs/`.

## Safety & Confirmations
Нельзя без явного подтверждения:
- Менять `docs/`, DDL, OpenAPI, удалять/переименовывать поля/эндпоинты.
- Включать внешние сервисы/MCP/пакеты, которые не описаны в `docs/STACK.md`.
Любые изменения схем/контрактов оформлять PR-ом + ADR в `docs/adr/`.

## Tooling Limits (Cursor)
Разрешено: Read, Grep, List directory, Search files, Edit & Reapply, Delete file, Terminal (run).
Запрещено по умолчанию: Web и MCP (включать только после вопросов и согласования).
Если не находишь .env.example через поиск, используй List directory и читай по прямому пути back/.env.example

## Editing Rules
- Большие числа — хранить без потери точности: DB NUMERIC(20,0); в коде string/bigint.
- CSV-парсинг — опции из SRS; ошибки → warnings[], процесс не падает.
- Sync → Recalc только после успеха; ответ содержит warnings & counts.
- UI строго по `07_Frontend_UX.md`: диапазон дат, иерархия, **узкие непрерывные полосы**, sticky‑шапка/панель, имя исполнителя.
- Перформанс: виртуализация длинных списков.

## Safety Rails
- Запрещено: destructive SQL, изменения API/DDL без подтверждения.
- Любые миграции — через файлы и обратимы.
- Новые эндпоинты — только если описаны в OpenAPI.

## Definition of Done
- Все пункты `11_Acceptance_Checklist.md` — ✅.
- Тесты из `10_Testing_Strategy.md` — зелёные.
- Приложены артефакты: скриншоты Gantt/Resource, JSON контрольных данных.

## Evidence-Required Status Updates

Любое изменение статуса фичи/pack на `tests-green` требует:

- Приложить артефакты по шаблону имени (см. Artifacts Policy).
- В отчёте указать: количество тестов (green/total), покрытия (lines/functions), ссылки на e2e-логи.
- Автопроверка наличия ключевых тестов из DoD (см. DoD-Checks).
- Статусы в `docs/PLAN/Workplan.yaml` редактируются **только** через итог отчёта Pack-Status.  
  Автоматическое изменение другими агентами запрещено.

---

## Artifacts Policy

Артефакты именуются строго по шаблону:

- `artifacts/back-tests-<PACK_ID>-<YYYY-MM-DD>.log` — лог юнит/интеграционных/e2e тестов backend (не пустой).
- `artifacts/front-tests-<PACK_ID>-<YYYY-MM-DD>.log` — лог тестов frontend (не пустой).
- `artifacts/back-coverage-<PACK_ID>-<YYYY-MM-DD>.json` — отчёт покрытия backend.
- `artifacts/front-coverage-<PACK_ID>-<YYYY-MM-DD>.json` — отчёт покрытия frontend.
- Для обязательных e2e из DoD — отдельные логи:  
  `artifacts/e2e-<feature-id>-<YYYY-MM-DD>.log`.

---

## DoD-Checks (автоматизируемые)

Перед переводом пакета на `tests-green`:

- [ ] FP1-PROJECTS-CRUD — e2e CRUD-логи присутствуют.
- [ ] FP1-CSV-IMPORT — e2e на `POST /projects/{id}/sync` с `207` и `warnings[]`.
- [ ] Покрытия: backend ≥ 60% lines / 50% functions; frontend ≥ 80% lines / 70% functions.
- [ ] Логи **не пустые**, дата совпадает с текущим прогоном.
- [ ] CHANGELOG отражает фактическое состояние, а не желаемое.
