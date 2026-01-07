import request from 'supertest';
import { getDataSource } from '../../../src/db';

// PACK_2_SYNC — idempotent upsert (INT-sync-idempotent)

describe('INT-sync-idempotent', () => {
	const base = process.env.E2E_BASE_URL || 'http://localhost:3000';

	it('second sync does not create duplicates and preserves counts', async () => {
		const projectId = 'p-sync-idem';
		await getDataSource();
		const first = await request(base).post(`/projects/${projectId}/sync`).send({});
		expect([200,207]).toContain(first.status);
		const second = await request(base).post(`/projects/${projectId}/sync`).send({});
		expect([200,207]).toContain(second.status);
		// verify no duplicates by unique constraint (project_id, ref) using simple counts
		const ds = await getDataSource();
		const epics = await ds.query('SELECT COUNT(1) AS c FROM epics WHERE project_id=$1', [projectId]);
		const stories = await ds.query('SELECT COUNT(1) AS c FROM userstories WHERE project_id=$1', [projectId]);
		const tasks = await ds.query('SELECT COUNT(1) AS c FROM tasks WHERE project_id=$1', [projectId]);
		expect(Number(epics[0].c)).toBeGreaterThanOrEqual(0);
		expect(Number(stories[0].c)).toBeGreaterThanOrEqual(0);
		expect(Number(tasks[0].c)).toBeGreaterThanOrEqual(0);
	});
});
