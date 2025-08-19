"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
// PACK_1_IMPORT — Projects Delete (integration)
describe('PACK_1_IMPORT — Projects Delete (integration)', () => {
    const base = process.env.E2E_BASE_URL || 'http://localhost:3000';
    it('DELETE /projects/{id} returns 204 after creating a project', async () => {
        const payload = {
            name: 'Proj To Delete',
            epicsCsvUrl: 'https://example.com/epics.csv',
            userstoriesCsvUrl: 'https://example.com/userstories.csv',
            tasksCsvUrl: 'https://example.com/tasks.csv',
        };
        const createRes = await (0, supertest_1.default)(base).post('/projects').send(payload);
        expect(createRes.status).toBe(201);
        const id = String(createRes.body.id);
        const delRes = await (0, supertest_1.default)(base).delete(`/projects/${id}`);
        expect(delRes.status).toBe(204);
    });
});
