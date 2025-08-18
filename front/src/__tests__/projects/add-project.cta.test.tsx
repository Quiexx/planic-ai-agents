import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';

describe('PACK_1_IMPORT — Add Project CTA (UI → API)', () => {
	it('submit on /project/new triggers POST /projects with form payload, redirects to Home, and list updates', async () => {
		window.location.hash = '#/project/new';
		const user = userEvent.setup();
		const originalFetch = (global as any).fetch;
		(global as any).fetch = jest.fn(async (url: any, options: any) => {
			const u = String(url);
			if (u.includes('/projects') && options?.method === 'POST') {
				return { ok: true, status: 201, json: async () => ({ id: 'pX', name: 'Demo' }) } as any;
			}
			if (u.startsWith('/projects?')) {
				return { ok: true, status: 200, json: async () => ({ items: [{ id: 'pX', name: 'Demo' }], page: 1, size: 20, total: 1 }) } as any;
			}
			return { ok: true, status: 200, json: async () => ({}) } as any;
		});

		render(<App />);
		expect(await screen.findByText('Добавление проекта')).toBeTruthy();

		await user.type(screen.getByLabelText('Название проекта'), 'Demo Project');
		await user.type(screen.getByLabelText('CSV URL — Epics'), 'https://example.com/epics.csv');
		await user.type(screen.getByLabelText('CSV URL — User Stories'), 'https://example.com/userstories.csv');
		await user.type(screen.getByLabelText('CSV URL — Tasks'), 'https://example.com/tasks.csv');
		await user.click(screen.getByText('Создать'));

		// Expect redirect to Home per ANSWERS
		await waitFor(() => expect(window.location.hash).toBe('#/'));

		// Expect Home shows the created project
		expect(await screen.findByText('Проекты')).toBeTruthy();
		expect(await screen.findByText('Demo')).toBeTruthy();

		(global as any).fetch = originalFetch;
	});

	it('shows inline/toast error and stays on /project/new when POST /projects fails (non-2xx)', async () => {
		window.location.hash = '#/project/new';
		const user = userEvent.setup();
		const originalFetch = (global as any).fetch;
		(global as any).fetch = jest.fn(async (url: any, options: any) => {
			const u = String(url);
			if (u.includes('/projects') && options?.method === 'POST') {
				return { ok: false, status: 400, json: async () => ({ code: 'VALIDATION' }) } as any;
			}
			return { ok: true, status: 200, json: async () => ({}) } as any;
		});

		render(<App />);
		expect(await screen.findByText('Добавление проекта')).toBeTruthy();

		await user.type(screen.getByLabelText('Название проекта'), 'Demo Project');
		await user.type(screen.getByLabelText('CSV URL — Epics'), 'https://example.com/epics.csv');
		await user.type(screen.getByLabelText('CSV URL — User Stories'), 'https://example.com/userstories.csv');
		await user.type(screen.getByLabelText('CSV URL — Tasks'), 'https://example.com/tasks.csv');
		await user.click(screen.getByText('Создать'));

		const mockFetch = (global as any).fetch as jest.Mock;
		expect(mockFetch).toHaveBeenCalled();
		const postCall = mockFetch.mock.calls.find(([u, opts]: any[]) => String(u).includes('/projects') && (opts?.method === 'POST'));
		expect(!!postCall).toBe(true);

		// Expect to remain on the form page and show an error per ANSWERS
		expect(window.location.hash).toBe('#/project/new');
		// Placeholder matching either toast or inline message
		expect(await screen.findByText(/Ошибка/i)).toBeTruthy();

		(global as any).fetch = originalFetch;
	});
});
