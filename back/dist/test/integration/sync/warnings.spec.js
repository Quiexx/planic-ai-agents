"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const os_1 = __importDefault(require("os"));
const path_1 = __importDefault(require("path"));
const supertest_1 = __importDefault(require("supertest"));
const db_1 = require("../../../src/db");
// PACK_2_SYNC — warnings on malformed CSV (INT-sync-warnings)
describe('INT-sync-warnings', () => {
    const base = process.env.E2E_BASE_URL || 'http://localhost:3000';
    it('returns 207 with warnings[] for malformed epics.csv', async () => {
        await (0, db_1.getDataSource)();
        const dir = fs_1.default.mkdtempSync(path_1.default.join(os_1.default.tmpdir(), 'planic-sync-'));
        const epicsCsv = path_1.default.join(dir, 'epics.csv');
        fs_1.default.writeFileSync(epicsCsv, 'id,ref,subject\n , ,Test Epic\n');
        const res = await (0, supertest_1.default)(base).post('/projects/p-sync-warn/sync').send({ epicsCsvUrl: epicsCsv });
        expect([200, 207]).toContain(res.status);
        expect(res.body).toHaveProperty('warnings');
        const warnings = res.body.warnings;
        expect(Array.isArray(warnings)).toBe(true);
        expect(warnings.length).toBeGreaterThan(0);
    });
});
