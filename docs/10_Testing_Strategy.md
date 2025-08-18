# Testing Strategy

## Unit
- Normalize estimates (1.5×; обратный расчёт; неотрицательные; коэффициент проекта).
- CSV parser: BOM, `,`/`;`, пустые строки, лишние/недостающие колонки, синонимы заголовков.
- Orders: parse as BigInt/string; сравнение/сортировка (включая `1748870072906`).
- Calendar utils: isWorkingDay (mask, holidays, absences), дневная доступность.

## Integration
- Projects: `POST /projects` создаёт проект с URL-ами CSV; `/sync` по умолчанию берёт URL-ы из БД; оверрайд URL-ов в теле работает.
- Absences: `POST /projects/{id}/absences` (диапазон) → разворот в по‑дневные записи; `GET` фильтры по userId/from/to; `DELETE` по диапазону и по дню.
- Sync: idempotent upsert по `taiga_id`; связи (story↔epic, item_blocks), warnings на «грязных» строках; REST история (моки, retry, created_at).
- Planning: кейс A/B (5–10ч и 8–16ч, 8ч/день), приоритет по зависимостям/порядку, `plan_start_date` «не раньше чем», без перегруза в min; буфер ограничен дневной доступностью и может идти в тот же день после min той же задачи; запрет старта в прошлое; иерархические ограничения стартов; роллап дат родителя.

## E2E (smoke)
- Создать проект → Sync+Recalc → Gantt/Resources непустые, имя исполнителя отображается, диапазон дат работает, полосы непрерывные, sticky видны.
- CRUD отсутствий: создать отпуск диапазоном → уменьшение доступности отражается в Resource Plan; удаление восстанавливает доступность.

## Artifacts
- Контрольные JSON: `samples/expected/gantt.json`, `samples/expected/resources.json`.
- Скриншоты UI Gantt/Resource после сценария.

## Performance (informal)
- Рендер 1k строк < 2s на dev‑машине; расчёт плана ≤ 10s для 10k задач (ориентир).


После ответа на QUESTION/GAP — обязан создаваться ADR при изменении контрактов или процессов.