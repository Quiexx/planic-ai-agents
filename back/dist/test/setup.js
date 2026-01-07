"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const typeorm_1 = require("typeorm");
const _1700000000000_initial_1 = require("../db/migrations/1700000000000-initial");
const db_1 = require("../src/db");
let app = null;
let txRunner = null;
let originalDsQuery = null;
function isUnitTestFile() {
    try {
        const s = expect.getState?.();
        const p = s?.testPath || '';
        return p.includes('/unit/');
    }
    catch {
        return false;
    }
}
async function ensureSetup() {
    if (app)
        return;
    process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgres://user:pass@localhost:54329/planic_dev';
    process.env.E2E_BASE_URL = process.env.E2E_BASE_URL || 'http://127.0.0.1:3000';
    // auto-migrate for e2e stability
    const ds = new typeorm_1.DataSource({ type: 'postgres', url: process.env.DATABASE_URL, entities: [], synchronize: false, logging: false });
    await ds.initialize();
    try {
        const runner = ds.createQueryRunner();
        await runner.connect();
        await new _1700000000000_initial_1.Initial1700000000000().up(runner);
        await runner.release();
    }
    finally {
        await ds.destroy();
    }
    try {
        const mod = await Promise.resolve().then(() => __importStar(require('../src/main')));
        const bootstrap = mod.bootstrap;
        app = await bootstrap(3000);
    }
    catch (e) {
        if (e && (e.code === 'EADDRINUSE' || String(e.message).includes('EADDRINUSE'))) {
            app = null;
        }
        else {
            throw e;
        }
    }
}
beforeEach(async () => {
    if (isUnitTestFile())
        return;
    await ensureSetup();
    // Start a transaction and route all DataSource.query calls through the same QueryRunner
    const ds = await (0, db_1.getDataSource)();
    txRunner = ds.createQueryRunner();
    await txRunner.connect();
    await txRunner.startTransaction();
    originalDsQuery = ds.query.bind(ds);
    ds.query = (sql, params) => txRunner.query(sql, params);
});
afterEach(async () => {
    if (isUnitTestFile())
        return;
    // Rollback transaction and restore DataSource.query
    try {
        if (txRunner) {
            await txRunner.rollbackTransaction();
            await txRunner.release();
        }
    }
    finally {
        const ds = await (0, db_1.getDataSource)();
        if (originalDsQuery) {
            ds.query = originalDsQuery;
        }
        txRunner = null;
        originalDsQuery = null;
    }
});
afterAll(async () => {
    if (isUnitTestFile())
        return;
    if (!app)
        return;
    await app.close();
    app = null;
});
