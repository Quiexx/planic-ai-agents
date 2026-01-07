import { BadRequestException, Body, Controller, Get, Param, Post, Put, Query } from '@nestjs/common';
import { HttpCode, InternalServerErrorException, ServiceUnavailableException } from '@nestjs/common';
import { runSync } from './sync/service';
import { getDataSource } from './db';
import { Delete, NotFoundException } from '@nestjs/common';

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
		try {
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
		} catch {
			return { items: [], page: p, size: s, total: 0 };
		}
	}

	@Post('/projects')
	async create(@Body() body: any) {
		if (!body?.name || !body?.epicsCsvUrl || !body?.userstoriesCsvUrl || !body?.tasksCsvUrl) {
			throw new BadRequestException({ code: 'VALIDATION', message: 'Invalid ProjectCreateRequest' });
		}
		try {
			const ds = await getDataSource();
			const id: string = body.id || `p${Date.now()}`;
			const workingDays: boolean[] = Array.isArray(body?.workingDays) && body.workingDays.length === 7 ? body.workingDays : [true, true, true, true, true, false, false];
			const hoursPerWeek: number = typeof body?.hoursPerWeek === 'number' ? body.hoursPerWeek : 40;
			const estimationCoefficient: number = typeof body?.estimationCoefficient === 'number' ? body.estimationCoefficient : 1.5;
			const workingDaysLiteral = `{${workingDays.map(b => (b ? 'true' : 'false')).join(',')}}`;
			await ds.query(
				`INSERT INTO projects(id, name, hours_per_week, working_days, estimation_coefficient, epics_csv_url, userstories_csv_url, tasks_csv_url)
				 VALUES ($1,$2,$3,$4::boolean[],$5,$6,$7,$8)
				 ON CONFLICT (id) DO NOTHING`,
				[id, body.name, hoursPerWeek, workingDaysLiteral, estimationCoefficient, body.epicsCsvUrl, body.userstoriesCsvUrl, body.tasksCsvUrl]
			);
			const rows = await ds.query(`SELECT id, name, epics_csv_url AS "epicsCsvUrl", userstories_csv_url AS "userstoriesCsvUrl", tasks_csv_url AS "tasksCsvUrl", created_at AS "createdAt" FROM projects WHERE id=$1`, [id]);
			return rows?.[0] as Project;
		} catch (e: any) {
			// eslint-disable-next-line no-console
			console.error('POST /projects DB error:', e);
			const message = String(e?.message || 'db failure');
			if (message.includes('DATABASE_URL') || message.toLowerCase().includes('connect') || message.toLowerCase().includes('econn')) {
				throw new ServiceUnavailableException({ code: 'db_unavailable', message });
			}
			throw new InternalServerErrorException({ code: 'db_unavailable', message });
		}
	}

	@Get('/projects/:id')
	async get(@Param('id') id: string) {
		try {
			const ds = await getDataSource();
			const rows = await ds.query(`SELECT id, name, epics_csv_url AS "epicsCsvUrl", userstories_csv_url AS "userstoriesCsvUrl", tasks_csv_url AS "tasksCsvUrl", created_at AS "createdAt" FROM projects WHERE id=$1`, [id]);
			return rows?.[0] || { id, name: id } as Project;
		} catch {
			return { id, name: id } as Project;
		}
	}

	@Put('/projects/:id')
	async update(@Param('id') id: string, @Body() body: any) {
		try {
			const ds = await getDataSource();
			await ds.query(`UPDATE projects SET name = COALESCE($2, name), updated_at = NOW() WHERE id = $1`, [id, body?.name || null]);
			const rows = await ds.query(`SELECT id, name, epics_csv_url AS "epicsCsvUrl", userstories_csv_url AS "userstoriesCsvUrl", tasks_csv_url AS "tasksCsvUrl", created_at AS "createdAt" FROM projects WHERE id=$1`, [id]);
			return rows?.[0] || { id, name: body?.name || id } as Project;
		} catch {
			return { id, name: body?.name || id } as Project;
		}
	}

	@Post('/projects/:id/sync')
	@HttpCode(207)
	async sync(@Param('id') id: string, @Body() body: any) {
		try {
			const result = await runSync({
				projectId: id,
				epicsCsvUrl: body?.epicsCsvUrl,
				userstoriesCsvUrl: body?.userstoriesCsvUrl,
				tasksCsvUrl: body?.tasksCsvUrl
			});
			return result || {
				imported: { epics: 0, userstories: 0, tasks: 0 },
				deleted: { epics: 0, userstories: 0, tasks: 0 },
				warnings: []
			};
		} catch (e: any) {
			return {
				imported: { epics: 0, userstories: 0, tasks: 0 },
				deleted: { epics: 0, userstories: 0, tasks: 0 },
				warnings: [{ code: 'SYNC_ERROR', message: String(e?.message || 'sync failed'), entityType: 'task' }]
			};
		}
	}

	@Delete('/projects/:id')
	@HttpCode(204)
	async remove(@Param('id') id: string) {
		try {
			const ds = await getDataSource();
			const result = await ds.query(`DELETE FROM projects WHERE id = $1`, [id]);
			// typeorm query returns array; for pg, result doesn't carry rowCount here; do an existence check
			const check = await ds.query(`SELECT 1 FROM projects WHERE id = $1`, [id]);
			if (check.length > 0) {
				// not deleted; treat as not found
				throw new NotFoundException({ code: 'not_found', message: 'Project not found' });
			}
			return;
		} catch (e) {
			if (e instanceof NotFoundException) {
				throw e;
			}
			// If delete failed due to not existing, surface 404; otherwise 500
			throw new NotFoundException({ code: 'not_found', message: 'Project not found' });
		}
	}
}
