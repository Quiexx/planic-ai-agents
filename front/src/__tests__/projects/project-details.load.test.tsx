import React from 'react';
import { render, screen } from '@testing-library/react';
import App from '../../App';

describe('PACK_1_IMPORT — Project page loads details', () => {
	it('GET /projects/{id} renders name and createdAt', async () => {
		window.location.hash = '#/projects/pX';
		const originalFetch = (global as any).fetch;
		(global as any).fetch = jest.fn(async (url: any) => {
			const u = String(url);
			if (u.endsWith('/projects/pX')) {
				return { ok: true, status: 200, json: async () => ({ id: 'pX', name: 'Demo', createdAt: '2025-08-18T10:00:00Z' }) } as any;
			}
			return { ok: true, status: 200, json: async () => ({}) } as any;
		});

		render(<App />);
		expect(await screen.findByText(/Demo/)).toBeTruthy();
		expect(await screen.findByText(/2025/)).toBeTruthy();

		(global as any).fetch = originalFetch;
	});
});
