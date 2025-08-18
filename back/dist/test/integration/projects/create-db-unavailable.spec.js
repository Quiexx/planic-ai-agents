"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
// PACK_1_IMPORT — Projects Create (integration): DB unavailable → 5xx (no synthetic 201)
describe('PACK_1_IMPORT — Projects Create (DB unavailable)', () => {
    const base = process.env.E2E_BASE_URL || 'http://localhost:3000';
    it('returns 5xx when DB is not configured/available (or 201 if DB is present in env)', async () => {
        const payload = {
            name: 'Proj DB Down',
            epicsCsvUrl: 'https://example.com/epics.csv',
            userstoriesCsvUrl: 'https://example.com/userstories.csv',
            tasksCsvUrl: 'https://example.com/tasks.csv',
        };
        const res = await (0, supertest_1.default)(base).post('/projects').send(payload);
        if (process.env.DATABASE_URL) {
            expect(res.status).toBe(201);
        }
        else {
            expect([500, 503]).toContain(res.status);
        }
    });
});
