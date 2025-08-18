"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bootstrap = bootstrap;
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
async function bootstrap(port = Number(process.env.PORT || 3100)) {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, { logger: false });
    await app.listen(port, '127.0.0.1');
    return app;
}
if (require.main === module) {
    bootstrap();
}
