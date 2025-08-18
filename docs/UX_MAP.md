# UX Action Map (CTA → Endpoint → State → Page)

> Источник истины для implement: **только** перечисленные здесь CTA/Pages снимают моки в рамках FP (после формирования WORKPLAN).
> На старте НЕТ привязки к FP. Колонка FP появится позже как отдельная таблица «FP Assignment».

| CTA_ID | Page (React) | Route | Mock Status (mock/mixed/real/unknown) | Endpoint(s) (method path) | State keys | Notes |
|---|---|---|---|---|---|---|
| CTA-001 | front/src/pages/Home.tsx | / | unknown | GET /projects | projects.items, projects.page, projects.size, projects.total | Загрузка списка проектов при монтировании/обновлении параметров |
| CTA-002 | front/src/pages/ProjectNew.tsx | /project/new | unknown | POST /projects | createProject.status | Сабмит формы создания проекта, затем возврат на Home |
| CTA-003 | front/src/pages/Import.tsx | /import | unknown | POST /projects/{projectId}/sync | syncResult.imported, syncResult.warnings | 207 → таблица предупреждений; 200 → «Импорт выполнен» |
| CTA-004 | front/src/pages/Gantt.tsx | /gantt | unknown | GET /projects/{projectId}/gantt?from&to | gantt.items, range.from, range.to | Изменение диапазона дат триггерит загрузку |
| CTA-005 | front/src/pages/Resources.tsx | /resources | unknown | GET /projects/{projectId}/resources?from&to | resources.rows, range.from, range.to | Изменение диапазона дат триггерит загрузку |
| CTA-006 | (TODO: page) | (TBD) | unknown | POST /projects/{projectId}/absences | absences.lastCreated | Создание отсутствий диапазоном; требуется подтверждение целевой страницы |
| CTA-007 | front/src/pages/Import.tsx | /import | unknown | POST /projects/{projectId}/recalc | recalc.status | Явный пересчёт без импорта (опционально)

### Notes
- Каждая строка — единица возможной реализации.
- Если страница частично реальная, ставим `mixed` и явно перечисляем, где моки остаются.
- Источник соответствий CTA↔Endpoint — `docs-old/Coverage.md` и ADR‑2025‑08‑18 (Rescue). Фильтры `assigneeLogin/status/types` для Gantt/Resources в MVP не используются (см. ANSWERS 2025‑08‑15).

### FP Assignment
| CTA_ID | Page | Endpoint(s) | Assigned FP |
|---|---|---|---|
| CTA-001 | front/src/pages/Home.tsx | GET /projects | FP001 |
| CTA-002 | front/src/pages/ProjectNew.tsx | POST /projects | FP001 |
| CTA-003 | front/src/pages/Import.tsx | POST /projects/{projectId}/sync | FP002 |
| CTA-004 | front/src/pages/Gantt.tsx | GET /projects/{projectId}/gantt | FP003 |
| CTA-005 | front/src/pages/Resources.tsx | GET /projects/{projectId}/resources | FP004 |
| CTA-006 | front/src/pages/Settings.tsx | POST/GET/DELETE /projects/{projectId}/absences | FP005 |
| CTA-007 | front/src/pages/Import.tsx | POST /projects/{projectId}/recalc | FP006 |
