import request from 'supertest';

// PACK_1_IMPORT — Projects Detail (integration)

describe('PACK_1_IMPORT — Projects Detail (integration)', () => {
	const base = process.env.E2E_BASE_URL || 'http://localhost:3000';

	it('returns project detail with id and name after creation', async () => {
		const payload = {
			name: 'Proj Detail RTM',
			epicsCsvUrl: 'https://example.com/epics.csv',
			userstoriesCsvUrl: 'https://example.com/userstories.csv',
			tasksCsvUrl: 'https://example.com/tasks.csv',
		};

		const createRes = await request(base).post('/projects').send(payload);
		expect(createRes.status).toBe(201);
		const id = String(createRes.body.id);

		const getRes = await request(base).get(`/projects/${id}`);
		expect(getRes.status).toBe(200);
		expect(getRes.body).toHaveProperty('id', id);
		expect(getRes.body).toHaveProperty('name', payload.name);
	});
});
