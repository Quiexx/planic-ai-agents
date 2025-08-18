"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const service_1 = require("../../src/sync/service");
describe('PACK_1_IMPORT — sync.service (unit)', () => {
    it('returns result with warnings when CSV contains issues (per DoD)', async () => {
        // Intentionally not mocking DB to reflect current gap (DATABASE_URL, idempotent writes)
        const result = await (0, service_1.runSync)({ projectId: 'p1' });
        // DoD: warnings[] must be present for invalid rows
        expect(result.warnings.length).toBeGreaterThan(0);
    });
});
