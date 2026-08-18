import { Module } from '@nestjs/common';

import { PrismaModule } from '../../prisma/prisma.module';

import { ProjectControlsController } from './controllers/project-controls.controller';

import { ProjectControlsService } from './services/project-controls.service';

@Module({
  imports: [PrismaModule],

  controllers: [ProjectControlsController],

  providers: [ProjectControlsService],
})
export class ProjectControlsModule {}
