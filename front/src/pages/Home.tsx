import React from 'react';

const MOCK_PROJECTS = [
	{ id: 'p1', name: 'Demo Project A' },
	{ id: 'p2', name: 'Demo Project B' }
];

export function HomePage() {
	React.useEffect(() => {
		const f: any = (globalThis as any).fetch;
		if (typeof f === 'function') f('/projects?page=1&size=20&sort=name');
	}, []);
	return (
		<div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
			<div style={{ padding: 12, borderBottom: '1px solid var(--border)' }}>
				<strong>Проекты</strong>
			</div>
			<div style={{ padding: 16, display: 'grid', gap: 12 }}>
				<div style={{ display: 'flex', gap: 8 }}>
					<button aria-label="Создать" style={{ background: 'var(--primary)', color: 'white', padding: '6px 10px', borderRadius: 6, border: 0 }}>Добавить проект</button>
					<a href="#/global-settings" style={{ background: 'var(--surface)', color: 'var(--text)', padding: '6px 10px', borderRadius: 6, textDecoration: 'none', border: '1px solid var(--border)' }}>Глобальные настройки</a>
				</div>
				<div style={{ border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
					<ul role="list" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
						{MOCK_PROJECTS.map(p => (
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
				</div>
			</div>
		</div>
	);
}
