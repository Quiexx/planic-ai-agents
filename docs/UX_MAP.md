# UX Action Map (CTA → Endpoint → State → Page)

> Источник истины для implement: **только** перечисленные здесь CTA/Pages снимают моки в рамках FP (после формирования WORKPLAN).
> На старте НЕТ привязки к FP. Колонка FP появится позже как отдельная таблица «FP Assignment».

| CTA_ID | Page (React) | Route | Mock Status (mock/mixed/real/unknown) | Endpoint(s) (method path) | State keys | Notes |
|---|---|---|---|---|---|---|
| CTA-001 | front/src/pages/Home.tsx | / | real | GET /projects | projects.items, projects.page, projects.size, projects.total | Элементы списка кликабельны → переход на `/projects/{id}`; убрать ссылки Gantt/Resources/Import; на Home скрыть левую/правую панели и навигацию в шапке; «Planic» в шапке — ссылка на Home |
| CTA-002 | front/src/pages/ProjectNew.tsx | /project/new | real | POST /projects | createProject.status | Сабмит формы создания проекта → переход на страницу проекта |
| CTA-003 | front/src/pages/Import.tsx | /projects/{projectId}/import | mock | POST /projects/{projectId}/sync | syncResult.imported, syncResult.warnings | recalc=true (toggle); 207 → таблица предупреждений; 200 → «Импорт выполнен»; поля override для CSV (3 URI) |
| CTA-004 | front/src/pages/Gantt.tsx | /gantt | unknown | GET /projects/{projectId}/gantt?from&to | gantt.items, range.from, range.to | Изменение диапазона дат триггерит загрузку |
| CTA-005 | front/src/pages/Resources.tsx | /resources | unknown | GET /projects/{projectId}/resources?from&to | resources.rows, range.from, range.to | Изменение диапазона дат триггерит загрузку |
| CTA-006 | front/src/pages/Settings.tsx | /projects/{projectId}/settings | unknown | POST/GET/DELETE /projects/{projectId}/settings | absences.lastCreated | Создание отсутствий диапазоном; UI размещён на странице настроек проекта |
| CTA-007 | front/src/pages/Import.tsx | /projects/{projectId}/import | unknown | POST /projects/{projectId}/recalc | recalc.status | Явный пересчёт без импорта (опционально)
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

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant P as Import.tsx
  participant S as FrontStore
  participant C as API Controller(POST /projects/{projectId}/sync)
  participant SV as Service(SyncService)
  participant R as Repo(ProjectsRepo)
  participant FS as FileServer(CSV URLs)

  U->>P: Open '/projects/{projectId}/import'
  U->>P: Click "Sync CSV" (recalc toggle, optional CSV URLs)
  P->>S: dispatch(sync.csv.start)
  S->>C: POST /projects/{projectId}/sync {epicsCsvUrl?, userstoriesCsvUrl?, tasksCsvUrl?, recalc}
  C->>SV: validate & call (CSV phase)
  SV->>FS: GET epics.csv, userstories.csv, tasks.csv
  SV-->>SV: parse + normalize (BOM, commas/semicolons, synonyms)
  SV->>R: upsert epics/userstories/tasks, story_epics; soft-delete missing
  R-->>SV: counts {imported, deleted}
  SV-->>C: {imported, deleted, warnings[]}
  C-->>S: 200/207 {SyncResult}
  S-->>P: update state (imported, warnings)
  P-->>U: render result
```

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant P as Import.tsx
  participant S as FrontStore
  participant C as API Controller(POST /projects/{projectId}/sync)
  participant SV as Service(SyncService)
  participant R as Repo(ProjectsRepo)
  participant CR as CredsRepo(TaigaCredentialsRepo)
  participant AUTH as External(Taiga Auth API)
  participant EXT as External(Taiga History API)

  U->>P: Click "Fetch History"
  P->>S: dispatch(sync.history.start)
  S->>C: POST /projects/{projectId}/sync {recalc}
  C->>SV: validate & call (History phase)
  SV->>CR: load credentials (username/password) by project
  SV->>AUTH: POST https://taiga.7bits.it/api/v1/auth {username,password}
  AUTH-->>SV: 200 {auth_token}
  SV->>EXT: GET https://taiga.7bits.it/api/v1/history/<entity>/<entity_id> (Bearer <token>)
  note right of EXT: entity in [epic,userstory,task]; entity_id from CSV `id`
  SV-->>SV: apply statuses_map → derive start/finish dates
  SV->>R: update status/start_date/finish_date
  R-->>SV: ok
  SV-->>C: {warnings[]}
  C-->>S: 200/207 {SyncResult}
  S-->>P: update state (warnings)
  P-->>U: render warnings if any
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

### System Interaction Overview (FP002)

```mermaid
flowchart LR
  subgraph Frontend
    Import[Import.tsx]
    ST[FrontStore]
  end
  subgraph Backend
    CTRL[Controller: ProjectsController (/sync)]
    SVC[Service: SyncService]
    REPO[Repo: ProjectsRepo]
    DB[(PostgreSQL)]
  end
  EXT[External: Taiga API + CSV]

  Import --> ST --> CTRL --> SVC --> REPO --> DB
  SVC --> EXT
