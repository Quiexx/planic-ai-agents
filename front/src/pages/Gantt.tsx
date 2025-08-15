import React, { useMemo, useRef, useState } from 'react';

type Status = 'planned' | 'in_progress' | 'done';

type WorkItem = {
	id: string;
	title: string;
	ref: number;
	level: 0 | 1 | 2; // epic/story/task
	status: Status;
	startDay: number;
	minDays: number;
	maxDays: number;
	bufferDays: number;
	assignee: string;
	dependsOn?: string[];
};

const HOLIDAYS_DAYS = new Set<number>([5, 23, 60]);
const ABSENCES_BY_USER: Record<string, number[]> = { Alice: [10, 11], Bob: [20], Carol: [33] };

const DATA: WorkItem[] = [
	{ id: 'E-1', title: 'Epic: Authentication', ref: 101, level: 0, status: 'done', startDay: 1, minDays: 3, maxDays: 5, bufferDays: 1, assignee: 'Alice' },
	{ id: 'S-0', title: 'Story: Auth foundation', ref: 200, level: 1, status: 'done', startDay: 2, minDays: 2, maxDays: 3, bufferDays: 1, assignee: 'Alice', dependsOn: ['E-1'] },
	{ id: 'E-2', title: 'Epic: Reporting', ref: 102, level: 0, status: 'in_progress', startDay: 6, minDays: 5, maxDays: 8, bufferDays: 3, assignee: 'Alice' },
	{ id: 'S-1', title: 'Story: Login UX', ref: 201, level: 1, status: 'in_progress', startDay: 7, minDays: 3, maxDays: 5, bufferDays: 2, assignee: 'Alice', dependsOn: ['E-2'] },
	{ id: 'T-1', title: 'Task: UI screens', ref: 301, level: 2, status: 'in_progress', startDay: 8, minDays: 2, maxDays: 3, bufferDays: 1, assignee: 'Alice', dependsOn: ['S-1'] },
	{ id: 'T-2', title: 'Task: Form validation', ref: 302, level: 2, status: 'planned', startDay: 10, minDays: 2, maxDays: 3, bufferDays: 1, assignee: 'Bob', dependsOn: ['S-1'] },
	{ id: 'S-2', title: 'Story: OAuth2', ref: 202, level: 1, status: 'planned', startDay: 13, minDays: 3, maxDays: 5, bufferDays: 2, assignee: 'Bob', dependsOn: ['E-2'] },
	{ id: 'T-3', title: 'Task: OAuth flow', ref: 303, level: 2, status: 'planned', startDay: 14, minDays: 2, maxDays: 3, bufferDays: 2, assignee: 'Bob', dependsOn: ['S-2'] },
	{ id: 'S-3', title: 'Story: Charts', ref: 203, level: 1, status: 'planned', startDay: 16, minDays: 3, maxDays: 4, bufferDays: 2, assignee: 'Carol', dependsOn: ['E-2'] },
	{ id: 'T-4', title: 'Task: Bar chart', ref: 304, level: 2, status: 'planned', startDay: 17, minDays: 2, maxDays: 3, bufferDays: 1, assignee: 'Carol', dependsOn: ['S-3'] },
];

function statusColor(s: Status) {
	switch (s) {
		case 'planned':
			return '#64748b';
		case 'in_progress':
			return 'var(--primary)';
		case 'done':
			return 'var(--success)';
	}
}

function formatDate(base: Date, offsetDays: number) {
	const d = new Date(base);
	d.setDate(d.getDate() + offsetDays);
	return d.toLocaleDateString('ru-RU');
}

function emitInfo(item: WorkItem | null, base: Date) {
	window.dispatchEvent(new CustomEvent('planic-info-panel', { detail: item ? {
		title: `${item.title} (#${item.ref})`,
		lines: [
			`Статус: ${item.status}`,
			`Исполнитель: ${item.assignee}`,
			`Оценки: min ${item.minDays} дн · max ${item.maxDays} дн · буфер ${item.bufferDays} дн`,
			`Даты: старт ${formatDate(base, item.startDay)}, финиш ${formatDate(base, item.startDay + item.minDays)}, буфер-финиш ${formatDate(base, item.startDay + item.minDays + item.bufferDays)}`,
		]
	} : null }));
}

function getDateRange(start: Date, days: number) {
	const parts = [] as { date: Date; dayIndex: number }[];
	for (let i = 0; i < days; i++) {
		const d = new Date(start);
		d.setDate(start.getDate() + i);
		parts.push({ date: d, dayIndex: i });
	}
	return parts;
}

