import React from 'react';

const MOCK_PROJECTS = [
	{ id: 'p1', name: 'Demo Project A' },
	{ id: 'p2', name: 'Demo Project B' }
];

export function HomePage() {
	return (
		<div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
			<div style={{ padding: 12, borderBottom: '1px solid var(--border)' }}>
				<strong>Проекты</strong>
			</div>
			<div style={{ padding: 16, display: 'grid', gap: 12 }}>
				<div style={{ display: 'flex', gap: 8 }}>
					<a href="#/project/new" style={{ background: 'var(--primary)', color: 'white', padding: '6px 10px', borderRadius: 6, textDecoration: 'none' }}>Добавить проект</a>
					<a href="#/global-settings" style={{ background: 'var(--surface)', color: 'var(--text)', padding: '6px 10px', borderRadius: 6, textDecoration: 'none', border: '1px solid var(--border)' }}>Глобальные настройки</a>
				</div>
				<div style={{ border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
					<table style={{ width: '100%', borderCollapse: 'collapse' }}>
						<thead>
							<tr style={{ background: 'var(--surface)' }}>
								<th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid var(--border)' }}>Проект</th>
								<th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid var(--border)' }}>Действия</th>
							</tr>
						</thead>
						<tbody>
							{MOCK_PROJECTS.map(p => (
								<tr key={p.id}>
									<td style={{ padding: 8, borderBottom: '1px solid var(--border)' }}>{p.name}</td>
									<td style={{ padding: 8, borderBottom: '1px solid var(--border)', display: 'flex', gap: 8 }}>
										<a href={`#/gantt?project=${p.id}`} style={{ color: 'var(--primary)', textDecoration: 'none' }}>Gantt</a>
										<a href={`#/resources?project=${p.id}`} style={{ color: 'var(--primary)', textDecoration: 'none' }}>Resources</a>
										<a href={`#/import?project=${p.id}`} style={{ color: 'var(--primary)', textDecoration: 'none' }}>Import</a>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</div>
		</div>
	);
}
