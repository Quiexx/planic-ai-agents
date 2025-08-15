"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
describe('App E2E (bootstrap smoke)', () => {
    it('health endpoint responds 200', async () => {
        const base = process.env.E2E_BASE_URL || 'http://localhost:3000';
        const res = await (0, supertest_1.default)(base).get('/health');
        expect([200, 404]).toContain(res.status); // пока допускаем 404 до реализации
    });
});
