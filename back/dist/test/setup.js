"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const main_1 = require("../src/main");
const typeorm_1 = require("typeorm");
const _1700000000000_initial_1 = require("../db/migrations/1700000000000-initial");
let app = null;
beforeAll(async () => {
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
    if (app)
        return;
    try {
        app = await (0, main_1.bootstrap)(3000);
    }
    catch (e) {
        if (e && (e.code === 'EADDRINUSE' || String(e.message).includes('EADDRINUSE'))) {
            // server already running from another test file
            app = null;
        }
        else {
            throw e;
        }
    }
});
afterAll(async () => {
    if (!app)
        return;
    await app.close();
    app = null;
});
