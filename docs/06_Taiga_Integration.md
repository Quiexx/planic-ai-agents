# Taiga Integration — CSV/REST

## CSV поля (названия и синонимы)
Обязательные:
- `id`
- `ref`
- `subject|title`
- `assigned_to|assigned to` (логин Taiga)
Необязательные:
- `estimated_hours_min|min_estimate|min_hours`
- `estimated_hours_max|max_estimate|max_hours`
- `plan_start_date|plan start`
- `start_date|manual_start`
- `finish_date|manual_finish`
- `us_order|task_order`
- `sprint_order|story_order`
- `epics_order|epic_order`
- `blocked_by_refs|blocked by`
Правила: см. SRS (устойчивое парсирование, auto delimiter `,`/`;`).

## REST история статусов
- Аутентификация: `TAIGA_USERNAME`/`TAIGA_PASSWORD` → `/auth` → Bearer.
- По объектам (tasks, userstories, epics) запрос истории.
- Статус: `status|to|to_status` → `toLowerCase()`.
- Дата: `created|date|change_date` (ISO). Берём first start/last finish.
- Retry: 3× (500/1000/2000 мс), timeout 15с.
