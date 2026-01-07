import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ImportPage } from '../../pages/Import';

describe('import-override-prefill (requirements)', () => {
	it('shows three override URL inputs: epics, userstories, tasks', async () => {
		render(<ImportPage />);
		screen.getByLabelText(/Epics CSV URL/i);
		screen.getByLabelText(/Userstories CSV URL/i);
		screen.getByLabelText(/Tasks CSV URL/i);
	});

	it('sends overrides when user edits and clicks Sync CSV', async () => {
		(global as any).fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ warnings: [] }) });
		render(<ImportPage />);
		await userEvent.type(screen.getByLabelText(/Epics CSV URL/i), 'https://ex/epics.csv');
		await userEvent.type(screen.getByLabelText(/Userstories CSV URL/i), 'https://ex/stories.csv');
		await userEvent.type(screen.getByLabelText(/Tasks CSV URL/i), 'https://ex/tasks.csv');
		await userEvent.click(screen.getByRole('button', { name: /Sync CSV/i }));
		expect((global as any).fetch).toHaveBeenCalledWith(expect.stringMatching(/\/projects\/.*\/sync/), expect.objectContaining({ method: 'POST' }));
	});
});
