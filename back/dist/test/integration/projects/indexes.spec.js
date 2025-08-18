"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const typeorm_1 = require("typeorm");
const _1700000000000_initial_1 = require("../../../db/migrations/1700000000000-initial");
// PACK_1_IMPORT — DB indexes for projects list: search(name) and sort(created_at)
describe('PACK_1_IMPORT — Projects DB indexes', () => {
    it('has indexes on projects(name) and projects(created_at) for search/sort', async () => {
        const url = process.env.DATABASE_URL;
        if (!url)
            throw new Error('DATABASE_URL is not configured for integration tests');
        const ds = new typeorm_1.DataSource({ type: 'postgres', url, entities: [], synchronize: false, logging: false });
        await ds.initialize();
        try {
            const runner = ds.createQueryRunner();
            await runner.connect();
            await new _1700000000000_initial_1.Initial1700000000000().up(runner);
            await runner.release();
            const indexExists = async (indexFqn) => {
                const rows = await ds.query(`SELECT to_regclass($1) IS NOT NULL AS e`, [indexFqn]);
                return rows?.[0]?.e === true;
            };
            expect(await indexExists('public.idx_projects_name')).toBe(true);
            expect(await indexExists('public.idx_projects_created_at')).toBe(true);
        }
        finally {
            await ds.destroy();
        }
    });
});
