"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
// PACK_1_IMPORT — Projects Create (E2E): POST 201 + persistence
describe('PACK_1_IMPORT — Projects Create (E2E)', () => {
    const base = process.env.E2E_BASE_URL || 'http://localhost:3000';
    it('POST /projects returns 201 and created project is retrievable', async () => {
        const payload = {
            name: 'Proj From E2E',
            epicsCsvUrl: 'https://example.com/epics.csv',
            userstoriesCsvUrl: 'https://example.com/userstories.csv',
            tasksCsvUrl: 'https://example.com/tasks.csv',
        };
        const createRes = await (0, supertest_1.default)(base).post('/projects').send(payload);
        expect(createRes.status).toBe(201);
        expect(createRes.body).toHaveProperty('id');
        const id = String(createRes.body.id);
        const getRes = await (0, supertest_1.default)(base).get(`/projects/${id}`);
        expect(getRes.status).toBe(200);
        expect(getRes.body).toHaveProperty('id', id);
        const listRes = await (0, supertest_1.default)(base).get('/projects?page=1&size=20&sort=name');
        expect(listRes.status).toBe(200);
        expect(Array.isArray(listRes.body?.items)).toBe(true);
        const found = listRes.body.items.find((p) => String(p.id) === id);
        expect(!!found).toBe(true);
    });
});
