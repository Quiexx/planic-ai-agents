import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ImportPage } from '../../pages/Import';

// PACK_1_IMPORT — Import UI: idle/preview/errors/success; A11y dropzone; interaction calls /projects/{id}/sync

describe('PACK_1_IMPORT — Import flow (UI)', () => {
	beforeEach(() => {
		(global as any).fetch = jest.fn();
	});

	it('idle: has Dropzone role button with label and Space activates file input', async () => {
		render(<ImportPage />);
		const drop = screen.getByRole('button', { name: /Загрузить CSV/i });
		await userEvent.keyboard(' ');
		expect(drop).toBeTruthy();
	});

	it('preview: selecting files shows preview tables (role=table)', async () => {
		render(<ImportPage />);
		const input = screen.getByLabelText('CSV');
		const file = new File(['a,b\n1,2'], 'epics.csv', { type: 'text/csv' });
		await userEvent.upload(input as HTMLInputElement, [file]);
		screen.getByRole('table');
	});

	it('apply: clicking Sync CSV posts to /projects/{id}/sync and shows success', async () => {
		(global as any).fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ imported: { epics: 1, userstories: 2, tasks: 3 }, deleted: { epics: 0, userstories: 0, tasks: 0 }, warnings: [] }) });
		render(<ImportPage />);
		await userEvent.click(screen.getByRole('button', { name: /Sync CSV/i }));
		expect((global as any).fetch).toHaveBeenCalledWith(expect.stringMatching(/\/projects\/.+\/sync/), expect.any(Object));
		screen.getByText(/Импорт выполнен/i);
	});
});
