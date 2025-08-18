import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ImportPage } from '../../pages/Import';

// PACK_1_IMPORT — Import UI: 207 + warnings[] table and copy action (expected by DoD)

describe('PACK_1_IMPORT — Import flow (UI) — 207 warnings rendering', () => {
	beforeEach(() => {
		(global as any).fetch = jest.fn();
		window.location.hash = '#/import?project=p1';
	});

	it('shows warnings table and copy action when server returns 207 with warnings[]', async () => {
		(global as any).fetch.mockResolvedValueOnce({
			ok: false,
			status: 207,
			json: async () => ({
				imported: { epics: 1, userstories: 2, tasks: 3 },
				deleted: { epics: 0, userstories: 0, tasks: 0 },
				warnings: [
					{ code: 'UNKNOWN_ASSIGNEE', entityType: 'task', ref: 'T-13', csvRow: 42, message: 'Unknown assignee' }
				]
			})
		});

		render(<ImportPage />);

		await userEvent.click(screen.getByRole('button', { name: /Применить/i }));

		// Expect a warnings table with code/ref/csvRow and a copy control
		screen.getByText(/Предупреждения/i);
		screen.getByText(/UNKNOWN_ASSIGNEE/i);
		screen.getByText(/T-13/i);
		screen.getByText(/42/);
		await userEvent.click(screen.getByRole('button', { name: /Копировать/i }));
	});
});
