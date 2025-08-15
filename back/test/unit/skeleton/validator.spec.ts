import fs from 'fs';
import path from 'path';

describe('PACK_0_SKELETON — API Error schema presence validator', () => {
	it('ensures /projects/{projectId}/recalc includes 500 Error response in OpenAPI', () => {
		const openapiPath = path.resolve(__dirname, '../../../../docs/04_API_Contract.yaml');
		const text = fs.readFileSync(openapiPath, 'utf8');
		// naive section scan
		const sectionStart = text.indexOf('/projects/{projectId}/recalc:');
		expect(sectionStart).toBeGreaterThan(-1);
		const nextPathIdx = text.indexOf('\n  /projects', sectionStart + 1);
		const section = nextPathIdx > -1 ? text.slice(sectionStart, nextPathIdx) : text.slice(sectionStart);
		// Expect a 500 error schema reference under this path
		expect(section).toMatch(/'500':[\s\S]*?#\/components\/schemas\/Error/);
	});
});
