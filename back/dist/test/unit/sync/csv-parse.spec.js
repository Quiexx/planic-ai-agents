"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const os_1 = __importDefault(require("os"));
const path_1 = __importDefault(require("path"));
const service_1 = require("../../../src/sync/service");
describe('UNIT-csv-parse', () => {
    it('parses CSV with BOM and semicolon delimiter and header synonyms', async () => {
        process.env.SYNC_FAST = '1';
        const dir = fs_1.default.mkdtempSync(path_1.default.join(os_1.default.tmpdir(), 'planic-unit-csv-'));
        const epicsCsv = path_1.default.join(dir, 'epics.csv');
        // Include BOM and semicolons; headers with synonyms
        const bom = '\uFEFF';
        fs_1.default.writeFileSync(epicsCsv, bom + 'ID;REF;Subject\n1;E1;Epic One\n');
        const res = await (0, service_1.runSync)({ projectId: 'p-unit-csv', epicsCsvUrl: epicsCsv });
        expect(res.imported.epics).toBe(1);
    });
});
