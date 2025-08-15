import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HomePage } from '../../pages/Home';

// PACK_1_IMPORT — Projects CRUD (UI list): loading/empty/error/success; filters/sort/pagination
// API mocks strictly per OpenAPI

describe('PACK_1_IMPORT — Projects list', () => {
	beforeEach(() => {
		(global as any).fetch = jest.fn();
	});

	it('shows loading, then success with items and pagination controls', async () => {
		// Arrange mock fetch: first pending (simulate loading), then resolved
		const items = [{ id: 'p1', name: 'Alpha' }, { id: 'p2', name: 'Beta' }];
		(global as any).fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ items, page: 1, size: 20, total: 2 }) });

		render(<HomePage />);
		// Expected loading indicator per UX/state contract
		screen.getByText(/Загрузка проектов/i);
		// After load, expect items rendered and pagination visible
		await waitFor(() => {
			items.forEach(p => screen.getByText(p.name));
			screen.getByRole('button', { name: /Следующая/i });
		});
	});

	it('empty state: shows "Нет проектов" when items=[]', async () => {
		(global as any).fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ items: [], page: 1, size: 20, total: 0 }) });
		render(<HomePage />);
		await waitFor(() => screen.getByText(/Нет проектов/i));
	});

	it('error state: shows error message on 500', async () => {
		(global as any).fetch.mockResolvedValueOnce({ ok: false, status: 500, json: async () => ({ code: 'INTERNAL', message: 'boom' }) });
		render(<HomePage />);
		await waitFor(() => screen.getByText(/Ошибка загрузки/i));
	});

	it('filters, sorts by name and paginates (calls API with search, sort, page params)', async () => {
		(global as any).fetch.mockResolvedValue({ ok: true, status: 200, json: async () => ({ items: [], page: 1, size: 20, total: 0 }) });
		render(<HomePage />);
		const search = screen.getByRole('searchbox', { name: /Поиск/i });
		await userEvent.type(search, 'Demo');
		const sort = screen.getByRole('combobox', { name: /Сортировка/i });
		await userEvent.selectOptions(sort, 'name');
		await userEvent.click(screen.getByRole('button', { name: /Следующая/i }));
		// Assert call shape per OpenAPI
		expect((global as any).fetch).toHaveBeenCalledWith(expect.stringMatching(/\/projects\?(.+&)?search=Demo/));
		expect((global as any).fetch).toHaveBeenCalledWith(expect.stringMatching(/sort=name/));
		expect((global as any).fetch).toHaveBeenCalledWith(expect.stringMatching(/page=2/));
	});
});
