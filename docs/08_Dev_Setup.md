# Dev Setup

## Стек и версии
- **Backend**: Node.js 20, NestJS 10, TypeORM 0.3, PostgreSQL 15.
- **Frontend**: React 18, Vite 5, TypeScript 5, Tailwind.
- Миграции: TypeORM CLI; env через `dotenv/config`.

## Команды (рекомендация)
- backend: `npm run build`, `TS_NODE=true npm run migration:generate`, `TS_NODE=true npm run migration:run`, `npm run start:dev`.
- frontend: `npm i && npm run dev`.
- docker db: `docker compose up -d db`.

## .env
- PG_HOST, PG_PORT, PG_DATABASE, PG_USER, PG_PASSWORD
- WORKING_DAYS=[true,true,true,true,true,false,false]
- TAIGA_BASE_URL, TAIGA_USERNAME, TAIGA_PASSWORD
