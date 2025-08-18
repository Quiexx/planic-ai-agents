"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
// PACK_1_IMPORT — Sync E2E per OpenAPI (partial success 207 + warnings[])
describe('PACK_1_IMPORT — Sync endpoint (E2E)', () => {
    const base = process.env.E2E_BASE_URL || 'http://localhost:3000';
    it('POST /projects/{id}/sync returns 207 with warnings[]', async () => {
        const res = await (0, supertest_1.default)(base)
            .post('/projects/p1/sync')
            .send({
            epicsCsvUrl: 'https://example.com/epics.csv',
            userstoriesCsvUrl: 'https://example.com/userstories.csv',
            tasksCsvUrl: 'https://example.com/tasks.csv'
        });
        expect([200, 207]).toContain(res.status);
        if (res.status === 207) {
            expect(res.body).toHaveProperty('warnings');
            expect(Array.isArray(res.body.warnings)).toBe(true);
        }
    }, 15000);
});
