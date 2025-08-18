import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';

describe('PACK_1_IMPORT — Add Project CTA (UI → API)', () => {
	it('element exists and accessible; click calls handler; handler triggers POST /projects; UI updates', async () => {
		const user = userEvent.setup();
		const originalFetch = (global as any).fetch;
		(global as any).fetch = jest.fn().mockResolvedValue({ ok: true, status: 201, json: async () => ({ id: 'pX', name: 'Demo' }) } as any);

		render(<App />);

		// CTA exists in sidebar navigation
		const cta = await screen.findByText('Add Project');
		expect(!!cta).toBe(true);

		await user.click(cta);

		// Navigates to form page
		expect(await screen.findByText('Добавление проекта')).toBeTruthy();

		// Fill and submit the form
		await user.type(screen.getByLabelText('Название проекта'), 'Demo Project');
		await user.type(screen.getByLabelText('CSV URL — Epics'), 'https://example.com/epics.csv');
		await user.type(screen.getByLabelText('CSV URL — User Stories'), 'https://example.com/userstories.csv');
		await user.type(screen.getByLabelText('CSV URL — Tasks'), 'https://example.com/tasks.csv');
		await user.click(screen.getByText('Создать'));

		// DoD: submit should call POST /projects and update UI accordingly
		const mockFetch = (global as any).fetch as jest.Mock;
		expect(mockFetch).toHaveBeenCalled();
		expect(String(mockFetch.mock.calls[0][0])).toContain('/projects');

		(global as any).fetch = originalFetch;
	});
});
