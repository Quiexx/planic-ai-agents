# Coverage — соответствие UI ↔ API/Модель

## Таблица 1. Страницы → эндпоинты/схемы
| Экран | Данные (entity/schema) | Эндпоинты | Фильтры/поля | Пагинация | Сортировка | Ошибки/состояния |
|------|-------------------------|-----------|--------------|-----------|------------|------------------|
| `/` Home | Project list (`Project`) | GET `/projects` | `search` (name), `createdFrom?`, `createdTo?` | `page`,`size` | `sort?=name|createdAt` | 401, 429, 5xx; loading, empty |
| `/gantt?project=:id` | Gantt items (`GanttItem[]` in `GanttResponse`) | GET `/projects/{projectId}/gantt` | `from`,`to` | — | — | 401, 429, 5xx; loading, empty |
| `/resources?project=:id` | Resource grid (`ResourcesResponse`) | GET `/projects/{projectId}/resources` | `from`,`to` | — | — | 401, 429, 5xx; loading, empty |
| `/import?project=:id` (prototype) | Sync result (`SyncResult`) | POST `/projects/{projectId}/sync` | `epicsCsvUrl?`, `userstoriesCsvUrl?`, `tasksCsvUrl?`, `recalc?` | — | — | 400(csv), 207(warnings), 5xx; idle, applying, success, error |
| `/settings?project=:id` | Project settings (`Project`) | GET `/projects/{projectId}`; PUT `/projects/{projectId}` | all Project fields | — | — | 400, 401, 5xx; loading, error, success |
| `/project/new` | Project create (`ProjectCreateRequest` → `Project`) | POST `/projects` | name, workingDays, hoursPerWeek, estimationCoefficient, csv urls | — | — | 400, 5xx; error |
| (future) Global Resources | Resource grid across projects | GET `/resources` | `from`,`to` | — | — | — |

Примечание: фильтры на Gantt/Resources не используются в MVP, оставлены на будущее.

## Таблица 2. Компоненты → поля данных
| Компонент | Поля/формат | Источник (schema) | Примечания (маски, локаль, a11y) |
|-----------|--------------|-------------------|----------------------------------|
| WorkListItem | `ref:string`, `subject:string`, `level:0|1|2`, `assigneeName?:string`, `status` | `GanttItem` | даты ISO (UTC) в Info Panel; список `role="tree"` |
| GanttTimeline | `start:date`, `finish:date`, `zoom` | `GanttResponse.items[*]` | `role="grid"`; `aria-current="date"` для сегодня |
| GanttBar | `start`,`finish`,`bufferFinish`,`status`,`selected` | `GanttItem` | фокус/aria-selected; hover |
| ResourceRow | `assigneeLogin/name`, `cells[{day, optimisticHours, bufferHours}]` | `ResourcesResponse.rows[*]`, `ResourceCell` | округление часов до 0.5h; `role="grid"` |
| Legend | `items[{icon,label}]` | UI | i18n ключи |
| Tabs | `values[], value, onChange` | UI | `role="tablist"` и `tab/tabpanel` |
| TaigaIntegrationForm | `apiUrl, login, password` | `Project` | валидация; `aria-invalid` |
| TeamAvailabilityTable | `executors[{login,fullName,weeklyHours}]` | CSV/UI | `role="table"` |
| InlineAlert | `kind, children` | UI | `role="status"|"alert"` |

## Таблица 3. Состояния UI → коды/ответы API
| Состояние UI | Описание | Что вернуть API | Как показываем |
|--------------|----------|------------------|----------------|
| loading | запрос в процессе | — | скелетоны/спиннер |
| empty | нет данных по фильтрам | `200` + пустые `items/rows` | пустой стейт с подсказкой |
| error400 | ошибка валидации/формы | `400` + `Error` | инлайн-ошибка в форме |
| error401 | не авторизован | `401` + `Error` | редирект/требование логина |
| error429 | rate limit | `429` + `Error` | тост + retry/backoff |
| error5xx | серверная ошибка | `5xx` + `Error` | тост + лог id |
| partial207 | частичный успех sync | `207` + `SyncResult.warnings[]` | таблица предупреждений |

Примечание:
- Поля/форматы — см. `docs/04_API_Contract.yaml` (schemas). Даты в ISO 8601 (UTC), отображение в локали браузера.
- Пагинация для списка проектов — page/size. Остальные представления — диапазон дат через `from/to` без пагинации.

## Автопроверка (Coverage ↔ OpenAPI)
| Экран | Ожидание (UI) | Найдено в OpenAPI | Несоответствие |
|-------|----------------|-------------------|----------------|
| `/` Home / GET /projects | error codes: 401,429,5xx | Только 200; ошибок нет | Отсутствуют 401/429/5xx |
| `/` Home / GET /projects | search=name | `search` есть | — |
| `/` Home / GET /projects | sort by name|createdAt | `sort` enum: name, createdAt | — |
| `/` Home / GET /projects | pagination page,size | `page,size,total` в ответе | — |
| `/gantt` / GET /projects/{id}/gantt | query: from,to | `from,to` есть | — |
| `/gantt` / GET /projects/{id}/gantt | error codes: 401,429,5xx | Только 200 | Отсутствуют 401/429/5xx |
| `/resources` / GET /projects/{id}/resources | query: from,to | `from,to` есть | — |
| `/resources` / GET /projects/{id}/resources | error codes: 401,429,5xx | Только 200 | Отсутствуют 401/429/5xx |
| `/import` / POST /projects/{id}/sync | 207 partial; 400(csv), 5xx | 200,207 есть; 400/5xx нет | Отсутствуют 400/5xx |
| `/settings` / GET /projects/{id} | error codes: 401,5xx | Только 200 | Отсутствуют 401/5xx |
| `/settings` / PUT /projects/{id} | error codes: 400,401,5xx | Только 200 | Отсутствуют 400/401/5xx |
| `/project/new` / POST /projects | error codes: 400,5xx | Только 201 | Отсутствуют 400/5xx |
| (future) Global Resources | GET /resources | Эндпоинт отсутствует | Не реализовано (ожидание на будущее) |
| Error schema usage | Все ошибки возвращают `Error` | `Error` есть в components, но не используется в responses | Ошибка: не задекларированы error responses |

Индексы для сортировки/фильтров (DDL snippets)
- /projects search by `name`:
  - CREATE INDEX idx_projects_name ON projects(name);
- /projects sort by `created_at`:
  - CREATE INDEX idx_projects_created_at ON projects(created_at);
- /gantt range by `day` and optional assignee (на будущее):
  - CREATE INDEX idx_work_item_days_day ON work_item_days(day);
  - CREATE INDEX idx_work_item_days_day_assignee ON work_item_days(day, assignee_user_id);
- /resources range by `day` and optional assignee (на будущее):
  - CREATE INDEX idx_resource_days_day ON resource_days(day);
  - CREATE INDEX idx_resource_days_day_assignee ON resource_days(day, assignee_user_id);

Примечание: индексы зафиксированы в ADR-009 (draft). Реализовывать миграциями после подтверждения.
