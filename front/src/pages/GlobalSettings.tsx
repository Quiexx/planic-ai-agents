import React, { useState } from 'react';

export function GlobalSettingsPage() {
	const [workWeek, setWorkWeek] = useState('Mon–Fri');
	const [hoursPerDay, setHoursPerDay] = useState(8);
	const [holidays, setHolidays] = useState('2025-01-01\n2025-05-01');
	const [syncCron, setSyncCron] = useState('0 * * * *');
	const [apiLimits, setApiLimits] = useState('maxResponseMB=10; paginate=false');

	return (
		<div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
			<div style={{ padding: 12, borderBottom: '1px solid var(--border)' }}>
				<strong>Глобальные настройки</strong>
			</div>
			<div style={{ padding: 16, display: 'grid', gap: 16, maxWidth: 900 }}>
				<section style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 12 }}>
					<div style={{ fontWeight: 600, marginBottom: 8 }}>Календари и праздники</div>
					<div style={{ display: 'grid', gap: 8 }}>
						<label style={{ display: 'grid', gap: 4 }}>
							<span>Рабочая неделя</span>
							<input value={workWeek} onChange={e => setWorkWeek(e.target.value)} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px' }} />
						</label>
						<label style={{ display: 'grid', gap: 4 }}>
							<span>Часы в день</span>
							<input type="number" value={hoursPerDay} onChange={e => setHoursPerDay(parseInt(e.target.value || '0', 10))} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px', width: 120 }} />
						</label>
						<label style={{ display: 'grid', gap: 4 }}>
							<span>Праздники (по одному в строке, YYYY-MM-DD)</span>
							<textarea rows={4} value={holidays} onChange={e => setHolidays(e.target.value)} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px' }} />
						</label>
					</div>
				</section>

				<section style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 12 }}>
					<div style={{ fontWeight: 600, marginBottom: 8 }}>Taiga Sync</div>
					<div style={{ display: 'grid', gap: 8 }}>
						<label style={{ display: 'grid', gap: 4 }}>
							<span>CRON расписание синка</span>
							<input value={syncCron} onChange={e => setSyncCron(e.target.value)} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px' }} />
						</label>
						<div style={{ fontSize: 14, color: 'var(--muted)' }}>Ручной запуск доступен из экрана проекта (Sync/Recalc).</div>
					</div>
				</section>

				<section style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 12 }}>
					<div style={{ fontWeight: 600, marginBottom: 8 }}>Производительность</div>
					<label style={{ display: 'grid', gap: 4 }}>
						<span>Лимиты API/ответов</span>
						<input value={apiLimits} onChange={e => setApiLimits(e.target.value)} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px' }} />
					</label>
				</section>
			</div>
		</div>
	);
}
