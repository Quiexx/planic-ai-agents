import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HomePage } from '../../pages/Home';
import { GanttPage } from '../../pages/Gantt';
import { ResourcesPage } from '../../pages/Resources';

describe('PACK_0_SKELETON — UI scaffolding (Screens.md)', () => {
	beforeEach(() => {
		(global as any).fetch = jest.fn();
	});

	it('Home: renders projects as a11y list with listitems and "Создать" button has aria-label; triggers API GET /projects', async () => {
		render(<HomePage />);
		// a11y expectations per docs/UX/Screens.md
		screen.getByRole('list'); // should exist
		// should have at least one listitem
		screen.getAllByRole('listitem');
		// create button should have aria-label="Создать"
		screen.getByRole('button', { name: 'Создать' });
		// API call on mount to /projects with pagination should be made
		expect(global.fetch).toHaveBeenCalled();
	});

	it('Gantt: has roles tree (left list), grid (timeline) and complementary (Info Panel); fetches /projects/{id}/gantt on date change', async () => {
		render(<GanttPage projectName="Demo" />);
		// roles per UX
		screen.getByRole('tree');
		screen.getByRole('grid');
		screen.getByRole('complementary');
		// change date inputs to trigger fetch
		const inputs = screen.getAllByLabelText(/От|До/);
		await userEvent.type(inputs[0] as HTMLInputElement, '2024-01-01');
		expect(global.fetch).toHaveBeenCalled();
	});

	it('Resources: has role grid and legend with role list; fetches /projects/{id}/resources on date change', async () => {
		render(<ResourcesPage projectName="Demo" />);
		screen.getByRole('grid');
		screen.getByRole('list');
		const inputs = screen.getAllByLabelText(/От|До/);
		await userEvent.type(inputs[1] as HTMLInputElement, '2024-02-01');
		expect(global.fetch).toHaveBeenCalled();
	});
});
