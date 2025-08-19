import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';

describe('PACK_1_IMPORT — Add Project persistence flow (UI reflects backend)', () => {
	it('after successful POST, navigates to Project page and shows details from GET /projects/{id}', async () => {
		window.location.hash = '#/project/new';
		const user = userEvent.setup();
		const originalFetch = (global as any).fetch;
		(global as any).fetch = jest.fn(async (url: any, options: any) => {
			const u = String(url);
			if (u.includes('/projects') && options?.method === 'POST') {
				return { ok: true, status: 201, json: async () => ({ id: 'pE2E', name: 'Proj From UI' }) } as any;
			}
			if (u.endsWith('/projects/pE2E')) {
				return { ok: true, status: 200, json: async () => ({ id: 'pE2E', name: 'Proj From UI', createdAt: '2025-08-18T12:00:00Z' }) } as any;
			}
			return { ok: true, status: 200, json: async () => ({}) } as any;
		});

		render(<App />);
		expect(await screen.findByText('Добавление проекта')).toBeTruthy();

		await user.type(screen.getByLabelText('Название проекта'), 'Proj From UI');
		await user.type(screen.getByLabelText('CSV URL — Epics'), 'https://example.com/epics.csv');
		await user.type(screen.getByLabelText('CSV URL — User Stories'), 'https://example.com/userstories.csv');
		await user.type(screen.getByLabelText('CSV URL — Tasks'), 'https://example.com/tasks.csv');
		await user.click(screen.getByText('Создать'));

		await waitFor(() => expect(window.location.hash).toBe('#/projects/pE2E'));
		expect(await screen.findByText(/Proj From UI/)).toBeTruthy();
		expect(await screen.findByText(/2025/)).toBeTruthy();

		(global as any).fetch = originalFetch;
	});
});
