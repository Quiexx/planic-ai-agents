# Testing Strategy

## Unit
- Normalize estimates (1.5×; обратный расчёт; неотрицательные).
- CSV parser: BOM, `,`/`;`, пустые строки, лишние/недостающие колонки.
- Orders: parse as BigInt/string; сравнение/сортировка (включая `1748870072906`).
- Calendar utils: isWorkingDay (mask, holidays, absences).

## Integration
- Sync: idempotent upsert по `(project_id,type,taiga_ref)`; relations; warnings на «грязных» строках; REST история (моки, retry).
- Planning: кейс A/B (5–10ч и 8–16ч, 8ч/день), приоритет по зависимостям/порядку, план‑start «не раньше чем», без перегруза.

## E2E (smoke)
- Создать проект → задать CSV → Sync+Recalc → Gantt/Resources непустые, имя исполнителя отображается, диапазон дат работает, полосы непрерывные, sticky видны.

## Artifacts
- Контрольные JSON: `samples/expected/gantt.json`, `samples/expected/resources.json`.
- Скриншоты UI Gantt/Resource после сценария.

## Performance (informal)
- Рендер 1k строк < 2s на dev‑машине; расчёт плана ≤ 10s для 10k задач (ориентир).
