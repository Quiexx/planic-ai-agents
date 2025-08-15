"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
describe('PACK_0_SKELETON — OpenAPI contract (stub endpoints)', () => {
    const base = process.env.E2E_BASE_URL || 'http://localhost:3000';
    it('GET /projects supports pagination/filter/sort and returns 200 + payload per schema', async () => {
        const res = await (0, supertest_1.default)(base).get('/projects').query({ search: '', page: 1, size: 20, sort: 'name' });
        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('items');
        expect(Array.isArray(res.body.items)).toBe(true);
        expect(res.body).toHaveProperty('page');
        expect(res.body).toHaveProperty('size');
        expect(res.body).toHaveProperty('total');
    });
    it('POST /projects creates project per ProjectCreateRequest and returns 201 Project', async () => {
        const body = {
            name: 'Test',
            workingDays: [true, true, true, true, true, false, false],
            hoursPerWeek: 40,
            estimationCoefficient: 1.5,
            epicsCsvUrl: 'https://example.com/epics.csv',
            userstoriesCsvUrl: 'https://example.com/userstories.csv',
            tasksCsvUrl: 'https://example.com/tasks.csv'
        };
        const res = await (0, supertest_1.default)(base).post('/projects').send(body);
        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty('id');
        expect(res.body).toHaveProperty('name', 'Test');
    });
});
