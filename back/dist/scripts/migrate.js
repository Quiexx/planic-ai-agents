"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const ormconfig_js_1 = __importDefault(require("../ormconfig.js"));
async function main() {
    if (!process.env.DATABASE_URL) {
        console.error('migrate: DATABASE_URL is not set');
        process.exit(1);
    }
    await ormconfig_js_1.default.initialize();
    try {
        const res = await ormconfig_js_1.default.runMigrations({ transaction: 'each' });
        console.log(`migrate: applied ${res.length} migration(s)`);
    }
    finally {
        await ormconfig_js_1.default.destroy();
    }
}
main().catch((e) => { console.error(e); process.exit(1); });
