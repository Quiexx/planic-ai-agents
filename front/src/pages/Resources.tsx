import React, { useMemo, useState } from 'react';

const DAYS = 28;
const WORK_HOURS_PER_DAY = 8;
const HOLIDAYS_DAYS = new Set<number>([5, 23, 60]);
const ABSENCES_BY_USER: Record<string, number[]> = { Alice: [10, 11], Bob: [20], Carol: [7, 8] };

function getDateRange(start: Date, days: number) {
	const parts = [] as { date: Date; dayIndex: number }[];
	for (let i = 0; i < days; i++) {
		const d = new Date(start);
		d.setDate(start.getDate() + i);
		parts.push({ date: d, dayIndex: i });
	}
	return parts;
}

function colorForLoad(total: number) {
	const ratio = Math.max(0, Math.min(1, total / WORK_HOURS_PER_DAY));
	const r = ratio < 0.5 ? 255 : Math.round(255 * (1 - (ratio - 0.5) * 2));
	const g = ratio < 0.5 ? Math.round(255 * (ratio * 2)) : 255;
	return `rgba(${r},${g},0,0.35)`;
}

type Row = {
	assignee: string;
	norm: number; // hours/day
	minHoursByDay: number[];
	bufferHoursByDay: number[];
};

const MOCK_ROWS: Row[] = ['Alice', 'Bob', 'Carol'].map((name, i) => ({
	assignee: name,
	norm: 8,
	minHoursByDay: Array.from({ length: DAYS }).map((_, d) => (d + i) % 5 === 0 ? 0 : (d % 3 === 0 ? 4 : 6)),
	bufferHoursByDay: Array.from({ length: DAYS }).map((_, d) => (d % 4 === 0 ? 2 : 1)),
}));

