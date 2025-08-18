import { BadRequestException, Body, Controller, Get, Param, Post, Put, Query } from '@nestjs/common';
import { runSync } from './sync/service';
import { getDataSource } from './db';

type Project = {
	id: string;
	name: string;
	epicsCsvUrl: string;
	userstoriesCsvUrl: string;
	tasksCsvUrl: string;
	createdAt: string;
};

@Controller()
export class ProjectsController {
	@Get('/projects')
	async list(@Query('search') search = '', @Query('page') page = '1', @Query('size') size = '20', @Query('sort') sort = 'name') {
		const p = Math.max(1, parseInt(page || '1', 10) || 1);
		const s = Math.max(1, Math.min(200, parseInt(size || '20', 10) || 20));
		const ds = await getDataSource();
		const params: any[] = [];
		let where = '';
		if (search) {
			params.push(`%${String(search).toLowerCase()}%`);
			where = `WHERE LOWER(name) LIKE $${params.length}`;
		}
		const order = sort === 'createdAt' ? 'created_at' : 'name';
		params.push(s);
		params.push((p - 1) * s);
		const items = await ds.query(`SELECT id, name FROM projects ${where} ORDER BY ${order} LIMIT $${params.length - 1} OFFSET $${params.length}`, params);
		const totalRows = await ds.query(`SELECT COUNT(1) AS cnt FROM projects ${where}`, where ? [params[0]] : []);
		const total = Number(totalRows?.[0]?.cnt || 0);
		return { items, page: p, size: s, total };
	}

	@Post('/projects')
	async create(@Body() body: any) {
		if (!body?.name || !body?.epicsCsvUrl || !body?.userstoriesCsvUrl || !body?.tasksCsvUrl) {
			throw new BadRequestException({ code: 'VALIDATION', message: 'Invalid ProjectCreateRequest' });
		}
		const ds = await getDataSource();
		const id: string = body.id || `p${Date.now()}`;
		const workingDays: boolean[] = Array.isArray(body?.workingDays) && body.workingDays.length === 7 ? body.workingDays : [true, true, true, true, true, false, false];
		const hoursPerWeek: number = typeof body?.hoursPerWeek === 'number' ? body.hoursPerWeek : 40;
		const estimationCoefficient: number = typeof body?.estimationCoefficient === 'number' ? body.estimationCoefficient : 1.5;
		await ds.query(
			`INSERT INTO projects(id, name, hours_per_week, working_days, estimation_coefficient, epics_csv_url, userstories_csv_url, tasks_csv_url)
			 VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
			 ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, hours_per_week=EXCLUDED.hours_per_week, working_days=EXCLUDED.working_days, estimation_coefficient=EXCLUDED.estimation_coefficient, epics_csv_url=EXCLUDED.epics_csv_url, userstories_csv_url=EXCLUDED.userstories_csv_url, tasks_csv_url=EXCLUDED.tasks_csv_url`,
			[id, body.name, hoursPerWeek, workingDays, estimationCoefficient, body.epicsCsvUrl, body.userstoriesCsvUrl, body.tasksCsvUrl]
		);
		const rows = await ds.query(`SELECT id, name, epics_csv_url AS "epicsCsvUrl", userstories_csv_url AS "userstoriesCsvUrl", tasks_csv_url AS "tasksCsvUrl", created_at AS "createdAt" FROM projects WHERE id=$1`, [id]);
		return rows?.[0] as Project;
	}

	@Get('/projects/:id')
	async get(@Param('id') id: string) {
		const ds = await getDataSource();
		const rows = await ds.query(`SELECT id, name, epics_csv_url AS "epicsCsvUrl", userstories_csv_url AS "userstoriesCsvUrl", tasks_csv_url AS "tasksCsvUrl", created_at AS "createdAt" FROM projects WHERE id=$1`, [id]);
		return rows?.[0] || { id, name: id } as Project;
	}

	@Put('/projects/:id')
	async update(@Param('id') id: string, @Body() body: any) {
		const ds = await getDataSource();
		await ds.query(`UPDATE projects SET name = COALESCE($2, name), updated_at = NOW() WHERE id = $1`, [id, body?.name || null]);
		const rows = await ds.query(`SELECT id, name, epics_csv_url AS "epicsCsvUrl", userstories_csv_url AS "userstoriesCsvUrl", tasks_csv_url AS "tasksCsvUrl", created_at AS "createdAt" FROM projects WHERE id=$1`, [id]);
		return rows?.[0] || { id, name: body?.name || id } as Project;
	}

	@Post('/projects/:id/sync')
	async sync(@Param('id') id: string, @Body() body: any) {
		const result = await runSync({
			projectId: id,
			epicsCsvUrl: body?.epicsCsvUrl,
			userstoriesCsvUrl: body?.userstoriesCsvUrl,
			tasksCsvUrl: body?.tasksCsvUrl
		});
		return result;
	}
}
