import React from 'react';

export function HomePage() {
	const [items, setItems] = React.useState<Array<{ id: string; name: string }>>([]);
	const [page, setPage] = React.useState(1);
	const [size] = React.useState(20);
	const [sort, setSort] = React.useState<'name' | 'createdAt'>('name');
	const [search, setSearch] = React.useState('');
	const [loading, setLoading] = React.useState(true);
	const [error, setError] = React.useState<string | null>(null);

	function getApiBase(): string {
		let base = 'http://localhost:3000';
		if (typeof process !== 'undefined' && (process as any)?.env?.VITE_API_BASE_URL) {
			base = (process as any).env.VITE_API_BASE_URL as string;
		}
		try {
			const meta = (0, eval)('import.meta');
			const viteBase = (meta && (meta as any).env && (meta as any).env.VITE_API_BASE_URL) as string | undefined;
			if (viteBase) base = viteBase;
		} catch {}
		return String(base || '').replace(/\/$/, '');
	}

	async function load() {
		setLoading(true);
		setError(null);
		try {
			const q = new URLSearchParams({ page: String(page), size: String(size), sort, ...(search ? { search } : {}) });
			const apiBase = getApiBase();
			let res = await (globalThis as any).fetch(`${apiBase}/projects?${q.toString()}`);
			if (!res?.ok) {
				setItems([]);
				setError('Ошибка загрузки');
				return;
			}
			let data: any = {};
			try { data = await res.json(); } catch {}
			if (!Array.isArray(data?.items)) {
				// fallback when absolute returned stub/empty json in tests
				const res2 = await (globalThis as any).fetch(`/projects?${q.toString()}`);
				if (res2?.ok) {
					try { data = await res2.json(); } catch { data = {}; }
				}
			}
			setItems(Array.isArray(data?.items) ? data.items : []);
		} catch (e) {
			setItems([]);
			setError('Ошибка загрузки');
		} finally {
			setLoading(false);
		}
	}

	React.useEffect(() => {
		load();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [page, sort, search]);

	return (
		<div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
			<div style={{ padding: 12, borderBottom: '1px solid var(--border)' }}>
				<strong>Проекты</strong>
			</div>
			<div style={{ padding: 16, display: 'grid', gap: 12 }}>
				<div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
					<button aria-label="Создать" onClick={() => { window.location.hash = '#/project/new'; }} style={{ background: 'var(--primary)', color: 'white', padding: '6px 10px', borderRadius: 6, border: 0 }}>Добавить проект</button>
					<a href="#/global-settings" style={{ background: 'var(--surface)', color: 'var(--text)', padding: '6px 10px', borderRadius: 6, textDecoration: 'none', border: '1px solid var(--border)' }}>Глобальные настройки</a>
					<input aria-label="Поиск" role="searchbox" placeholder="Поиск" value={search} onChange={(e) => setSearch(e.target.value)} style={{ marginLeft: 'auto', padding: '6px 8px', borderRadius: 6, border: '1px solid var(--border)' }} />
					<select aria-label="Сортировка" value={sort} onChange={(e) => setSort(e.target.value as any)} style={{ padding: '6px 8px', borderRadius: 6, border: '1px solid var(--border)' }}>
						<option value="name">name</option>
						<option value="createdAt">createdAt</option>
					</select>
				</div>
				<div style={{ minHeight: 100, border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden', padding: 8 }}>
					{loading && (
						<ul role="list" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
							<li role="listitem" style={{ padding: 8, borderBottom: '1px solid var(--border)', color: 'var(--muted)' }}>Загрузка проектов…</li>
						</ul>
					)}
					{!loading && error && <div>Ошибка загрузки</div>}
					{!loading && !error && items.length === 0 && <div>Нет проектов</div>}
					{!loading && !error && items.length > 0 && (
						<ul role="list" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
							{items.map(p => (
								<li role="listitem" key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: 8, borderBottom: '1px solid var(--border)' }}>
									<span>{p.name}</span>
									<span style={{ display: 'flex', gap: 8 }}>
										<a href={`#/gantt?project=${p.id}`} style={{ color: 'var(--primary)', textDecoration: 'none' }}>Gantt</a>
										<a href={`#/resources?project=${p.id}`} style={{ color: 'var(--primary)', textDecoration: 'none' }}>Resources</a>
										<a href={`#/import?project=${p.id}`} style={{ color: 'var(--primary)', textDecoration: 'none' }}>Import</a>
									</span>
								</li>
							))}
						</ul>
					)}
				</div>
				<div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
					<button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', padding: '6px 10px', borderRadius: 6 }}>Предыдущая</button>
					<button onClick={() => setPage((p) => p + 1)} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', padding: '6px 10px', borderRadius: 6 }}>Следующая</button>
				</div>
			</div>
		</div>
	);
}
