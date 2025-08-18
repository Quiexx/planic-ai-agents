import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';

describe('PACK_1_IMPORT — Home: "Добавить проект" CTA navigates to /project/new', () => {
	it('clicking the Home CTA navigates to the Add Project page', async () => {
		window.location.hash = '#/';
		const user = userEvent.setup();
		render(<App />);

		// Ensure Home is rendered
		expect(await screen.findByText('Проекты')).toBeTruthy();

		// Find and click the CTA button
		const cta = screen.getByRole('button', { name: 'Создать' });
		await user.click(cta);

		// Expect navigation to /project/new
		expect(window.location.hash).toBe('#/project/new');
	});
});