export function GanttPage({ projectName }: { projectName?: string }) {
	const [zoom, setZoom] = useState<'day' | 'week' | 'month'>('week');
	const [state, setState] = useState<'default' | 'loading' | 'empty' | 'error'>('default');
	const [startDateInput, setStartDateInput] = useState<string>('');
	const [endDateInput, setEndDateInput] = useState<string>('');

	React.useEffect(() => {
		if (startDateInput) {
			const f: any = (globalThis as any).fetch;
			if (typeof f === 'function') f(`/projects/demo/gantt?from=${encodeURIComponent(startDateInput)}`);
		}
	}, [startDateInput]);
	const [selectedId, setSelectedId] = useState<string | null>(null);

	const today = useMemo(() => { const d = new Date(); d.setHours(0,0,0,0); return d; }, []);
	const rangeStart = useMemo(() => (startDateInput ? new Date(startDateInput) : today), [startDateInput, today]);
	rangeStart.setHours(0,0,0,0);
	const rangeEnd = useMemo(() => (endDateInput ? new Date(endDateInput) : new Date(today.getTime() + 60*86400000)), [endDateInput, today]);
	rangeEnd.setHours(0,0,0,0);
	const totalDays = Math.max(1, Math.round((rangeEnd.getTime() - rangeStart.getTime()) / 86400000));

	const days = useMemo(() => getDateRange(rangeStart, totalDays), [rangeStart, totalDays]);
	const todayIndex = days.findIndex(x => x.date.getTime() === today.getTime());
	const dayWidth = zoom === 'day' ? 28 : zoom === 'week' ? 18 : 10;
	const rowHeight = 28;
	const listWidth = 360;
	const visibleTasks = state === 'empty' ? [] : DATA;

	const scrollRef = useRef<HTMLDivElement>(null);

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
		return (
			<div style={{ position: 'relative', width: days.length * dayWidth, height: 24, borderBottom: '1px solid var(--border)', background: 'var(--bg)', zIndex: 2 }}>
				{groups.map((g, idx) => {
					const left = groups.slice(0, idx).reduce((sum, prev) => sum + prev.span, 0) * dayWidth;
					return (
						<div key={idx} style={{ position: 'absolute', left, width: g.span * dayWidth, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)', fontSize: 12, borderLeft: '1px solid var(--border)' }}>{g.label}</div>
					);
				})}
			</div>
		);
	}, [dayWidth, days]);

	const dayHeader = useMemo(() => (
		<div style={{ position: 'sticky', top: 0, width: days.length * dayWidth, height: 28, borderBottom: '1px solid var(--border)', background: 'var(--bg)', zIndex: 2 }}>
			{days.map(({ date, dayIndex }) => {
				const isWeekend = [0,6].includes(date.getDay());
				const isHoliday = HOLIDAYS_DAYS.has(dayIndex);
				const dow = ['Вс','Пн','Вт','Ср','Чт','Пт','Сб'][date.getDay()];
				return (
					<div key={dayIndex} style={{ position: 'absolute', left: dayIndex * dayWidth, top: 0, width: dayWidth, height: '100%', borderLeft: '1px solid var(--border)', background: isHoliday ? 'rgba(239,68,68,0.28)' : isWeekend ? 'rgba(148,163,184,0.26)' : 'transparent', color: 'var(--muted)', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', lineHeight: 1 }}>
						<span>{dow}</span>
						<span style={{ fontSize: 11 }}>{date.getDate()}</span>
					</div>
				);
			})}
		</div>
	), [dayWidth, days]);

	const grid = useMemo(() => (
		<div style={{ position: 'relative', width: days.length * dayWidth, height: visibleTasks.length * rowHeight }}>
			{days.map((_, d) => (
				<div key={d} style={{ position: 'absolute', left: d * dayWidth, top: 0, bottom: 0, width: 1, background: 'var(--border)' }} />
			))}
			{visibleTasks.map((t, idx) => {
				let left = t.startDay * dayWidth;
				let minWidth = t.minDays * dayWidth;
				let bufferWidth = t.bufferDays * dayWidth;
				const absences = new Set(ABSENCES_BY_USER[t.assignee] || []);
				const selected = selectedId === t.id;
				// Clamp if bar starts before visible area
				if (left < 0) {
					const shift = -left;
					left = 0;
					const reduceMin = Math.min(minWidth, shift);
					minWidth -= reduceMin;
					const remaining = shift - reduceMin;
					if (remaining > 0) bufferWidth = Math.max(0, bufferWidth - remaining);
				}
				return (
					<div key={t.id} style={{ position: 'absolute', top: idx * rowHeight + 6, left, height: 16, width: Math.max(0, minWidth + bufferWidth), outline: selected ? '2px solid #f59e0b' : 'none', outlineOffset: 0, borderRadius: 4, zIndex: 1 }}>
						<div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: minWidth, background: statusColor(t.status), borderTopLeftRadius: 4, borderBottomLeftRadius: 4 }} />
						<div style={{ position: 'absolute', left: minWidth, top: 0, bottom: 0, width: bufferWidth, background: 'rgba(245,158,11,0.42)', borderTopRightRadius: 4, borderBottomRightRadius: 4, borderLeft: bufferWidth > 0 ? '1px solid rgba(245,158,11,0.9)' : 'none' }} />
						{/* Absences as red ticks on the task */}
						{Array.from({ length: t.minDays + t.bufferDays }).map((_, off) => {
							const day = t.startDay + off;
							if (!absences.has(day)) return null;
							const tickLeft = (day - t.startDay) * dayWidth + (left === 0 && t.startDay < 0 ? (t.startDay * -dayWidth) : 0);
							return <div key={off} title="Отсутствие" style={{ position: 'absolute', left: tickLeft, top: -4, width: 2, height: 24, background: 'var(--danger)' }} />;
						})}
					</div>
				);
			})}
			{/* Today indicator */}
			{todayIndex >= 0 && (
				<div style={{ position: 'absolute', left: todayIndex * dayWidth, top: 0, bottom: 0, width: 2, background: 'var(--warning)' }} />
			)}
			{/* Dependency elbows below bars */}
			<svg width={days.length * dayWidth} height={visibleTasks.length * rowHeight} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', zIndex: 0 }}>
				{visibleTasks.flatMap((t, idx) => (t.dependsOn || []).map(depId => {
					const depIdx = visibleTasks.findIndex(x => x.id === depId);
					if (depIdx < 0) return null;
					const fromX = (visibleTasks[depIdx].startDay + visibleTasks[depIdx].minDays + visibleTasks[depIdx].bufferDays) * dayWidth;
					const fromY = depIdx * rowHeight + 14;
					const toX = t.startDay * dayWidth;
					const toY = idx * rowHeight + 14;
					const pad = 8;
					const low = Math.min(depIdx, idx);
					const yMid = (low + 1) * rowHeight; // between rows
					return (
						<g key={`${t.id}-${depId}`}>
							<path d={`M ${fromX} ${fromY} L ${fromX + pad} ${fromY} L ${fromX + pad} ${yMid} L ${toX - pad} ${yMid} L ${toX - pad} ${toY} L ${toX} ${toY}`} stroke="var(--muted)" fill="none" strokeWidth={1.5} />
							<polygon points={`${toX-4},${toY-4} ${toX-4},${toY+4} ${toX},${toY}`} fill="var(--muted)" />
						</g>
					);
				}))}
			</svg>
		</div>
	), [dayWidth, rowHeight, days, todayIndex, visibleTasks, selectedId]);

	return (
		<div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
			<div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 12, borderBottom: '1px solid var(--border)' }}>
				<strong style={{ marginRight: 8 }}>Gantt</strong>
				<span style={{ color: 'var(--muted)' }}>{projectName ? `Проект: ${projectName}` : ''}</span>
				<label style={{ fontSize: 12, color: 'var(--muted)', marginLeft: 12 }}>Zoom</label>
				<select value={zoom} onChange={e => setZoom(e.target.value as any)} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '4px 8px' }}>
					<option value="day">Day</option>
					<option value="week">Week</option>
					<option value="month">Month</option>
				</select>
				<div style={{ display: 'flex', gap: 6, marginLeft: 8, alignItems: 'center' }}>
					<label htmlFor="gantt-from" style={{ fontSize: 12, color: 'var(--muted)' }}>От</label>
					<input id="gantt-from" type="date" value={startDateInput} onChange={e => setStartDateInput(e.target.value)} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '4px 8px' }} />
					<label htmlFor="gantt-to" style={{ fontSize: 12, color: 'var(--muted)' }}>До</label>
					<input id="gantt-to" type="date" value={endDateInput} onChange={e => setEndDateInput(e.target.value)} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 6, padding: '4px 8px' }} />
				</div>
				<div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
					<span style={{ fontSize: 12, color: 'var(--muted)' }}>Легенда:</span>
					<span style={{ width: 12, height: 6, background: 'var(--primary)', display: 'inline-block', borderRadius: 2 }} /> <span style={{ fontSize: 12, color: 'var(--muted)' }}>min</span>
					<span style={{ width: 12, height: 6, background: 'rgba(245,158,11,0.7)', display: 'inline-block', borderRadius: 2 }} /> <span style={{ fontSize: 12, color: 'var(--muted)' }}>buffer</span>
					<span style={{ width: 2, height: 12, background: 'var(--danger)', display: 'inline-block' }} /> <span style={{ fontSize: 12, color: 'var(--muted)' }}>absence</span>
				</div>
			</div>

			{state === 'loading' && <div style={{ padding: 16, color: 'var(--muted)' }}>Loading…</div>}
			{state === 'error' && <div style={{ padding: 16, color: 'var(--danger)' }}>Ошибка загрузки временной шкалы.</div>}
			{state !== 'loading' && state !== 'error' && (
				<div ref={scrollRef} style={{ display: 'grid', gridTemplateColumns: `${listWidth}px 1fr`, gridTemplateRows: '24px 28px 1fr auto', overflow: 'auto', flex: 1 }}>
					{/* Left header placeholder to align with month/day rows */}
					<div style={{ borderRight: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }} />
					<div style={{ position: 'sticky', top: 0, background: 'var(--bg)', zIndex: 3 }}>{monthHeader}</div>
					<div style={{ borderRight: '1px solid var(--border)', borderBottom: '1px solid var(--border)', position: 'sticky', top: 24, background: 'var(--bg)', zIndex: 3, display: 'flex', alignItems: 'center', paddingLeft: 8, fontSize: 12, color: 'var(--muted)' }}>Работы</div>
					<div style={{ position: 'sticky', top: 24, background: 'var(--bg)', zIndex: 3 }}>{dayHeader}</div>
					{/* Left list */}
					<div role="tree" style={{ borderRight: '1px solid var(--border)' }}>
						{visibleTasks.length === 0 ? (
							<div style={{ padding: 16, color: 'var(--muted)' }}>Нет задач для отображения. Настройте фильтры.</div>
						) : (
							<div>
								{visibleTasks.map((t) => (
									<div key={t.id} onClick={() => { setSelectedId(t.id); emitInfo(t, rangeStart); }} style={{ height: rowHeight, display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 8, cursor: 'pointer', background: selectedId === t.id ? 'rgba(37,99,235,0.12)' : 'transparent' }}>
										<span style={{ width: 48, color: 'var(--muted)' }}>#{t.ref}</span>
										<span style={{ marginLeft: t.level * 12 }}>{t.title}</span>
										<span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--muted)' }}>{t.assignee}</span>
										<span style={{ fontSize: 11, border: '1px solid var(--border)', borderRadius: 999, padding: '2px 6px', color: 'var(--muted)' }}>{t.status}</span>
									</div>
								))}
							</div>
						)}
					</div>
					{/* Timeline */}
					<div role="grid">
						{visibleTasks.length > 0 && <div style={{ position: 'relative', minHeight: '100%' }}>{grid}</div>}
						{/* Absence lanes */}
						<div style={{ position: 'relative', width: days.length * dayWidth, marginTop: 8 }}>
							<div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>Отсутствия</div>
							{['Alice','Bob','Carol'].map((name) => (
								<div key={name} style={{ position: 'relative', height: 18, marginBottom: 6 }}>
									{days.map((_, d) => (
										<div key={d} style={{ position: 'absolute', left: d * dayWidth, top: 0, bottom: 0, width: 1, background: 'var(--border)' }} />
									))}
									{(ABSENCES_BY_USER[name] || []).map(day => (
										<div key={day} title={`${name}: отсутствие`} style={{ position: 'absolute', left: day * dayWidth, top: 0, height: 18, width: dayWidth, background: 'rgba(239,68,68,0.35)', borderRadius: 3 }} />
									))}
									<div style={{ position: 'absolute', left: -listWidth + 8, top: 0, height: 18, width: listWidth - 8, color: 'var(--muted)', fontSize: 12, display: 'flex', alignItems: 'center' }}>{name}</div>
								</div>
							))}
						</div>
					</div>
				</div>
			)}
			<aside role="complementary" aria-label="Info Panel" />
		</div>
	);
}
