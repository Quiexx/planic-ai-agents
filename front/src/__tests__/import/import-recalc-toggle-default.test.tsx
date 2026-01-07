import React from 'react';
import { render, screen } from '@testing-library/react';
import { ImportPage } from '../../pages/Import';

describe('import-recalc-toggle-default (requirements)', () => {
	it('has recalc toggle defaulted to enabled', async () => {
		render(<ImportPage />);
		const toggle = screen.getByRole('checkbox', { name: /Recalc/i }) as HTMLInputElement;
		expect(toggle.checked).toBe(true);
	});
});
