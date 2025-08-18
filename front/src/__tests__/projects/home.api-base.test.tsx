import React from 'react';
import { render, screen } from '@testing-library/react';
import App from '../../App';

describe('PACK_1_IMPORT — Home API base for GET /projects', () => {
	it('uses backend API base (http://localhost:3000) for GET /projects', async () => {
		window.location.hash = '#/';
		const originalFetch = (global as any).fetch;
		(global as any).fetch = jest.fn(async () => ({ ok: true, status: 200, json: async () => ({ items: [], page: 1, size: 20, total: 0 }) } as any));

		render(<App />);
		expect(await screen.findByText('Проекты')).toBeTruthy();

		const mockFetch = (global as any).fetch as jest.Mock;
		const firstCall = mockFetch.mock.calls[0];
		expect(firstCall).toBeTruthy();
		const [url] = firstCall;
		expect(String(url).startsWith('http://localhost:3000/')).toBe(true);

		(global as any).fetch = originalFetch;
	});

	it('uses VITE_API_BASE_URL when set', async () => {
		window.location.hash = '#/';
		const originalFetch = (global as any).fetch;
		const originalEnv = { ...(process.env as any) };
		process.env.VITE_API_BASE_URL = 'http://localhost:3001';
		(global as any).fetch = jest.fn(async () => ({ ok: true, status: 200, json: async () => ({ items: [], page: 1, size: 20, total: 0 }) } as any));

		render(<App />);
		expect(await screen.findByText('Проекты')).toBeTruthy();

		const mockFetch = (global as any).fetch as jest.Mock;
		const firstCall = mockFetch.mock.calls[0];
		expect(firstCall).toBeTruthy();
		const [url] = firstCall;
		expect(String(url).startsWith('http://localhost:3001/')).toBe(true);

		(global as any).fetch = originalFetch;
		process.env = originalEnv as any;
	});
});
