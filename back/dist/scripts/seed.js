"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const typeorm_1 = require("typeorm");
async function main() {
    const url = process.env.DATABASE_URL;
    if (!url) {
        console.error('seed: DATABASE_URL is not set');
        process.exit(1);
    }
    const ds = new typeorm_1.DataSource({ type: 'postgres', url, entities: [], synchronize: false, logging: false });
    await ds.initialize();
    try {
        // Ensure projects/users tables exist
        await ds.query(`SELECT 1 FROM projects LIMIT 1`).catch(() => { throw new Error('projects table not found; run migrations first'); });
        await ds.query(`SELECT 1 FROM users LIMIT 1`).catch(() => { throw new Error('users table not found; run migrations first'); });
        // Seed users
        await ds.query(`INSERT INTO users (id, login, full_name, password_hash) VALUES ($1,$2,$3,$4) ON CONFLICT (id) DO NOTHING`, ['u-alice', 'alice', 'Alice', '']);
        await ds.query(`INSERT INTO users (id, login, full_name, password_hash) VALUES ($1,$2,$3,$4) ON CONFLICT (id) DO NOTHING`, ['u-bob', 'bob', 'Bob', '']);
        await ds.query(`INSERT INTO users (id, login, full_name, password_hash) VALUES ($1,$2,$3,$4) ON CONFLICT (id) DO NOTHING`, ['u-carol', 'carol', 'Carol', '']);
        // Seed project
        await ds.query(`INSERT INTO projects (id, name, hours_per_week, working_days, estimation_coefficient, epics_csv_url, userstories_csv_url, tasks_csv_url)
			VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
			ON CONFLICT (id) DO NOTHING`, [
            'p-demo', 'Demo Project', 40, [true, true, true, true, true, false, false], 1.5,
            'https://example.com/epics.csv', 'https://example.com/userstories.csv', 'https://example.com/tasks.csv'
        ]);
        console.log('seed: done');
    }
    finally {
        await ds.destroy();
    }
}
main().catch((e) => { console.error(e); process.exit(1); });
