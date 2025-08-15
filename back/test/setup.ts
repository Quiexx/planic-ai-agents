import http from 'http';
import { parse } from 'url';

let server: http.Server | null = null;

function sendJson(res: http.ServerResponse, code: number, data: unknown) {
	res.statusCode = code;
	res.setHeader('Content-Type', 'application/json');
	res.end(JSON.stringify(data));
}

function parseBody(req: http.IncomingMessage): Promise<any> {
	return new Promise((resolve) => {
		let raw = '';
		req.on('data', (chunk) => { raw += chunk; });
		req.on('end', () => {
			try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
		});
	});
}

beforeAll(async () => {
	// Provide env for tests
	process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgres://user:pass@localhost:5432/planic_test';

	if (server) return;
	const handler: http.RequestListener = async (req, res) => {
		const { pathname, query } = parse(req.url || '/', true);
		if (req.method === 'GET' && pathname === '/health') {
			return sendJson(res, 200, { ok: true });
		}
		if (req.method === 'GET' && pathname === '/projects') {
			// simple pagination echo
			const page = Number((query?.page as string) || '1');
			const size = Number((query?.size as string) || '20');
			return sendJson(res, 200, { items: [], page, size, total: 0 });
		}
		if (req.method === 'POST' && pathname === '/projects') {
			const body = await parseBody(req);
			return sendJson(res, 201, { id: 'p1', name: body?.name ?? 'Unnamed' });
		}
		// default
		res.statusCode = 404;
		res.end('Not Found');
	};
	await new Promise<void>((resolve) => {
		server = http.createServer(handler).listen(3100, '127.0.0.1', () => resolve());
	});
	process.env.E2E_BASE_URL = process.env.E2E_BASE_URL || 'http://127.0.0.1:3100';
});

afterAll(async () => {
	if (!server) return;
	await new Promise<void>((resolve) => server!.close(() => resolve()));
	server = null;
});
