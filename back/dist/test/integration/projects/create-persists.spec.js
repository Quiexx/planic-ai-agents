"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const db_1 = require("../../../src/db");
// PACK_1_IMPORT — Projects Create persistence (integration)
describe('PACK_1_IMPORT — Projects Create (integration, DB persistence)', () => {
    const base = process.env.E2E_BASE_URL || 'http://localhost:3000';
    it('persists to DB (row exists) and GET /projects/{id} returns posted name (no fallback)', async () => {
        const payload = {
            name: 'Proj Persist DB',
            epicsCsvUrl: 'https://example.com/epics.csv',
            userstoriesCsvUrl: 'https://example.com/userstories.csv',
            tasksCsvUrl: 'https://example.com/tasks.csv',
        };
        const createRes = await (0, supertest_1.default)(base).post('/projects').send(payload);
        expect(createRes.status).toBe(201);
        const id = String(createRes.body.id);
        // Verify via DB
        const ds = await (0, db_1.getDataSource)();
        const rows = await ds.query(`SELECT id, name FROM projects WHERE id = $1`, [id]);
        expect(rows.length).toBe(1);
        expect(rows[0].name).toBe(payload.name);
        // Verify GET by id returns posted name (not synthetic fallback)
        const getRes = await (0, supertest_1.default)(base).get(`/projects/${id}`);
        expect(getRes.status).toBe(200);
        expect(getRes.body).toHaveProperty('id', id);
        expect(getRes.body).toHaveProperty('name', payload.name);
    });
});
