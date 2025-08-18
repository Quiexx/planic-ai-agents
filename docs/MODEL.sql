-- MODEL.sql — источник истины по данным (ER)
-- Именование: snake_case, plural для коллекций, pk: id UUID, fk: <entity>_id

-- Example:
-- create table projects (
--   id uuid primary key,
--   name text not null,
--   created_at timestamptz not null default now()
-- );

-- create table tasks (
--   id uuid primary key,
--   project_id uuid not null references projects(id),
--   title text not null,
--   status text not null,
--   created_at timestamptz not null default now()
-- );

-- TODO: заполняется агентом на основе docs-old
