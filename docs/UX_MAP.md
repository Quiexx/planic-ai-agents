# UX Action Map (CTA → Endpoint → State → Page)

> Источник истины для implement: **только** перечисленные здесь CTA/Pages снимают моки в рамках FP (после формирования WORKPLAN).
> На старте НЕТ привязки к FP. Колонка FP появится позже как отдельная таблица «FP Assignment».

| CTA_ID | Page (React) | Route | Mock Status (mock/mixed/real/unknown) | Endpoint(s) (method path) | State keys | Notes |
|---|---|---|---|---|---|---|
| CTA-001 | front/src/pages/Home.tsx | / | real | GET /projects | projects.items, projects.page, projects.size, projects.total | Элементы списка кликабельны → переход на `/projects/{id}`; убрать ссылки Gantt/Resources/Import; на Home скрыть левую/правую панели и навигацию в шапке; «Planic» в шапке — ссылка на Home |
| CTA-002 | front/src/pages/ProjectNew.tsx | /project/new | real | POST /projects | createProject.status | Сабмит формы создания проекта → переход на страницу проекта |
| CTA-003 | front/src/pages/Import.tsx | /import | unknown | POST /projects/{projectId}/sync | syncResult.imported, syncResult.warnings | 207 → таблица предупреждений; 200 → «Импорт выполнен» |
| CTA-004 | front/src/pages/Gantt.tsx | /gantt | unknown | GET /projects/{projectId}/gantt?from&to | gantt.items, range.from, range.to | Изменение диапазона дат триггерит загрузку |
| CTA-005 | front/src/pages/Resources.tsx | /resources | unknown | GET /projects/{projectId}/resources?from&to | resources.rows, range.from, range.to | Изменение диапазона дат триггерит загрузку |
| CTA-006 | front/src/pages/Settings.tsx | /projects/{projectId}/settings | unknown | POST/GET/DELETE /projects/{projectId}/settings | absences.lastCreated | Создание отсутствий диапазоном; UI размещён на странице настроек проекта |
| CTA-007 | front/src/pages/Import.tsx | /import | unknown | POST /projects/{projectId}/recalc | recalc.status | Явный пересчёт без импорта (опционально)
| CTA-008 | front/src/pages/Project.tsx | /projects/{projectId} | real | GET /projects/{projectId} | project.item | Отображать name и createdAt; навигация на settings/import/gantt/resources; добавить кнопку удаления проекта (модалка подтверждения) |
| CTA-009 | front/src/pages/Project.tsx | /projects/{projectId} | unknown | DELETE /projects/{projectId} | delete.status | Удаление проекта: подтверждение → DELETE → переход на Home |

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
| CTA-006 | front/src/pages/Settings.tsx | POST/GET/DELETE /projects/{projectId}/settings | FP005 |
| CTA-007 | front/src/pages/Import.tsx | POST /projects/{projectId}/recalc | FP006 |
| CTA-008 | front/src/pages/Project.tsx | GET /projects/{projectId} | FP001 |
| CTA-009 | front/src/pages/Project.tsx | DELETE /projects/{projectId} | FP001 |

### System Design (per CTA)

```mermaid
sequenceDiagram
  autonumber
  participant U as User
  participant H as Home.tsx
  participant API as Backend API
  U->>H: Open '/'
  H->>API: GET /projects?page&size&search
  API-->>H: 200 items/page/size/total
  U->>H: Click project in list
  H-->>U: Navigate to /projects/{id}
```

```mermaid
sequenceDiagram
  autonumber
  participant U as User
  participant P as Project.tsx
  participant API as Backend API
  U->>P: Open '/projects/{id}'
  P->>API: GET /projects/{id}
  API-->>P: 200 Project
  U->>P: Click Delete (confirm)
  P->>API: DELETE /projects/{id}
  API-->>P: 204 No Content
  P-->>U: Navigate to Home
```

### System Interaction Overview (FP001)

```mermaid
flowchart TD
  subgraph Frontend
    Home[Home.tsx]
    ProjectNew[ProjectNew.tsx]
    ProjectPage[Project.tsx]
  end
  subgraph Backend
    Ctlr[/Projects Controller/]
    DB[(PostgreSQL)]
  end
  Home -- GET /projects --> Ctlr
  Home -- click item --> ProjectPage
  ProjectNew -- POST /projects --> Ctlr
  ProjectNew -- navigate --> ProjectPage
  ProjectPage -- GET /projects/{id} --> Ctlr
  ProjectPage -- DELETE /projects/{id} --> Ctlr
  Ctlr -- SQL --> DB
  Ctlr -- JSON --> Home & ProjectPage
```
