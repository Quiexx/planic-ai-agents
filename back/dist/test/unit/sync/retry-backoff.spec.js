"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const service_1 = require("../../../src/sync/service");
describe('UNIT-retry-backoff', () => {
    it('returns error when fetch() fails fetching CSV (no silent fallback)', async () => {
        process.env.SYNC_FAST = '0';
        global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 });
        await expect((0, service_1.runSync)({ projectId: 'p-retry', epicsCsvUrl: 'http://example/epics.csv' })).rejects.toThrow(/Failed to fetch CSV/);
    });
});
