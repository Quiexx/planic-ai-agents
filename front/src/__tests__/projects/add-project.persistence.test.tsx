import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';

describe('PACK_1_IMPORT — Add Project persistence flow (UI reflects backend)', () => {
	it('after successful POST, navigates to Home and shows the new project from GET /projects', async () => {
		window.location.hash = '#/project/new';
		const user = userEvent.setup();
		const originalFetch = (global as any).fetch;
		(global as any).fetch = jest.fn(async (url: any, options: any) => {
			const u = String(url);
			if (u.includes('/projects') && options?.method === 'POST') {
				return { ok: true, status: 201, json: async () => ({ id: 'pE2E', name: 'Proj From UI' }) } as any;
			}
			if (u.startsWith('/projects?')) {
				return { ok: true, status: 200, json: async () => ({ items: [{ id: 'pE2E', name: 'Proj From UI' }], page: 1, size: 20, total: 1 }) } as any;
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

		await waitFor(() => expect(window.location.hash).toBe('#/'));
		expect(await screen.findByText('Проекты')).toBeTruthy();
		expect(await screen.findByText('Proj From UI')).toBeTruthy();

		(global as any).fetch = originalFetch;
	});
});
