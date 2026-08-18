import { Module } from '@nestjs/common';

import { PrismaModule } from '../../prisma/prisma.module';

import { TasksController } from './controllers/tasks.controller';

import { TasksService } from './services/tasks.service';

import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    PrismaModule,
    NotificationsModule,
  ],

  controllers: [TasksController],

  providers: [TasksService],
})
export class TasksModule {}