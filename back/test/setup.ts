import type { INestApplication } from '@nestjs/common';
import { bootstrap } from '../src/main';
import { DataSource, QueryRunner } from 'typeorm';
import { Initial1700000000000 } from '../db/migrations/1700000000000-initial';
import { getDataSource } from '../src/db';

let app: INestApplication | null = null;
let txRunner: QueryRunner | null = null;
let originalDsQuery: ((query: string, parameters?: any[]) => Promise<any>) | null = null;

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

beforeEach(async () => {
	// Start a transaction and route all DataSource.query calls through the same QueryRunner
	const ds = await getDataSource();
	txRunner = ds.createQueryRunner();
	await txRunner.connect();
	await txRunner.startTransaction();
	originalDsQuery = ds.query.bind(ds);
	(ds as any).query = (sql: string, params?: any[]) => txRunner!.query(sql, params);
});

afterEach(async () => {
	// Rollback transaction and restore DataSource.query
	try {
		if (txRunner) {
			await txRunner.rollbackTransaction();
			await txRunner.release();
		}
	} finally {
		const ds = await getDataSource();
		if (originalDsQuery) {
			(ds as any).query = originalDsQuery;
		}
		txRunner = null;
		originalDsQuery = null;
	}
});

afterAll(async () => {
	if (!app) return;
	await app.close();
	app = null;
});
