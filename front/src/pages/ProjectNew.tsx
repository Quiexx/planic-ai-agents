import React, { useState } from 'react';

export function ProjectNewPage() {
	const [name, setName] = useState('');
	const [epicsUrl, setEpicsUrl] = useState('');
	const [storiesUrl, setStoriesUrl] = useState('');
	const [tasksUrl, setTasksUrl] = useState('');
	const [coef, setCoef] = useState(1.5);
	const [status, setStatus] = useState<string | null>(null);
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	function getApiBase(): string {
		let base = 'http://localhost:3000';
		if (typeof process !== 'undefined' && (process as any)?.env?.VITE_API_BASE_URL) {
			base = (process as any).env.VITE_API_BASE_URL as string;
		}
		try {
			// Avoid TypeScript parse of import.meta via eval
			const meta = (0, eval)('import.meta');
			const viteBase = (meta && (meta as any).env && (meta as any).env.VITE_API_BASE_URL) as string | undefined;
			if (viteBase) base = viteBase;
		} catch {}
		return String(base || '').replace(/\/$/, '');
	}

	async function submit(e: React.FormEvent) {
		e.preventDefault();
		setSubmitting(true);
		setError(null);
		setStatus(null);
		try {
			const apiBase = getApiBase();
			const res = await (globalThis as any).fetch(`${apiBase}/projects`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name,
					epicsCsvUrl: epicsUrl,
					userstoriesCsvUrl: storiesUrl,
					tasksCsvUrl: tasksUrl,
					estimationCoefficient: coef
				})
			});
			if (!res?.ok) {
				setError('Ошибка создания проекта');
				return;
			}
			const body = await res.json();
			const id = String(body?.id || '');
			setStatus('Проект создан');
			window.location.hash = id ? `#/projects/${id}` : '#/'
		} catch (err) {
			setError('Ошибка сети');
		} finally {
			setSubmitting(false);
		}
	}

	return (
		<div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
			<div style={{ padding: 12, borderBottom: '1px solid var(--border)' }}>
				<strong>Добавление проекта</strong>
			</div>
			<form onSubmit={submit} style={{ padding: 16, display: 'grid', gap: 12, maxWidth: 720 }}>
				<label style={{ display: 'grid', gap: 6 }}>
					<span>Название проекта</span>
					<input value={name} onChange={e => setName(e.target.value)} required style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px' }} />
				</label>
				<label style={{ display: 'grid', gap: 6 }}>
					<span>CSV URL — Epics</span>
					<input value={epicsUrl} onChange={e => setEpicsUrl(e.target.value)} placeholder="https://.../epics.csv" required style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px' }} />
				</label>
				<label style={{ display: 'grid', gap: 6 }}>
					<span>CSV URL — User Stories</span>
					<input value={storiesUrl} onChange={e => setStoriesUrl(e.target.value)} placeholder="https://.../userstories.csv" required style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px' }} />
				</label>
				<label style={{ display: 'grid', gap: 6 }}>
					<span>CSV URL — Tasks</span>
					<input value={tasksUrl} onChange={e => setTasksUrl(e.target.value)} placeholder="https://.../tasks.csv" required style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px' }} />
				</label>
				<label style={{ display: 'grid', gap: 6 }}>
					<span>Коэффициент оценок (min→max)</span>
					<input type="number" step="0.1" value={coef} onChange={e => setCoef(parseFloat(e.target.value))} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px' }} />
				</label>
				<div style={{ display: 'flex', gap: 8 }}>
					<button type="submit" disabled={submitting} style={{ background: 'var(--primary)', color: 'white', padding: '6px 10px', borderRadius: 6, border: '1px solid var(--border)' }}>Создать</button>
					<a href="#/" style={{ background: 'var(--surface)', color: 'var(--text)', padding: '6px 10px', borderRadius: 6, textDecoration: 'none', border: '1px solid var(--border)' }}>Отмена</a>
				</div>
				{status && <div style={{ color: 'var(--success)' }}>{status}</div>}
				{error && <div style={{ color: 'var(--error)' }}>{error}</div>}
			</form>
		</div>
	);
}
