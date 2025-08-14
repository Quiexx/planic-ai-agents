import React, { useState } from 'react';

type Step = 'idle' | 'preview' | 'errors' | 'success';

export function ImportPage() {
	const [step, setStep] = useState<Step>('idle');
	const [fileNames, setFileNames] = useState<string[]>([]);

	function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
		const files = Array.from(e.target.files ?? []).map(f => f.name);
		setFileNames(files);
		setStep('preview');
	}

	return (
		<div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
			<div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 12, borderBottom: '1px solid var(--border)' }}>
				<strong style={{ marginRight: 8 }}>Import</strong>
				<div style={{ fontSize: 12, color: 'var(--muted)' }}>Шаг: {step}</div>
				<div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
					{step !== 'idle' && <button onClick={() => setStep('idle')} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', padding: '4px 8px', borderRadius: 6 }}>Reset</button>}
				</div>
			</div>

			<div style={{ padding: 12 }}>
				<div style={{ marginBottom: 12, fontSize: 12, color: 'var(--muted)' }}>Примечание: в реальной версии CSV берутся по URL из настроек проекта. Ручная загрузка используется здесь только для прототипа.</div>
				<div style={{ display: 'grid', gap: 16 }}>
					{step === 'idle' && (
						<div style={{ border: '1px dashed var(--border)', borderRadius: 8, padding: 24, textAlign: 'center', color: 'var(--muted)' }}>
							<div>Upload CSV (epics.csv, userstories.csv, tasks.csv)</div>
							<input type="file" multiple accept=".csv" onChange={onFiles} style={{ marginTop: 12 }} />
						</div>
					)}

					{step === 'preview' && (
						<div>
							<div style={{ marginBottom: 8, color: 'var(--muted)' }}>Загружено: {fileNames.join(', ') || '—'}</div>
							<div style={{ overflow: 'auto', border: '1px solid var(--border)', borderRadius: 8 }}>
								<table style={{ width: '100%', borderCollapse: 'collapse' }}>
									<thead>
										<tr style={{ background: 'var(--surface)' }}>
											<th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid var(--border)' }}>Type</th>
											<th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid var(--border)' }}>Title</th>
											<th style={{ textAlign: 'left', padding: 8, borderBottom: '1px solid var(--border)' }}>Valid</th>
										</tr>
									</thead>
									<tbody>
										{Array.from({ length: 5 }).map((_, i) => (
											<tr key={i}>
												<td style={{ padding: 8, borderBottom: '1px solid var(--border)' }}>{['Epic','Story','Task'][i % 3]}</td>
												<td style={{ padding: 8, borderBottom: '1px solid var(--border)' }}>Item {i + 1}</td>
												<td style={{ padding: 8, borderBottom: '1px solid var(--border)', color: i === 2 ? 'var(--warning)' : 'var(--success)' }}>{i === 2 ? 'Warning' : 'OK'}</td>
											</tr>
										))}
								</tbody>
							</table>
						</div>
						<div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
							<button onClick={() => setStep('errors')} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', padding: '6px 10px', borderRadius: 6 }}>View Errors</button>
							<button onClick={() => setStep('success')} style={{ background: 'var(--primary)', color: 'white', border: '1px solid var(--border)', padding: '6px 10px', borderRadius: 6 }}>Apply</button>
						</div>
					</div>
					)}

					{step === 'errors' && (
						<div>
							<div style={{ color: 'var(--warning)', marginBottom: 8 }}>Найдены предупреждения и ошибки</div>
							<ul style={{ margin: 0, paddingLeft: 16 }}>
								<li>Task 3: duration missing (error)</li>
								<li>Story 2: unknown assignee (warning)</li>
							</ul>
							<div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
								<button onClick={() => setStep('preview')} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', padding: '6px 10px', borderRadius: 6 }}>Back</button>
								<button onClick={() => setStep('success')} style={{ background: 'var(--primary)', color: 'white', border: '1px solid var(--border)', padding: '6px 10px', borderRadius: 6 }}>Apply with warnings</button>
							</div>
						</div>
					)}

					{step === 'success' && (
						<div style={{ color: 'var(--success)' }}>Импорт применён. Данные будут синхронизированы.</div>
					)}
				</div>
			</div>
		</div>
	);
}
