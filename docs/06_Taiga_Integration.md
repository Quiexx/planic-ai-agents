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

## Хранение CSV URL-ов (per-project)
- При создании проекта сохраняются: `epics_csv_url`, `userstories_csv_url`, `tasks_csv_url`.
- При вызове `/projects/{projectId}/sync` по умолчанию используются сохранённые URL-ы; переданные в теле запроса URL-ы — опциональный оверрайд.

## REST история статусов
- Аутентификация: `TAIGA_USERNAME`/`TAIGA_PASSWORD` → `/auth` → Bearer.
- По объектам (tasks, userstories, epics) запрашивается полная история (без пагинации) `GET /api/v1/history/<entity>/<entity_id>`.
- Статус: `status|to|to_status` → `toLowerCase()`; маппинг статусов на `start`/`finish` настраивается per-project в UI. Дефолт: (`Developing`,`In Progress`) → `start`, (`Done`) → `finish`.
- Дата события: каноничное поле — `created_at` (синонимы: `created|date|change_date`). Берём first `start` и last `finish`.
- Retry: 3× (500/1000/2000 мс), timeout 15с; расписание синка — не чаще 1 раза в час на проект + ручной запуск.
