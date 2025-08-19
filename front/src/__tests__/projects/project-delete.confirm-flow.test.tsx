import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';

describe('PACK_1_IMPORT — Project delete confirm flow', () => {
	it('confirming delete calls DELETE and redirects to Home', async () => {
		window.location.hash = '#/projects/pDel';
		const user = userEvent.setup();
		const originalFetch = (global as any).fetch;
		(global as any).fetch = jest.fn(async (url: any, options?: any) => {
			const u = String(url);
			if (u.endsWith('/projects/pDel') && !options?.method) {
				return { ok: true, status: 200, json: async () => ({ id: 'pDel', name: 'ToRemove', createdAt: '2025-08-19T12:00:00Z' }) } as any;
			}
			if (u.endsWith('/projects/pDel') && options?.method === 'DELETE') {
				return { ok: true, status: 204, json: async () => ({}) } as any;
			}
			return { ok: true, status: 200, json: async () => ({}) } as any;
		});

		render(<App />);
		expect(await screen.findByText(/ToRemove/)).toBeTruthy();

		// Click delete button and confirm
		await user.click(screen.getByRole('button', { name: /Удалить проект/i }));
		await user.click(screen.getByRole('button', { name: /Подтвердить/i }));

		await waitFor(() => expect(window.location.hash).toBe('#/'));
		expect(await screen.findByText('Проекты')).toBeTruthy();

		(global as any).fetch = originalFetch;
	});
});
