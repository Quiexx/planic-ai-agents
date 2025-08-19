import React from 'react';
import { render, screen } from '@testing-library/react';
import App from '../../App';

describe('PACK_1_IMPORT — Home header/nav visibility and links', () => {
	it('Home hides side/right panels and header nav; Planic links Home; gear opens Global Settings', async () => {
		window.location.hash = '#/';
		const originalFetch = (global as any).fetch;
		(global as any).fetch = jest.fn(async (url: any) => {
			const u = String(url);
			if (u.startsWith('http://') && u.includes('/projects?')) {
				return { ok: true, status: 200, json: async () => ({ items: [], page: 1, size: 20, total: 0 }) } as any;
			}
			return { ok: true, status: 200, json: async () => ({}) } as any;
		});

		render(<App />);
		// Header Planic clickable
		const planic = await screen.findByText('Planic');
		expect(planic.closest('a')?.getAttribute('href')).toBe('#/');
		// Gear icon should be present and link to Global Settings
		const gear = screen.getByLabelText('Global Settings');
		expect(gear.getAttribute('href')).toBe('#/global-settings');
		// No side/right panels/nav on Home (assert by absence of known labels)
		expect(screen.queryByText('Навигация')).toBeNull();
		expect(screen.queryByText('Info Panel')).toBeNull();

		(global as any).fetch = originalFetch;
	});
});
