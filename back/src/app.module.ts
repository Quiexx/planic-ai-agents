import { Module } from '@nestjs/common';
import { ProjectsController } from './projects.controller';

@Module({
	imports: [],
	controllers: [ProjectsController],
	providers: []
})
export class AppModule {}
