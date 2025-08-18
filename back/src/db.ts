import { DataSource } from 'typeorm';

let dataSource: DataSource | null = null;

export async function getDataSource(): Promise<DataSource> {
	if (dataSource && dataSource.isInitialized) return dataSource;
	const url = process.env.DATABASE_URL;
	if (!url) throw new Error('DATABASE_URL is not set');
	dataSource = new DataSource({ type: 'postgres', url, entities: [], synchronize: false, logging: false });
	await dataSource.initialize();
	return dataSource;
}
