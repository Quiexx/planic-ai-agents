import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

export async function bootstrap(port = Number(process.env.PORT || 3100)) {
	const app = await NestFactory.create(AppModule, { logger: false });
	await app.listen(port, '127.0.0.1');
	return app;
}

if (require.main === module) {
	bootstrap();
}
