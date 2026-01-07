import React from 'react';
import { render, screen } from '@testing-library/react';
import { ImportPage } from '../../pages/Import';

function setPath(path: string) {
	Object.defineProperty(window, 'location', { value: { pathname: path, hash: '' }, writable: true } as any);
}

describe('import-route (requirements)', () => {
	it('should be accessible at /projects/{projectId}/import', async () => {
		setPath('/projects/p1/import');
		render(<ImportPage />);
		screen.getByText(/Import/i);
	});
});
