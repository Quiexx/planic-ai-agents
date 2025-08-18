"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.bootstrap = bootstrap;
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
function loadDotEnv() {
    const candidates = [
        // monorepo root (when running from repo root)
        path_1.default.resolve(process.cwd(), '.env'),
        // monorepo root (when running from back/ cwd)
        path_1.default.resolve(process.cwd(), '../.env'),
        // back workspace root (when cwd is repo root)
        path_1.default.resolve(process.cwd(), 'back/.env'),
        // dist-relative
        path_1.default.resolve(__dirname, '../../.env'),
        path_1.default.resolve(__dirname, '../../../.env'),
        // src-relative (ts-node)
        path_1.default.resolve(__dirname, '../.env'),
        path_1.default.resolve(__dirname, '../../.env')
    ];
    for (const file of candidates) {
        try {
            if (!fs_1.default.existsSync(file))
                continue;
            const content = fs_1.default.readFileSync(file, 'utf8');
            for (const line of content.split(/\r?\n/)) {
                const trimmed = line.trim();
                if (!trimmed || trimmed.startsWith('#'))
                    continue;
                const eq = trimmed.indexOf('=');
                if (eq <= 0)
                    continue;
                const key = trimmed.slice(0, eq).trim();
                let val = trimmed.slice(eq + 1).trim();
                if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith('\'') && val.endsWith('\''))) {
                    val = val.slice(1, -1);
                }
                if (!(key in process.env))
                    process.env[key] = val;
            }
            // eslint-disable-next-line no-console
            console.log(`[env] loaded ${file}`);
            break; // stop at first found
        }
        catch { }
    }
}
async function bootstrap(portArg) {
    loadDotEnv();
    const port = Number(portArg ?? process.env.PORT ?? 3000);
    const app = await core_1.NestFactory.create(app_module_1.AppModule, { logger: false });
    app.enableCors({ origin: true, credentials: true });
    await app.listen(port, '127.0.0.1');
    return app;
}
if (require.main === module) {
    bootstrap();
}
