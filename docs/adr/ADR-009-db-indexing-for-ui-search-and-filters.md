# ADR-009: DB indexing for UI search/sort and date-range queries (draft)

Status: Accepted
Date: 2025-08-14

Context
- UI needs responsive lists and grids: projects list with search/sort; Gantt and Resources with date-range queries and per-user aggregation.
- Current DDL defines tables and some indexes; additional indexes can materially reduce IO and latency.

Decision (proposed)
- Projects: add composite and single-field indexes
  - CREATE INDEX idx_projects_name ON projects(name);
  - CREATE INDEX idx_projects_created_at ON projects(created_at);
- Work item days (per-item per-day plan): ensure selective access by day and assignee
  - CREATE INDEX idx_work_item_days_day_assignee ON work_item_days(day, assignee_user_id);
- Resource days (per-user per-day aggregate): support range queries by day and assignee
  - CREATE INDEX idx_resource_days_day_assignee ON resource_days(day, assignee_user_id);
- Lookups by ref within project (for joins and constraints)
  - CREATE INDEX idx_epics_project_ref ON epics(project_id, ref);
  - CREATE INDEX idx_userstories_project_ref ON userstories(project_id, ref);
  - CREATE INDEX idx_tasks_project_ref ON tasks(project_id, ref);

Consequences
- Read paths for `/projects` (search/sort), `/projects/{id}/gantt` and `/projects/{id}/resources` (range scans) become index-only or narrow scans.
- Minor write overhead on insert/update; acceptable for MVP per SLO TBD.

Notes
- This ADR does not change DDL now; implement via migrations after confirmation.
- Revisit after adding filters (assignee/status/types) to Gantt in future iterations.
