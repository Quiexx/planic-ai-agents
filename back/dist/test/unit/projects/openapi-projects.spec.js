"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
describe('PACK_1_IMPORT — OpenAPI contract for Projects CRUD and Sync', () => {
    const openapiPath = path_1.default.resolve(__dirname, '../../../../docs/04_API_Contract.yaml');
    const text = fs_1.default.readFileSync(openapiPath, 'utf8');
    it('GET /projects has pagination/search/sort params and items/page/size/total in response', () => {
        const sectionStart = text.indexOf('/projects:');
        expect(sectionStart).toBeGreaterThan(-1);
        const nextPathIdx = text.indexOf('\n  /projects/{projectId}', sectionStart + 1);
        const section = nextPathIdx > -1 ? text.slice(sectionStart, nextPathIdx) : text.slice(sectionStart);
        expect(section).toMatch(/name: search/);
        expect(section).toMatch(/name: page/);
        expect(section).toMatch(/name: size/);
        expect(section).toMatch(/name: sort/);
        expect(section).toMatch(/items:/);
        expect(section).toMatch(/page:/);
        expect(section).toMatch(/size:/);
        expect(section).toMatch(/total:/);
    });
    it('POST /projects requires ProjectCreateRequest with csv URLs and name', () => {
        expect(text).toMatch(/ProjectCreateRequest/);
        expect(text).toMatch(/required: \[name, epicsCsvUrl, userstoriesCsvUrl, tasksCsvUrl\]/);
    });
    it('POST /projects/{id}/sync supports 207 Partial success with SyncResult schema', () => {
        const sectionStart = text.indexOf('/projects/{projectId}/sync:');
        expect(sectionStart).toBeGreaterThan(-1);
        const section = text.slice(sectionStart);
        expect(section).toMatch(/'207':/);
        expect(section).toMatch(/SyncResult/);
    });
});
