import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ImportPage } from '../../pages/Import';

describe('import-spinner (requirements)', () => {
	it('has "Sync CSV" button and shows spinner/disable during sync', async () => {
		let resolveFn: Function = () => {};
		(global as any).fetch = jest.fn().mockImplementation(() => new Promise((res) => { resolveFn = res; }));
		render(<ImportPage />);
		const btn = screen.getByRole('button', { name: /Sync CSV/i }) as HTMLButtonElement;
		await userEvent.click(btn);
		await waitFor(() => expect(btn.disabled).toBe(true));
		(resolveFn as any)({ ok: true, status: 200, json: async () => ({ warnings: [] }) });
		await waitFor(() => screen.getByText(/Импорт выполнен/i));
	});
});
