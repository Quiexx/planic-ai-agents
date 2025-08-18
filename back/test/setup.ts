import type { INestApplication } from '@nestjs/common';
import { bootstrap } from '../src/main';
import { DataSource } from 'typeorm';
import { Initial1700000000000 } from '../db/migrations/1700000000000-initial';

let app: INestApplication | null = null;

beforeAll(async () => {
	process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgres://user:pass@localhost:54329/planic_dev';
	process.env.E2E_BASE_URL = process.env.E2E_BASE_URL || 'http://127.0.0.1:3000';
  // auto-migrate for e2e stability
  const ds = new DataSource({ type: 'postgres', url: process.env.DATABASE_URL, entities: [], synchronize: false, logging: false });
  await ds.initialize();
  try {
    const runner = ds.createQueryRunner();
    await runner.connect();
    await new Initial1700000000000().up(runner);
    await runner.release();
  } finally {
    await ds.destroy();
  }
	if (app) return;
	try {
		app = await bootstrap(3000);
	} catch (e: any) {
		if (e && (e.code === 'EADDRINUSE' || String(e.message).includes('EADDRINUSE'))) {
			// server already running from another test file
			app = null;
		} else {
			throw e;
		}
	}
});

afterAll(async () => {
	if (!app) return;
	await app.close();
	app = null;
});
