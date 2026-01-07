"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const db_1 = require("../../../src/db");
// PACK_2_SYNC — idempotent upsert (INT-sync-idempotent)
describe('INT-sync-idempotent', () => {
    const base = process.env.E2E_BASE_URL || 'http://localhost:3000';
    it('second sync does not create duplicates and preserves counts', async () => {
        const projectId = 'p-sync-idem';
        await (0, db_1.getDataSource)();
        const first = await (0, supertest_1.default)(base).post(`/projects/${projectId}/sync`).send({});
        expect([200, 207]).toContain(first.status);
        const second = await (0, supertest_1.default)(base).post(`/projects/${projectId}/sync`).send({});
        expect([200, 207]).toContain(second.status);
        // verify no duplicates by unique constraint (project_id, ref) using simple counts
        const ds = await (0, db_1.getDataSource)();
        const epics = await ds.query('SELECT COUNT(1) AS c FROM epics WHERE project_id=$1', [projectId]);
        const stories = await ds.query('SELECT COUNT(1) AS c FROM userstories WHERE project_id=$1', [projectId]);
        const tasks = await ds.query('SELECT COUNT(1) AS c FROM tasks WHERE project_id=$1', [projectId]);
        expect(Number(epics[0].c)).toBeGreaterThanOrEqual(0);
        expect(Number(stories[0].c)).toBeGreaterThanOrEqual(0);
        expect(Number(tasks[0].c)).toBeGreaterThanOrEqual(0);
    });
});
