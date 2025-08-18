import { DataSource } from 'typeorm';

let dataSource: DataSource | null = null;

export async function getDataSource(): Promise<DataSource> {
	if (dataSource && dataSource.isInitialized) return dataSource;
	const url = process.env.DATABASE_URL;
	if (!url) throw new Error('DATABASE_URL is not set');
	dataSource = new DataSource({ type: 'postgres', url, entities: [], synchronize: false, logging: false });
	try {
		await dataSource.initialize();
	} catch (e) {
		// eslint-disable-next-line no-console
		console.error('getDataSource initialize error:', e);
		throw e;
	}
	// Optionally run initial migration to ensure schema exists in dev/tests
	if (String(process.env.AUTO_MIGRATE || '').toLowerCase() === 'true') {
		const runner = dataSource.createQueryRunner();
		await runner.connect();
		try {
			const mod: any = await import('../db/migrations/1700000000000-initial');
			const Initial = mod.Initial1700000000000;
			if (Initial) {
				await new Initial().up(runner as any);
			}
		} finally {
			await runner.release();
		}
	}
	return dataSource;
}
