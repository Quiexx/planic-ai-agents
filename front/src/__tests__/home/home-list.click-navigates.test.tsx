import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';

describe('PACK_1_IMPORT — Home list item click navigates to Project', () => {
	it('clicking a project item navigates to /projects/{id} and no per-item links are present', async () => {
		window.location.hash = '#/';
		const user = userEvent.setup();
		const originalFetch = (global as any).fetch;
		(global as any).fetch = jest.fn(async (url: any) => {
			const u = String(url);
			if (u.startsWith('http://') && u.includes('/projects?')) {
				return { ok: true, status: 200, json: async () => ({ items: [{ id: 'p123', name: 'Demo P' }], page: 1, size: 20, total: 1 }) } as any;
			}
			if (u.endsWith('/projects/p123')) {
				return { ok: true, status: 200, json: async () => ({ id: 'p123', name: 'Demo P', createdAt: '2025-08-19T10:00:00Z' }) } as any;
			}
			return { ok: true, status: 200, json: async () => ({}) } as any;
		});

		render(<App />);
		expect(await screen.findByText('Проекты')).toBeTruthy();
		const item = await screen.findByText('Demo P');
		// Ensure there are no per-item links for Gantt/Resources/Import
		expect(screen.queryByText('Gantt')).toBeNull();
		expect(screen.queryByText('Resources')).toBeNull();
		expect(screen.queryByText('Import')).toBeNull();

		await user.click(item);
		await waitFor(() => expect(window.location.hash).toBe('#/projects/p123'));
		expect(await screen.findByText(/Demo P/)).toBeTruthy();

		(global as any).fetch = originalFetch;
	});
});
