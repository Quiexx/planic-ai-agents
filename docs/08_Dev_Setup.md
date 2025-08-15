# Dev Setup

## Стек и версии
- **Backend**: Node.js 20, NestJS 10, TypeORM 0.3, PostgreSQL 15.
- **Frontend**: React 18, Vite 5, TypeScript 5, Tailwind.
- Миграции: TypeORM CLI; env через `dotenv/config`.

## Команды (рекомендация)
- backend: `npm run build`, `npm run migrate`, `npm run seed`, `npm run dev`.
- frontend: `npm i && npm run dev`.
- docker db: `npm run db:start` (остановка: `npm run db:stop`).

## .env
- DATABASE_URL=postgres://user:pass@127.0.0.1:54329/planic_dev (см. env.example)
- PG_HOST/PORT/USER/PASSWORD/DB — используются docker-compose для подъёма локальной БД (см. docker-compose.yml)
- WORKING_DAYS=[true,true,true,true,true,false,false]
- TAIGA_BASE_URL, TAIGA_USERNAME, TAIGA_PASSWORD

## Первичная настройка проекта
1) Создать запись проекта через API `POST /projects` с полями:
   - `name`, `hoursPerWeek` (по умолчанию 40), `workingDays` (7 булей Пн..Вс), `estimationCoefficient` (по умолчанию 1.5),
   - `epicsCsvUrl`, `userstoriesCsvUrl`, `tasksCsvUrl` (ссылки выгрузок Taiga CSV).
2) Выполнить `/projects/{projectId}/sync` — по умолчанию возьмёт сохранённые URL-ы из БД.
3) Выполнить `/projects/{projectId}/recalc` при необходимости (если отключали auto `recalc`).

## Пользователи и аутентификация
- Таблица `users`: `id` (UUID/ULID строка), `login` (уникальный, Taiga login), `full_name`, `password_hash`.
- Регистрация/вход не часть MVP UI, но модель готова. При импорте по `assigned_to` создаются «теневые» пользователи с `login` и пустым `password_hash`.

## Отсутствия (ADR-008)
- В UI задаются диапазоны дат отпуска/отсутствий (dateFrom/dateTo) с часами в день (по умолчанию полное отсутствие).
- Хранение в БД по дням (`absences(user_id, day, hours)`), разворачивание диапазона выполняет сервис сохранения.
