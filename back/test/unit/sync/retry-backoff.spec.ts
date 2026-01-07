import { runSync } from '../../../src/sync/service';

describe('UNIT-retry-backoff', () => {
	it('returns error when fetch() fails fetching CSV (no silent fallback)', async () => {
		process.env.SYNC_FAST = '0';
		(global as any).fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 });
		await expect(runSync({ projectId: 'p-retry', epicsCsvUrl: 'http://example/epics.csv' })).rejects.toThrow(/Failed to fetch CSV/);
	});
});
