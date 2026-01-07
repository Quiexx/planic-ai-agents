import fs from 'fs';
import os from 'os';
import path from 'path';
import { runSync } from '../../../src/sync/service';

describe('UNIT-csv-parse', () => {
	it('parses CSV with BOM and semicolon delimiter and header synonyms', async () => {
		process.env.SYNC_FAST = '1';
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'planic-unit-csv-'));
		const epicsCsv = path.join(dir, 'epics.csv');
		// Include BOM and semicolons; headers with synonyms
		const bom = '\uFEFF';
		fs.writeFileSync(epicsCsv, bom + 'ID;REF;Subject\n1;E1;Epic One\n');
		const res = await runSync({ projectId: 'p-unit-csv', epicsCsvUrl: epicsCsv });
		expect(res.imported.epics).toBe(1);
	});
});