```

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant P as ProjectNew.tsx
  participant S as FrontStore
  participant C as API Controller(Projects)
  participant SV as Service(ProjectsService)
  participant R as Repo(ProjectsRepo)

  U->>P: Fill form and click "Create"
  P->>S: dispatch(createProject(payload))
  S->>C: POST /projects {name, urls, hoursPerWeek, workingDays, estimationCoefficient}
  C->>SV: validate & create
  SV->>R: insert Project
  SV-->>C: Project {id, name, ...}
  C-->>S: 201 Created {Project}
  S-->>P: update state {createProject.status=success}
  P-->>U: navigate to /projects/{id}
```

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant P as Project.tsx
  participant S as FrontStore
  participant C as API Controller(Projects)
  participant SV as Service(ProjectsService)
  participant R as Repo(ProjectsRepo)

  U->>P: Click "Delete project" and confirm
  P->>S: dispatch(deleteProject(id))
  S->>C: DELETE /projects/{id}
  C->>SV: delete by id
  SV->>R: remove Project
  SV-->>C: ok
  C-->>S: 204 No Content
  S-->>P: update state {delete.status=success}
  P-->>U: navigate to Home
```

### Data Population Flows (FP002)

```mermaid
flowchart TD
  subgraph CSV Import
    CSV_E[epics.csv]
    CSV_S[userstories.csv]
    CSV_T[tasks.csv]
    PARSE[Parse & Normalize (BOM, ;/, header synonyms)]
    UPSERT_E[Upsert epics]
    UPSERT_S[Upsert userstories]
    UPSERT_T[Upsert tasks]
    REL[Upsert story_epics]
    SOFT[Soft-delete missing]
  end
  DB[(PostgreSQL)]

  CSV_E --> PARSE
  CSV_S --> PARSE
  CSV_T --> PARSE
  PARSE --> UPSERT_E --> DB
  PARSE --> UPSERT_S --> DB
  PARSE --> UPSERT_T --> DB
  PARSE --> REL --> DB
  PARSE --> SOFT --> DB
```

```mermaid
flowchart TD
  subgraph History Fetch
    EXT[Taiga History API]
    MAP[Apply statuses_map (start/finish)]
    DATES[Derive start_date / finish_date]
    UPDATE_E[Update epics]
    UPDATE_S[Update userstories]
    UPDATE_T[Update tasks]
  end
  DB[(PostgreSQL)]

  EXT --> MAP --> DATES
  DATES --> UPDATE_E --> DB
  DATES --> UPDATE_S --> DB
  DATES --> UPDATE_T --> DB
```

### Sync Algorithm (high-level)
- Phase 1 — CSV Import:
  - Validate URLs; download `epics.csv`, `userstories.csv`, `tasks.csv`.
  - Parse with tolerant settings (BOM, delimiter autodetect, header synonyms).
  - Normalize fields; map logins to `users`; build relations `story_epics`.
  - Upsert entities by `taiga_id`; ensure `(project_id, ref)` uniqueness; soft-delete missing.
  - Emit warnings for malformed rows, id conflicts, relation issues.
- Phase 2 — History Fetch:
  - For each entity type, fetch history (backoff on 429/5xx; timeout 15s).
  - Apply `statuses_map` per project; compute `start_date`/`finish_date`.
  - Update status and dates on entities.
  - Aggregate warnings (e.g., unmapped statuses, conflicting dates).
- Optional — Recalc:
  - If `recalc=true`, trigger planning recalculation after data sync.

### History Field Mapping (Taiga → DB)
- Input: `examples/json/taiga_history_api.json` events list per entity
- Common fields:
  - `created_at` → event timestamp (used for ordering only)
  - `key` → `<entity_type>:<entity_id>`; entity_type in `userstories.userstory`, `tasks.task`, `epics.epic`
  - `values_diff.status` → status label transition [old, new]
- Mapping rules (status-only):
  - Entity identity:
    - Extract `entity_type` ∈ {epic, story, task} by parsing `key`
    - Extract `entity_id` (Taiga id) from `key` suffix; match to DB by `taiga_id`
  - Status updates:
    - When `values_diff.status` is present, take the new status label and update `status` in `epics/userstories/tasks`
    - Apply `statuses_map(project_id, source_status) → canonical(start|finish)` to derive dates from status transitions only (no custom attribute dates)
  - Derived dates policy:
    - First event mapped to `start` → set `start_date` if empty
    - First event mapped to `finish` → set `finish_date` if empty; if set earlier → keep earliest consistent per ADR‑001
- Persistence targets (MODEL.sql):
  - `epics(start_date, finish_date, status)` by `taiga_id`
  - `userstories(start_date, finish_date, status)` by `taiga_id`
  - `tasks(start_date, finish_date, status)` by `taiga_id`
- Warnings (ADR‑004 format):
  - `status_unmapped` (details: source status)
  - `entity_missing` (details: entity_type, taiga_id)
