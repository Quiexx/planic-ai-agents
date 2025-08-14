import React, { useState } from 'react';

export function SettingsPage() {
	const [tab, setTab] = useState<'general' | 'integrations' | 'reference'>('general');
	const [statusStart, setStatusStart] = useState('Developing, In Progress');
	const [statusFinish, setStatusFinish] = useState('Done');
	const [csvEpics, setCsvEpics] = useState('https://…/epics.csv');
	const [csvStories, setCsvStories] = useState('https://…/userstories.csv');
	const [csvTasks, setCsvTasks] = useState('https://…/tasks.csv');

	const [apiUrl, setApiUrl] = useState('https://taiga.example.com/api/v1');
	const [accountLogin, setAccountLogin] = useState('service_account');
	const [accountPassword, setAccountPassword] = useState('');

	type Executor = { login: string; fullName: string; weeklyHours: number };
	const [executors, setExecutors] = useState<Executor[]>([
		{ login: 'austyantsev', fullName: 'Andrey Ustyantsev', weeklyHours: 40 },
		{ login: 'alice', fullName: 'Alice Example', weeklyHours: 40 },
		{ login: 'bob', fullName: 'Bob Example', weeklyHours: 32 },
	]);

	function updateHours(login: string, hours: number) {
		setExecutors(prev => prev.map(e => e.login === login ? { ...e, weeklyHours: isNaN(hours) ? 0 : hours } : e));
	}

	return (
		<div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
			<div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 12, borderBottom: '1px solid var(--border)' }}>
				<strong style={{ marginRight: 8 }}>Project Settings</strong>
				<nav style={{ display: 'flex', gap: 8 }}>
					<button onClick={() => setTab('general')} style={{ background: tab === 'general' ? 'var(--surface)' : 'transparent', color: 'var(--text)', border: '1px solid var(--border)', padding: '6px 10px', borderRadius: 6 }}>General</button>
					<button onClick={() => setTab('integrations')} style={{ background: tab === 'integrations' ? 'var(--surface)' : 'transparent', color: 'var(--text)', border: '1px solid var(--border)', padding: '6px 10px', borderRadius: 6 }}>Integrations</button>
					<button onClick={() => setTab('reference')} style={{ background: tab === 'reference' ? 'var(--surface)' : 'transparent', color: 'var(--text)', border: '1px solid var(--border)', padding: '6px 10px', borderRadius: 6 }}>Reference</button>
				</nav>
			</div>
			<div style={{ padding: 16, display: 'grid', gap: 16 }}>
				{tab === 'general' && (
					<div style={{ display: 'grid', gap: 16 }}>
						<section style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 12 }}>
							<div style={{ fontWeight: 600, marginBottom: 8 }}>Маппинг статусов</div>
							<div style={{ display: 'grid', gap: 8, maxWidth: 720 }}>
								<label style={{ display: 'grid', gap: 4 }}>
									<span>Статусы «start» (через запятую)</span>
									<input value={statusStart} onChange={e => setStatusStart(e.target.value)} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px' }} />
								</label>
								<label style={{ display: 'grid', gap: 4 }}>
									<span>Статусы «finish» (через запятую)</span>
									<input value={statusFinish} onChange={e => setStatusFinish(e.target.value)} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px' }} />
								</label>
							</div>
						</section>
						<section style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 12 }}>
							<div style={{ fontWeight: 600, marginBottom: 8 }}>CSV источники</div>
							<div style={{ display: 'grid', gap: 8, maxWidth: 720 }}>
								<label style={{ display: 'grid', gap: 4 }}>
									<span>Epics CSV URL</span>
									<input value={csvEpics} onChange={e => setCsvEpics(e.target.value)} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px' }} />
								</label>
								<label style={{ display: 'grid', gap: 4 }}>
									<span>User Stories CSV URL</span>
									<input value={csvStories} onChange={e => setCsvStories(e.target.value)} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px' }} />
								</label>
								<label style={{ display: 'grid', gap: 4 }}>
									<span>Tasks CSV URL</span>
									<input value={csvTasks} onChange={e => setCsvTasks(e.target.value)} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px' }} />
								</label>
							</div>
						</section>
					</div>
				)}

				{tab === 'integrations' && (
					<div style={{ display: 'grid', gap: 16 }}>
						<section style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 12 }}>
							<div style={{ fontWeight: 600, marginBottom: 8 }}>Taiga API</div>
							<div style={{ display: 'grid', gap: 8, maxWidth: 720 }}>
								<label style={{ display: 'grid', gap: 4 }}>
									<span>API URL</span>
									<input value={apiUrl} onChange={e => setApiUrl(e.target.value)} placeholder="https://…/api/v1" style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px' }} />
								</label>
								<label style={{ display: 'grid', gap: 4 }}>
									<span>Login</span>
									<input value={accountLogin} onChange={e => setAccountLogin(e.target.value)} placeholder="service_account" style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px' }} />
								</label>
								<label style={{ display: 'grid', gap: 4 }}>
									<span>Password</span>
									<input value={accountPassword} onChange={e => setAccountPassword(e.target.value)} type="password" placeholder="••••••" style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px' }} />
								</label>
							</div>
						</section>
						<section style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 12 }}>
							<div style={{ fontWeight: 600, marginBottom: 8 }}>Sync & Recalc</div>
							<div style={{ display: 'flex', gap: 8 }}>
								<button style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', padding: '6px 10px', borderRadius: 6 }}>Sync</button>
								<button style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', padding: '6px 10px', borderRadius: 6 }}>Recalc</button>
							</div>
							<div style={{ fontSize: 12, color: 'var(--muted)' }}>Автосинк — раз в час (см. Global Settings).</div>
						</section>
					</div>
				)}

				{tab === 'reference' && (
					<div style={{ display: 'grid', gap: 16 }}>
						<section style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 12 }}>
							<div style={{ fontWeight: 600, marginBottom: 8 }}>Команда (из CSV) и недельная доступность</div>
							<div style={{ border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
								<table style={{ width: '100%', borderCollapse: 'collapse' }}>
									<thead>
										<tr style={{ background: 'var(--surface)' }}>
											<th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid var(--border)' }}>Логин</th>
											<th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid var(--border)' }}>ФИО</th>
											<th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid var(--border)' }}>Часы/нед</th>
										</tr>
									</thead>
									<tbody>
										{executors.map(ex => (
											<tr key={ex.login}>
												<td style={{ padding: 8, borderBottom: '1px solid var(--border)' }}>{ex.login}</td>
												<td style={{ padding: 8, borderBottom: '1px solid var(--border)' }}>{ex.fullName}</td>
												<td style={{ padding: 8, borderBottom: '1px solid var(--border)' }}>
													<input type="number" min={0} max={80} value={ex.weeklyHours} onChange={e => updateHours(ex.login, parseInt(e.target.value || '0', 10))} style={{ width: 100, background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '4px 8px' }} />
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
							<div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 8 }}>Список импортируется из CSV (login, full name). Здесь задаётся недельная доступность (ч/нед) по проекту.</div>
						</section>
					</div>
				)}
			</div>
		</div>
	);
}