export function ResourcesPage({ projectName }: { projectName?: string }) {
	const [state, setState] = useState<'default' | 'loading' | 'error'>('default');
	const [startDateInput, setStartDateInput] = useState<string>('');
	const [endDateInput, setEndDateInput] = useState<string>('');

	React.useEffect(() => {
		if (endDateInput) {
			const f: any = (globalThis as any).fetch;
			if (typeof f === 'function') f(`/projects/demo/resources?to=${encodeURIComponent(endDateInput)}`);
		}
	}, [endDateInput]);
	const today = useMemo(() => { const d = new Date(); d.setHours(0,0,0,0); return d; }, []);
	const rangeStart = useMemo(() => (startDateInput ? new Date(startDateInput) : today), [startDateInput, today]);
	rangeStart.setHours(0,0,0,0);
	const rangeEnd = useMemo(() => (endDateInput ? new Date(endDateInput) : new Date(today.getTime() + DAYS*86400000)), [endDateInput, today]);
	rangeEnd.setHours(0,0,0,0);
	const dayCount = Math.max(1, Math.round((rangeEnd.getTime() - rangeStart.getTime()) / 86400000));
	const days = useMemo(() => getDateRange(rangeStart, dayCount), [rangeStart, dayCount]);

	const monthHeader = useMemo(() => {
		const groups: { label: string; span: number }[] = [];
		let i = 0;
		while (i < days.length) {
			const m = days[i].date.toLocaleString('ru-RU', { month: 'long', year: 'numeric' });
			let span = 0;
			while (i + span < days.length && days[i + span].date.getMonth() === days[i].date.getMonth()) span++;
			groups.push({ label: m, span });
			i += span;
		}
		return groups;
	}, [days]);

	return (
		<div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
			<div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 12, borderBottom: '1px solid var(--border)' }}>
				<strong>Resources</strong>
				<span style={{ color: 'var(--muted)' }}>{projectName ? `Проект: ${projectName}` : ''}</span>
				<div style={{ marginLeft: 'auto', display: 'flex', gap: 6, alignItems: 'center' }}>
					<label htmlFor="res-from" style={{ fontSize: 12, color: 'var(--muted)' }}>От</label>
					<input id="res-from" type="date" value={startDateInput} onChange={e => setStartDateInput(e.target.value)} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '4px 8px' }} />
					<label htmlFor="res-to" style={{ fontSize: 12, color: 'var(--muted)' }}>До</label>
					<input id="res-to" type="date" value={endDateInput} onChange={e => setEndDateInput(e.target.value)} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '4px 8px' }} />
					<button onClick={() => setState('default')} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', padding: '4px 8px', borderRadius: 6 }}>Default</button>
					<button onClick={() => setState('loading')} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', padding: '4px 8px', borderRadius: 6 }}>Loading</button>
					<button onClick={() => setState('error')} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', padding: '4px 8px', borderRadius: 6 }}>Error</button>
				</div>
			</div>

			{state === 'loading' && <div style={{ padding: 16, color: 'var(--muted)' }}>Loading…</div>}
			{state === 'error' && <div style={{ padding: 16, color: 'var(--danger)' }}>Ошибка загрузки ресурсов.</div>}
			{state === 'default' && (
				<div style={{ overflow: 'auto', padding: 12 }}>
					<table role="grid" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
						<thead>
							<tr>
								<th style={{ position: 'sticky', left: 0, background: 'var(--bg)', zIndex: 2, textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid var(--border)', borderRight: '1px solid var(--border)' }}>Исполнитель / норма</th>
								{monthHeader.map((g, idx) => (
									<th key={idx} colSpan={g.span} style={{ textAlign: 'center', padding: '6px 8px', borderBottom: '1px solid var(--border)', color: 'var(--muted)', background: 'var(--bg)' }}>{g.label}</th>
								))}
							</tr>
							<tr>
								<th style={{ position: 'sticky', left: 0, background: 'var(--bg)', zIndex: 2, textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid var(--border)', borderRight: '1px solid var(--border)' }} />
								{days.map(({ date, dayIndex }) => {
									const isWeekend = [0,6].includes(date.getDay());
									const isHoliday = HOLIDAYS_DAYS.has(dayIndex);
									return (
										<th key={dayIndex} style={{ textAlign: 'center', padding: '6px 8px', borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap', color: 'var(--muted)', background: isHoliday ? 'rgba(239,68,68,0.28)' : isWeekend ? 'rgba(148,163,184,0.26)' : 'var(--bg)' }}>{date.getDate()}</th>
									);
								})}
							</tr>
						</thead>
						<tbody>
							{MOCK_ROWS.map((row) => (
								<tr key={row.assignee}>
									<td style={{ position: 'sticky', left: 0, background: 'var(--bg)', zIndex: 1, padding: '6px 8px', borderBottom: '1px solid var(--border)', borderRight: '1px solid var(--border)' }}>{row.assignee} <span style={{ color: 'var(--muted)' }}>({row.norm}ч/д)</span></td>
									{row.minHoursByDay.map((minH, idx) => {
										const bufH = row.bufferHoursByDay[idx];
										const date = days[idx]?.date ?? rangeStart;
										const isWeekend = [0,6].includes(date.getDay());
										const isHoliday = HOLIDAYS_DAYS.has(idx);
										const isAbsence = (ABSENCES_BY_USER[row.assignee] || []).includes(idx);
										const bg = isHoliday || isWeekend || isAbsence ? 'rgba(148,163,184,0.26)' : colorForLoad(minH);
										return (
											<td key={idx} title={isHoliday ? 'Праздник' : isWeekend ? 'Выходной' : isAbsence ? 'Отсутствие' : ''} style={{ textAlign: 'center', padding: '6px 8px', borderBottom: '1px solid var(--border)', borderLeft: '1px solid var(--border)', background: bg }}>
												{isHoliday ? (
													<span role="img" aria-label="holiday">🎉</span>
												) : isAbsence ? (
													<span role="img" aria-label="absence">🚫</span>
												) : isWeekend ? (
													<span role="img" aria-label="weekend">🛌</span>
												) : (
													<>
														<div style={{ fontSize: 12, color: 'var(--text)' }}>{minH}</div>
														{bufH > 0 && <div title="buffer" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 18, height: 18, borderRadius: 999, border: '1px solid var(--border)', color: 'var(--muted)', fontSize: 11, background: 'var(--surface)' }}>{bufH}</div>}
													</>
												)}
											</td>
										);
									})}
								</tr>
							))}
						</tbody>
					</table>
					<ul role="list" style={{ marginTop: 8, fontSize: 12, color: 'var(--muted)' }}>
						<li>Легенда: фон — загрузка по min; кружок — buf; значки: 🎉 праздник, 🛌 выходной, 🚫 отсутствие.</li>
					</ul>
				</div>
			)}
		</div>
	);
}
