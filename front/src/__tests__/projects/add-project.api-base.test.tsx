import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';

// Based on docs/04_API_Contract.yaml (servers: http://localhost:3000)

describe('PACK_1_IMPORT — Add Project API base', () => {
	it('uses backend API base (http://localhost:3000) for POST /projects, not app origin', async () => {
		window.location.hash = '#/project/new';
		const user = userEvent.setup();
		const originalFetch = (global as any).fetch;
		(global as any).fetch = jest.fn(async () => ({ ok: true, status: 201, json: async () => ({ id: 'pX', name: 'Demo' }) } as any));

		render(<App />);
		expect(await screen.findByText('Добавление проекта')).toBeTruthy();

		await user.type(screen.getByLabelText('Название проекта'), 'Demo Project');
		await user.type(screen.getByLabelText('CSV URL — Epics'), 'https://example.com/epics.csv');
		await user.type(screen.getByLabelText('CSV URL — User Stories'), 'https://example.com/userstories.csv');
		await user.type(screen.getByLabelText('CSV URL — Tasks'), 'https://example.com/tasks.csv');
		await user.click(screen.getByText('Создать'));

		const mockFetch = (global as any).fetch as jest.Mock;
		const firstCall = mockFetch.mock.calls[0];
		expect(firstCall).toBeTruthy();
		const [url] = firstCall;
		// Expect absolute backend URL per OpenAPI server
		expect(String(url).startsWith('http://localhost:3000/')).toBe(true);

		(global as any).fetch = originalFetch;
	});
});
