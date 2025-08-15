"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const typeorm_1 = require("typeorm");
const _1700000000000_initial_1 = require("../../../db/migrations/1700000000000-initial");
describe('PACK_0_SKELETON — DB migrations baseline', () => {
    it('applies initial migrations matching docs/03_Data_Model.sql on a clean DB', async () => {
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
            // verify a few objects exist (tables + indexes)
            const tableExists = async (table) => {
                const [schema, name] = table.includes('.') ? table.split('.') : ['public', table];
                const rows = await ds.query(`SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema=$1 AND table_name=$2) AS e`, [schema, name]);
                return rows?.[0]?.e === true;
            };
            const indexExists = async (indexFqn) => {
                const rows = await ds.query(`SELECT to_regclass($1) IS NOT NULL AS e`, [indexFqn]);
                return rows?.[0]?.e === true;
            };
            expect(await tableExists('public.projects')).toBe(true);
            expect(await tableExists('public.users')).toBe(true);
            expect(await tableExists('public.epics')).toBe(true);
            expect(await tableExists('public.userstories')).toBe(true);
            expect(await tableExists('public.tasks')).toBe(true);
            expect(await tableExists('public.item_blocks')).toBe(true);
            expect(await indexExists('public.idx_item_blocks_from')).toBe(true);
            expect(await indexExists('public.idx_work_item_days_day')).toBe(true);
            expect(await indexExists('public.idx_resource_days_day')).toBe(true);
        }
        finally {
            await ds.destroy();
        }
    });
});
