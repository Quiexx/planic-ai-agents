# UX Action Map (CTA → Endpoint → State → Page)

> Источник истины для implement: **только** перечисленные здесь CTA/Pages снимают моки в рамках FP (после формирования WORKPLAN).
> На старте НЕТ привязки к FP. Колонка FP появится позже как отдельная таблица «FP Assignment».

| CTA_ID | Page (React) | Route | Mock Status (mock/mixed/real/unknown) | Endpoint(s) (method path) | State keys | Notes |
|---|---|---|---|---|---|---|
| CTA-001 | src/pages/... | /... | mock | GET /api/... ; POST /api/... | projects[], currentProject | … |

### Notes
- Каждая строка — единица возможной реализации.
- Если страница частично реальная, ставим `mixed` и явно перечисляем, где моки остаются.
