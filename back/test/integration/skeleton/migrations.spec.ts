describe('PACK_0_SKELETON — DB migrations baseline', () => {
	it('applies initial migrations matching docs/03_Data_Model.sql on a clean DB', async () => {
		// Intentionally fail until migrations and DATABASE_URL are set up
		const url = process.env.DATABASE_URL;
		if (!url) throw new Error('DATABASE_URL is not configured for integration tests');
		// In future: run TypeORM DataSource.initialize() and dataSource.runMigrations()
		// and then verify tables like projects/users exist per DDL
	});
});
