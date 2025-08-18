"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
// PACK_1_IMPORT — Projects CRUD E2E per OpenAPI
describe('PACK_1_IMPORT — Projects CRUD (E2E)', () => {
    const base = process.env.E2E_BASE_URL || 'http://localhost:3000';
    it('POST /projects with invalid body returns 400 Error', async () => {
        const res = await (0, supertest_1.default)(base).post('/projects').send({});
        expect(res.status).toBe(400);
        expect(res.body).toHaveProperty('code');
    });
    it('GET /projects supports pagination/search/sort', async () => {
        const res = await (0, supertest_1.default)(base).get('/projects?search=Demo&page=2&size=10&sort=name');
        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('items');
        expect(res.body).toHaveProperty('page', 2);
        expect(res.body).toHaveProperty('size', 10);
    });
    it('GET /projects/{id} returns 200 with Project', async () => {
        const res = await (0, supertest_1.default)(base).get('/projects/p1');
        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('id', 'p1');
    });
    it('PUT /projects/{id} updates and returns Project', async () => {
        const res = await (0, supertest_1.default)(base).put('/projects/p1').send({ id: 'p1', name: 'Updated' });
        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('name', 'Updated');
    });
});
