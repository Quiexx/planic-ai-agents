-- Planic DB Schema (aligned with ADR-001..008)
-- ⚠ Любые изменения требуют запись в docs/QUESTIONS.md и ADR в docs/adr/

BEGIN;

-- Projects (per-project settings)
CREATE TABLE IF NOT EXISTS projects (
	id TEXT PRIMARY KEY,
	name TEXT NOT NULL,
	hours_per_week NUMERIC(5,2) NOT NULL DEFAULT 40,
	working_days BOOLEAN[] NOT NULL, -- длина 7, Пн..Вс
	estimation_coefficient NUMERIC(4,2) NOT NULL DEFAULT 1.5,
	epics_csv_url TEXT NOT NULL,
	userstories_csv_url TEXT NOT NULL,
	tasks_csv_url TEXT NOT NULL,
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Users (identity + auth-ready)
CREATE TABLE IF NOT EXISTS users (
	id TEXT PRIMARY KEY,
	login TEXT NOT NULL UNIQUE,
	full_name TEXT,
	password_hash TEXT
);

-- Status mapping per project
CREATE TABLE IF NOT EXISTS statuses_map (
	project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
	source_status TEXT NOT NULL,
	canonical TEXT NOT NULL CHECK (canonical IN ('start','finish')),
	PRIMARY KEY (project_id, source_status)
);

-- Epics
CREATE TABLE IF NOT EXISTS epics (
	taiga_id TEXT PRIMARY KEY,
	project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
	ref TEXT NOT NULL,
	subject TEXT NOT NULL,
	assigned_to_user_id TEXT REFERENCES users(id),
	status TEXT,
	epics_order NUMERIC(20,0),
	plan_start_date DATE,
	start_date DATE,
	finish_date DATE,
	deleted_at TIMESTAMPTZ,
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	UNIQUE (project_id, ref)
);

-- User stories
CREATE TABLE IF NOT EXISTS userstories (
	taiga_id TEXT PRIMARY KEY,
	project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
	ref TEXT NOT NULL,
	subject TEXT NOT NULL,
	assigned_to_user_id TEXT REFERENCES users(id),
	status TEXT,
	sprint_order NUMERIC(20,0),
	plan_start_date DATE,
	start_date DATE,
	finish_date DATE,
	deleted_at TIMESTAMPTZ,
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	UNIQUE (project_id, ref)
);

-- Many-to-many: stories to epics by refs within project
CREATE TABLE IF NOT EXISTS story_epics (
	project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
	story_ref TEXT NOT NULL,
	epic_ref TEXT NOT NULL,
	PRIMARY KEY (project_id, story_ref, epic_ref),
	FOREIGN KEY (project_id, story_ref) REFERENCES userstories(project_id, ref) ON DELETE CASCADE,
	FOREIGN KEY (project_id, epic_ref) REFERENCES epics(project_id, ref) ON DELETE CASCADE
);

-- Tasks
CREATE TABLE IF NOT EXISTS tasks (
	taiga_id TEXT PRIMARY KEY,
	project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
	ref TEXT NOT NULL,
	subject TEXT NOT NULL,
	user_story_ref TEXT,
	assigned_to_user_id TEXT REFERENCES users(id),
	status TEXT,
	us_order NUMERIC(20,0),
	estimated_hours_min NUMERIC(10,2),
	estimated_hours_max NUMERIC(10,2),
	plan_start_date DATE,
	start_date DATE,
	finish_date DATE,
	deleted_at TIMESTAMPTZ,
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	UNIQUE (project_id, ref),
	FOREIGN KEY (project_id, user_story_ref) REFERENCES userstories(project_id, ref)
);

-- Unified dependencies: item blocked by another item (across types)
CREATE TABLE IF NOT EXISTS item_blocks (
	project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
	from_type TEXT NOT NULL CHECK (from_type IN ('epic','story','task')),
	from_ref TEXT NOT NULL,
	to_type TEXT NOT NULL CHECK (to_type IN ('epic','story','task')),
	to_ref TEXT NOT NULL,
	PRIMARY KEY (project_id, from_type, from_ref, to_type, to_ref)
);
CREATE INDEX IF NOT EXISTS idx_item_blocks_from ON item_blocks(project_id, from_type, from_ref);
CREATE INDEX IF NOT EXISTS idx_item_blocks_to ON item_blocks(project_id, to_type, to_ref);

-- Global holidays (date-level)
CREATE TABLE IF NOT EXISTS holidays (
	day DATE PRIMARY KEY,
	name TEXT
);

-- User absences (date-level)
CREATE TABLE IF NOT EXISTS absences (
	user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
	day DATE NOT NULL,
	hours NUMERIC(5,2) NOT NULL DEFAULT 8,
	PRIMARY KEY (user_id, day)
);

-- Precomputed per-day plan for each work item
CREATE TABLE IF NOT EXISTS work_item_days (
	project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
	item_type TEXT NOT NULL CHECK (item_type IN ('epic','story','task')),
	item_ref TEXT NOT NULL,
	assignee_user_id TEXT REFERENCES users(id),
	day DATE NOT NULL,
	optimistic_hours NUMERIC(5,2) NOT NULL DEFAULT 0,
	buffer_hours NUMERIC(5,2) NOT NULL DEFAULT 0,
	PRIMARY KEY (project_id, item_type, item_ref, day)
);
CREATE INDEX IF NOT EXISTS idx_work_item_days_day ON work_item_days(day);
CREATE INDEX IF NOT EXISTS idx_work_item_days_assignee ON work_item_days(assignee_user_id);

-- Aggregated per-user per-day resource load
CREATE TABLE IF NOT EXISTS resource_days (
	project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
	assignee_user_id TEXT REFERENCES users(id),
	day DATE NOT NULL,
	optimistic_hours NUMERIC(5,2) NOT NULL DEFAULT 0,
	buffer_hours NUMERIC(5,2) NOT NULL DEFAULT 0,
	PRIMARY KEY (project_id, assignee_user_id, day)
);
CREATE INDEX IF NOT EXISTS idx_resource_days_day ON resource_days(day);

-- Raw CSV rows for diagnostics (optional)
CREATE TABLE IF NOT EXISTS raw_csv_rows (
	id BIGSERIAL PRIMARY KEY,
	project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
	entity_type TEXT NOT NULL CHECK (entity_type IN ('epic','story','task')),
	source_file TEXT,
	row_data JSONB NOT NULL,
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMIT;
