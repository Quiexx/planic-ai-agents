# Coding Standards

## Общие
- TS strict; ESLint + Prettier.
- Большие числа (порядки/идентификаторы) — без потери точности: DB NUMERIC(20,0), в коде string/bigint.

## Backend
- CSV-парсер строго по опциям; ошибки → warnings[] (а не падение).
- Sync → Recalc только после успеха.
- Любые миграции только через CLI (без прямых ALTER в коде).

## Frontend
- Gantt/Resource на CSS Grid + абсолютные непрерывные полосы.
- Sticky шапка дат и левая панель.
- Везде отображать **имя** исполнителя.
