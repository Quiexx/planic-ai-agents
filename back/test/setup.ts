import type { INestApplication } from '@nestjs/common';
import { DataSource, QueryRunner } from 'typeorm';
import { Initial1700000000000 } from '../db/migrations/1700000000000-initial';
import { getDataSource } from '../src/db';

let app: INestApplication | null = null;
let txRunner: QueryRunner | null = null;
let originalDsQuery: ((query: string, parameters?: any[]) => Promise<any>) | null = null;

function isUnitTestFile(): boolean {
	try {
		const s: any = (expect as any).getState?.();
		const p: string = s?.testPath || '';
		return p.includes('/unit/');
	} catch {
		return false;
	}
}

async function ensureSetup() {
	if (app) return;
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
	try {
		const mod: any = await import('../src/main');
		const bootstrap: (port?: number) => Promise<INestApplication> = mod.bootstrap;
		app = await bootstrap(3000);
	} catch (e: any) {
		if (e && (e.code === 'EADDRINUSE' || String(e.message).includes('EADDRINUSE'))) {
			app = null;
		} else {
			throw e;
		}
	}
}

beforeEach(async () => {
	if (isUnitTestFile()) return;
	await ensureSetup();
	// Start a transaction and route all DataSource.query calls through the same QueryRunner
	const ds = await getDataSource();
	txRunner = ds.createQueryRunner();
	await txRunner.connect();
	await txRunner.startTransaction();
	originalDsQuery = ds.query.bind(ds);
	(ds as any).query = (sql: string, params?: any[]) => txRunner!.query(sql, params);
});

afterEach(async () => {
	if (isUnitTestFile()) return;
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
	if (isUnitTestFile()) return;
	if (!app) return;
	await app.close();
	app = null;
});
