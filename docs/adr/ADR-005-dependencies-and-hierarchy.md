# ADR-005: Зависимости между сущностями и иерархические ограничения
Дата: 2025-08-13

## Контекст
- Требуется поддержать `blocked_by_ref` не только для задач, но и для userstories.
- Нужны общие зависимости между элементами разных типов (task/story, story/story, task/task, возможно story→epic?).
- В планировщике необходимо учитывать иерархические ограничения: дочерние не могут начинаться раньше родительских; у родителя без ручных дат start/finish берутся по дочерним.
- Ссылки: `docs/05_Planning_Engine.md`, `docs/03_Data_Model.sql` (текущая таблица `task_blocks`).

## Решение (предложение)
- Унифицированная таблица зависимостей `item_blocks`:
  - `project_id`, `from_type` (enum: epic|story|task), `from_ref`, `to_type`, `to_ref`.
  - PK: `(project_id, from_type, from_ref, to_type, to_ref)`.
  - Семантика: запись означает, что элемент `(from_type, from_ref)` «заблокирован» элементом `(to_type, to_ref)` и не может стартовать ранее завершения `to` (с учётом буфера).
- Импорт зависимостей:
  - Для tasks — как сейчас (`blocked_by_refs`).
  - Для userstories — добавить аналогичное поле в импорте (CSV/REST), если доступно; иначе оставить пустым.
- Иерархические ограничения в планировщике:
  - `start(task) ≥ start(parent story)` и `start(story) ≥ start(parent epic)`.
  - Если у родителя нет ручных `start/finish`, то `start(parent) = min(start(children))`, `finish(parent) = max(finish(children))`, `bufferFinish(parent) = max(bufferFinish(children))`.
  - Наследование `plan_start_date` сверху вниз сохраняется.
- Обнаружение циклов распространяется на граф зависимостей `item_blocks` и на иерархию (в т.ч. сквозные циклы недопустимы).

## Последствия
- Потребуются изменения DDL: добавить `item_blocks` (вместо/дополнительно к `task_blocks`), внешние ключи по `(project_id, ref)` и типу.
- В `05_Planning_Engine.md` нужно описать учёт иерархических ограничений и roll-up дат родителя.
- В импорте CSV/REST — поддержать зависимости для userstories (при наличии данных) и валидацию циклов.
- API не меняется на уровне контрактов Gantt/Resources, но логика расчёта меняется.
