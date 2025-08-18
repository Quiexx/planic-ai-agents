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
exports.getDataSource = getDataSource;
const typeorm_1 = require("typeorm");
let dataSource = null;
async function getDataSource() {
    if (dataSource && dataSource.isInitialized)
        return dataSource;
    const url = process.env.DATABASE_URL;
    if (!url)
        throw new Error('DATABASE_URL is not set');
    dataSource = new typeorm_1.DataSource({ type: 'postgres', url, entities: [], synchronize: false, logging: false });
    try {
        await dataSource.initialize();
    }
    catch (e) {
        // eslint-disable-next-line no-console
        console.error('getDataSource initialize error:', e);
        throw e;
    }
    // Optionally run initial migration to ensure schema exists in dev/tests
    if (String(process.env.AUTO_MIGRATE || '').toLowerCase() === 'true') {
        const runner = dataSource.createQueryRunner();
        await runner.connect();
        try {
            const mod = await Promise.resolve().then(() => __importStar(require('../db/migrations/1700000000000-initial')));
            const Initial = mod.Initial1700000000000;
            if (Initial) {
                await new Initial().up(runner);
            }
        }
        finally {
            await runner.release();
        }
    }
    return dataSource;
}
