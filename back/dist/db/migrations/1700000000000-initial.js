"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Initial1700000000000 = void 0;
class Initial1700000000000 {
    constructor() {
        this.name = 'Initial1700000000000';
    }
    async up(queryRunner) {
        const statements = [
            'CREATE SCHEMA IF NOT EXISTS public',
            'SET search_path TO public',
            `CREATE TABLE IF NOT EXISTS projects (
				id TEXT PRIMARY KEY,
				name TEXT NOT NULL,
				hours_per_week NUMERIC(5,2) NOT NULL DEFAULT 40,
				working_days BOOLEAN[] NOT NULL,
				estimation_coefficient NUMERIC(4,2) NOT NULL DEFAULT 1.5,
				epics_csv_url TEXT NOT NULL,
				userstories_csv_url TEXT NOT NULL,
				tasks_csv_url TEXT NOT NULL,
				created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
				updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
			)`,
            // add indexes to support search/sort for projects list
            'CREATE INDEX IF NOT EXISTS idx_projects_name ON projects(name)',
            'CREATE INDEX IF NOT EXISTS idx_projects_created_at ON projects(created_at)',
            `CREATE TABLE IF NOT EXISTS users (
				id TEXT PRIMARY KEY,
				login TEXT NOT NULL UNIQUE,
				full_name TEXT,
				password_hash TEXT
			)`,
            `CREATE TABLE IF NOT EXISTS statuses_map (
				project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
				source_status TEXT NOT NULL,
				canonical TEXT NOT NULL CHECK (canonical IN ('start','finish')),
				PRIMARY KEY (project_id, source_status)
			)`,
            `CREATE TABLE IF NOT EXISTS epics (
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
			)`,
            `CREATE TABLE IF NOT EXISTS userstories (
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
			)`,
            `CREATE TABLE IF NOT EXISTS story_epics (
				project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
				story_ref TEXT NOT NULL,
				epic_ref TEXT NOT NULL,
				PRIMARY KEY (project_id, story_ref, epic_ref),
				FOREIGN KEY (project_id, story_ref) REFERENCES userstories(project_id, ref) ON DELETE CASCADE,
				FOREIGN KEY (project_id, epic_ref) REFERENCES epics(project_id, ref) ON DELETE CASCADE
			)`,
            `CREATE TABLE IF NOT EXISTS tasks (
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
			)`,
            `CREATE TABLE IF NOT EXISTS item_blocks (
				project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
				from_type TEXT NOT NULL CHECK (from_type IN ('epic','story','task')),
				from_ref TEXT NOT NULL,
				to_type TEXT NOT NULL CHECK (to_type IN ('epic','story','task')),
				to_ref TEXT NOT NULL,
				PRIMARY KEY (project_id, from_type, from_ref, to_type, to_ref)
			)`,
            'CREATE INDEX IF NOT EXISTS idx_item_blocks_from ON item_blocks(project_id, from_type, from_ref)',
            'CREATE INDEX IF NOT EXISTS idx_item_blocks_to ON item_blocks(project_id, to_type, to_ref)',
            `CREATE TABLE IF NOT EXISTS holidays (
				day DATE PRIMARY KEY,
				name TEXT
			)`,
            `CREATE TABLE IF NOT EXISTS absences (
				user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
				day DATE NOT NULL,
				hours NUMERIC(5,2) NOT NULL DEFAULT 8,
				PRIMARY KEY (user_id, day)
			)`,
            `CREATE TABLE IF NOT EXISTS work_item_days (
				project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
				item_type TEXT NOT NULL CHECK (item_type IN ('epic','story','task')),
				item_ref TEXT NOT NULL,
				assignee_user_id TEXT REFERENCES users(id),
				day DATE NOT NULL,
				optimistic_hours NUMERIC(5,2) NOT NULL DEFAULT 0,
				buffer_hours NUMERIC(5,2) NOT NULL DEFAULT 0,
				PRIMARY KEY (project_id, item_type, item_ref, day)
			)`,
            'CREATE INDEX IF NOT EXISTS idx_work_item_days_day ON work_item_days(day)',
            'CREATE INDEX IF NOT EXISTS idx_work_item_days_assignee ON work_item_days(assignee_user_id)',
            `CREATE TABLE IF NOT EXISTS resource_days (
				project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
				assignee_user_id TEXT REFERENCES users(id),
				day DATE NOT NULL,
				optimistic_hours NUMERIC(5,2) NOT NULL DEFAULT 0,
				buffer_hours NUMERIC(5,2) NOT NULL DEFAULT 0,
				PRIMARY KEY (project_id, assignee_user_id, day)
			)`,
            'CREATE INDEX IF NOT EXISTS idx_resource_days_day ON resource_days(day)',
            `CREATE TABLE IF NOT EXISTS raw_csv_rows (
				id BIGSERIAL PRIMARY KEY,
				project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
				entity_type TEXT NOT NULL CHECK (entity_type IN ('epic','story','task')),
				source_file TEXT,
				row_data JSONB NOT NULL,
				created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
			)`
        ];
        for (const sql of statements) {
            await queryRunner.query(sql);
        }
    }
    async down(queryRunner) {
        await queryRunner.query(`
		DROP TABLE IF EXISTS raw_csv_rows;
		DROP INDEX IF EXISTS idx_resource_days_day;
		DROP TABLE IF EXISTS resource_days;
		DROP INDEX IF EXISTS idx_work_item_days_assignee;
		DROP INDEX IF EXISTS idx_work_item_days_day;
		DROP TABLE IF EXISTS work_item_days;
		DROP TABLE IF EXISTS absences;
		DROP TABLE IF EXISTS holidays;
		DROP INDEX IF EXISTS idx_item_blocks_to;
		DROP INDEX IF EXISTS idx_item_blocks_from;
		DROP TABLE IF EXISTS item_blocks;
		DROP TABLE IF EXISTS tasks;
		DROP TABLE IF EXISTS story_epics;
		DROP TABLE IF EXISTS userstories;
		DROP TABLE IF EXISTS epics;
		DROP TABLE IF EXISTS statuses_map;
		DROP TABLE IF EXISTS users;
		DROP INDEX IF EXISTS idx_projects_created_at;
		DROP INDEX IF EXISTS idx_projects_name;
		DROP TABLE IF EXISTS projects;
		`);
    }
}
exports.Initial1700000000000 = Initial1700000000000;
