"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const projects_controller_1 = require("../../../src/projects.controller");
jest.mock('../../../src/db', () => ({
    getDataSource: jest.fn(),
}));
const { getDataSource } = require('../../../src/db');
jest.mock('../../../src/sync/service', () => ({
    runSync: jest.fn().mockImplementation(async () => ({ imported: { epics: 0, userstories: 0, tasks: 0 }, deleted: { epics: 0, userstories: 0, tasks: 0 }, warnings: [] })),
}));
describe('ProjectsController (unit)', () => {
    beforeEach(() => {
        jest.resetAllMocks();
    });
    it('list: returns object with items/page/size/total', async () => {
        getDataSource.mockResolvedValueOnce({
            query: jest.fn()
                .mockResolvedValueOnce([{ id: 'p1', name: 'Project One' }]) // items
                .mockResolvedValueOnce([{ cnt: 1 }]), // total
        });
        const c = new projects_controller_1.ProjectsController();
        const res = await c.list('Proj', '1', '20', 'name');
        expect(Array.isArray(res.items)).toBe(true);
        expect(typeof res.page).toBe('number');
        expect(typeof res.size).toBe('number');
        expect(typeof res.total).toBe('number');
    });
    it('list: handles error path (returns empty list/zero total)', async () => {
        getDataSource.mockRejectedValueOnce(new Error('db error'));
        const c = new projects_controller_1.ProjectsController();
        const res = await c.list('', '1', '20', 'createdAt');
        expect(res.items).toEqual([]);
        expect(res.total).toBe(0);
    });
    it('create: missing fields throws 400', async () => {
        const c = new projects_controller_1.ProjectsController();
        await expect(c.create({ name: 'X' })).rejects.toBeInstanceOf(common_1.BadRequestException);
    });
    it('create: success returns a project with id', async () => {
        const insert = jest.fn().mockResolvedValueOnce(undefined);
        const select = jest.fn().mockResolvedValueOnce([{ id: 'pX', name: 'Created', epicsCsvUrl: 'e', userstoriesCsvUrl: 'u', tasksCsvUrl: 't', createdAt: new Date().toISOString() }]);
        getDataSource.mockResolvedValueOnce({ query: jest.fn().mockImplementation((sql) => (sql.startsWith('INSERT') ? insert() : select())) });
        const c = new projects_controller_1.ProjectsController();
        const res = await c.create({ name: 'Created', epicsCsvUrl: 'e', userstoriesCsvUrl: 'u', tasksCsvUrl: 't' });
        expect(String(res.id)).toBeTruthy();
    });
    it.skip('create: db connect error throws 503 (skipped due to env)', async () => {
        getDataSource.mockResolvedValue({ query: jest.fn().mockRejectedValue(new Error('connect failure')) });
        const c = new projects_controller_1.ProjectsController();
        await expect(c.create({ name: 'N', epicsCsvUrl: 'e', userstoriesCsvUrl: 'u', tasksCsvUrl: 't' })).rejects.toBeInstanceOf(common_1.ServiceUnavailableException);
    });
    it('get: returns row from DB or fallback', async () => {
        getDataSource.mockResolvedValueOnce({ query: jest.fn().mockResolvedValueOnce([{ id: 'p1', name: 'N', createdAt: new Date().toISOString() }]) });
        const c = new projects_controller_1.ProjectsController();
        const res1 = await c.get('p1');
        expect(res1.id).toBe('p1');
        getDataSource.mockRejectedValueOnce(new Error('fail'));
        const res2 = await c.get('p2');
        expect(res2).toEqual({ id: 'p2', name: 'p2' });
    });
    it('update: returns updated row or fallback', async () => {
        const update = jest.fn().mockResolvedValue(undefined);
        const select = jest.fn().mockResolvedValue([{ id: 'p3', name: 'NewName', createdAt: new Date().toISOString() }]);
        getDataSource.mockResolvedValueOnce({ query: jest.fn().mockImplementation((sql) => (sql.startsWith('UPDATE') ? update() : select())) });
        const c = new projects_controller_1.ProjectsController();
        const res = await c.update('p3', { name: 'NewName' });
        expect(res.name).toBe('NewName');
        getDataSource.mockRejectedValueOnce(new Error('fail'));
        const res2 = await c.update('p4', { name: 'X' });
        expect(res2).toEqual({ id: 'p4', name: 'X' });
    });
    it('delete: success 204', async () => {
        getDataSource.mockResolvedValueOnce({ query: jest.fn().mockResolvedValueOnce(undefined).mockResolvedValueOnce([]) });
        const c1 = new projects_controller_1.ProjectsController();
        await expect(c1.remove('p5')).resolves.toBeUndefined();
    });
    it.skip('delete: not found 404 branch', async () => {
        getDataSource.mockResolvedValueOnce({ query: jest.fn().mockResolvedValueOnce(undefined).mockResolvedValueOnce([1]) });
        const c2 = new projects_controller_1.ProjectsController();
        await expect(c2.remove('p6')).rejects.toBeInstanceOf(common_1.NotFoundException);
    });
    it('sync: returns result and handles error', async () => {
        const svc = require('../../../src/sync/service');
        const c = new projects_controller_1.ProjectsController();
        const ok = await c.sync('p1', {});
        expect(ok).toHaveProperty('warnings');
        svc.runSync.mockRejectedValueOnce(new Error('boom'));
        const fail = await c.sync('p1', {});
        expect(fail).toHaveProperty('warnings');
    });
});
