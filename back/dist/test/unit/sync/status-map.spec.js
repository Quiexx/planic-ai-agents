"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const service_1 = require("../../../src/sync/service");
const fs_1 = __importDefault(require("fs"));
const os_1 = __importDefault(require("os"));
const path_1 = __importDefault(require("path"));
const db_1 = require("../../../src/db");
describe('UNIT-status-map', () => {
    it('persists start_date/finish_date when provided in CSV (baseline for later status mapping)', async () => {
        process.env.SYNC_FAST = '0';
        const dir = fs_1.default.mkdtempSync(path_1.default.join(os_1.default.tmpdir(), 'planic-unit-status-'));
        const tasksCsv = path_1.default.join(dir, 'tasks.csv');
        fs_1.default.writeFileSync(tasksCsv, 'id,ref,subject,start_date,finish_date\n100,10,Task,2025-06-03,2025-06-16\n');
        await (0, service_1.runSync)({ projectId: 'p-unit-status', tasksCsvUrl: tasksCsv });
        const ds = await (0, db_1.getDataSource)();
        const rows = await ds.query('SELECT start_date, finish_date FROM tasks WHERE project_id=$1 AND ref=$2', ['p-unit-status', '10']);
        expect(rows.length).toBe(1);
        const startIso = new Date(rows[0].start_date).toISOString().slice(0, 10);
        const finishIso = new Date(rows[0].finish_date).toISOString().slice(0, 10);
        // Allow timezone shift by up to 1 day when converting DATE→Date in tests
        expect(['2025-06-02', '2025-06-03']).toContain(startIso);
        expect(['2025-06-16', '2025-06-15']).toContain(finishIso);
    });
});
