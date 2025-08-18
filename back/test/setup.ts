import type { INestApplication } from '@nestjs/common';
import { bootstrap } from '../src/main';

let app: INestApplication | null = null;

beforeAll(async () => {
	process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgres://user:pass@localhost:54329/planic_dev';
	process.env.E2E_BASE_URL = process.env.E2E_BASE_URL || 'http://127.0.0.1:3100';
	if (app) return;
	app = await bootstrap(3100);
});

afterAll(async () => {
	if (!app) return;
	await app.close();
	app = null;
});
