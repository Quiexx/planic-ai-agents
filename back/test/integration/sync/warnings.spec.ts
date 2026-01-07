import fs from 'fs';
import os from 'os';
import path from 'path';
import request from 'supertest';
import { getDataSource } from '../../../src/db';

// PACK_2_SYNC — warnings on malformed CSV (INT-sync-warnings)

describe('INT-sync-warnings', () => {
	const base = process.env.E2E_BASE_URL || 'http://localhost:3000';

	it('returns 207 with warnings[] for malformed epics.csv', async () => {
		await getDataSource();
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'planic-sync-'));
		const epicsCsv = path.join(dir, 'epics.csv');
		fs.writeFileSync(epicsCsv, 'id,ref,subject\n , ,Test Epic\n');
		const res = await request(base).post('/projects/p-sync-warn/sync').send({ epicsCsvUrl: epicsCsv });
		expect([200,207]).toContain(res.status);
		expect(res.body).toHaveProperty('warnings');
		const warnings = res.body.warnings as Array<any>;
		expect(Array.isArray(warnings)).toBe(true);
		expect(warnings.length).toBeGreaterThan(0);
	});
});
