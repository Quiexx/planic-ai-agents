# RUNBOOK — как запускать и проверять

## Требования
- Node.js 20.x, PNPM/NPM
- Docker + Postgres (локально)
- Порты: API 3000, DB 5432

## Первый запуск
```bash
# корень репо
npm install
# база (если нужна)
docker run --name planic-db -e POSTGRES_PASSWORD=pass -e POSTGRES_USER=user -e POSTGRES_DB=planic -p 5432:5432 -d postgres:15
# бэкенд
cp back/.env.example back/.env
npm -w back run migrate
npm -w back run dev
# фронт
npm -w front run dev
```

## Тесты

```bash
npm -w back run test
npm -w back run test:e2e
npm -w front run test
```

## Где искать артефакты

- `examples/csv/*` — входные данные
- `artifacts/` — агент складывает контрольные JSON и скриншоты
- `docs/GAPS.md`, `docs/QUESTIONS.md`, `docs/ANSWERS.md`, `docs/adr/*` — решение пробелов

## Политика изменений

- Любые правки DDL/OpenAPI → PR + ADR
- Перед реализацией: агент дополняет GAPS/QUESTIONS, ждёт ответов
- TDD: красные тесты → код → зелёные → артефакты