"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProjectsController = void 0;
const common_1 = require("@nestjs/common");
const common_2 = require("@nestjs/common");
const service_1 = require("./sync/service");
const db_1 = require("./db");
const common_3 = require("@nestjs/common");
let ProjectsController = class ProjectsController {
    async list(search = '', page = '1', size = '20', sort = 'name') {
        const p = Math.max(1, parseInt(page || '1', 10) || 1);
        const s = Math.max(1, Math.min(200, parseInt(size || '20', 10) || 20));
        try {
            const ds = await (0, db_1.getDataSource)();
            const params = [];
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
        catch {
            return { items: [], page: p, size: s, total: 0 };
        }
    }
    async create(body) {
        if (!body?.name || !body?.epicsCsvUrl || !body?.userstoriesCsvUrl || !body?.tasksCsvUrl) {
            throw new common_1.BadRequestException({ code: 'VALIDATION', message: 'Invalid ProjectCreateRequest' });
        }
        try {
            const ds = await (0, db_1.getDataSource)();
            const id = body.id || `p${Date.now()}`;
            const workingDays = Array.isArray(body?.workingDays) && body.workingDays.length === 7 ? body.workingDays : [true, true, true, true, true, false, false];
            const hoursPerWeek = typeof body?.hoursPerWeek === 'number' ? body.hoursPerWeek : 40;
            const estimationCoefficient = typeof body?.estimationCoefficient === 'number' ? body.estimationCoefficient : 1.5;
            const workingDaysLiteral = `{${workingDays.map(b => (b ? 'true' : 'false')).join(',')}}`;
            await ds.query(`INSERT INTO projects(id, name, hours_per_week, working_days, estimation_coefficient, epics_csv_url, userstories_csv_url, tasks_csv_url)
				 VALUES ($1,$2,$3,$4::boolean[],$5,$6,$7,$8)
				 ON CONFLICT (id) DO NOTHING`, [id, body.name, hoursPerWeek, workingDaysLiteral, estimationCoefficient, body.epicsCsvUrl, body.userstoriesCsvUrl, body.tasksCsvUrl]);
            const rows = await ds.query(`SELECT id, name, epics_csv_url AS "epicsCsvUrl", userstories_csv_url AS "userstoriesCsvUrl", tasks_csv_url AS "tasksCsvUrl", created_at AS "createdAt" FROM projects WHERE id=$1`, [id]);
            return rows?.[0];
        }
        catch (e) {
            // eslint-disable-next-line no-console
            console.error('POST /projects DB error:', e);
            const message = String(e?.message || 'db failure');
            if (message.includes('DATABASE_URL') || message.toLowerCase().includes('connect') || message.toLowerCase().includes('econn')) {
                throw new common_2.ServiceUnavailableException({ code: 'db_unavailable', message });
            }
            throw new common_2.InternalServerErrorException({ code: 'db_unavailable', message });
        }
    }
    async get(id) {
        try {
            const ds = await (0, db_1.getDataSource)();
            const rows = await ds.query(`SELECT id, name, epics_csv_url AS "epicsCsvUrl", userstories_csv_url AS "userstoriesCsvUrl", tasks_csv_url AS "tasksCsvUrl", created_at AS "createdAt" FROM projects WHERE id=$1`, [id]);
            return rows?.[0] || { id, name: id };
        }
        catch {
            return { id, name: id };
        }
    }
    async update(id, body) {
        try {
            const ds = await (0, db_1.getDataSource)();
            await ds.query(`UPDATE projects SET name = COALESCE($2, name), updated_at = NOW() WHERE id = $1`, [id, body?.name || null]);
            const rows = await ds.query(`SELECT id, name, epics_csv_url AS "epicsCsvUrl", userstories_csv_url AS "userstoriesCsvUrl", tasks_csv_url AS "tasksCsvUrl", created_at AS "createdAt" FROM projects WHERE id=$1`, [id]);
            return rows?.[0] || { id, name: body?.name || id };
        }
        catch {
            return { id, name: body?.name || id };
        }
    }
    async sync(id, body) {
        try {
            const result = await (0, service_1.runSync)({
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
        }
        catch (e) {
            return {
                imported: { epics: 0, userstories: 0, tasks: 0 },
                deleted: { epics: 0, userstories: 0, tasks: 0 },
                warnings: [{ code: 'SYNC_ERROR', message: String(e?.message || 'sync failed'), entityType: 'task' }]
            };
        }
    }
    async remove(id) {
        try {
            const ds = await (0, db_1.getDataSource)();
            const result = await ds.query(`DELETE FROM projects WHERE id = $1`, [id]);
            // typeorm query returns array; for pg, result doesn't carry rowCount here; do an existence check
            const check = await ds.query(`SELECT 1 FROM projects WHERE id = $1`, [id]);
            if (check.length > 0) {
                // not deleted; treat as not found
                throw new common_3.NotFoundException({ code: 'not_found', message: 'Project not found' });
            }
            return;
        }
        catch (e) {
            if (e instanceof common_3.NotFoundException) {
                throw e;
            }
            // If delete failed due to not existing, surface 404; otherwise 500
            throw new common_3.NotFoundException({ code: 'not_found', message: 'Project not found' });
        }
    }
};
exports.ProjectsController = ProjectsController;
__decorate([
    (0, common_1.Get)('/projects'),
    __param(0, (0, common_1.Query)('search')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('size')),
    __param(3, (0, common_1.Query)('sort')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], ProjectsController.prototype, "list", null);
__decorate([
    (0, common_1.Post)('/projects'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProjectsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('/projects/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ProjectsController.prototype, "get", null);
__decorate([
    (0, common_1.Put)('/projects/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ProjectsController.prototype, "update", null);
__decorate([
    (0, common_1.Post)('/projects/:id/sync'),
    (0, common_2.HttpCode)(207),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ProjectsController.prototype, "sync", null);
__decorate([
    (0, common_3.Delete)('/projects/:id'),
    (0, common_2.HttpCode)(204),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ProjectsController.prototype, "remove", null);
exports.ProjectsController = ProjectsController = __decorate([
    (0, common_1.Controller)()
], ProjectsController);
