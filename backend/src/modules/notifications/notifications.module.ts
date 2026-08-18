import { Module } from '@nestjs/common';

import { PrismaModule } from '../../prisma/prisma.module';

import { NotificationsController } from './controllers/notifications.controller';

import { NotificationsService } from './services/notifications.service';

import { NotificationsGateway } from './gateways/notifications.gateway';

@Module({
  imports: [PrismaModule],

  controllers: [NotificationsController],

  providers: [
    NotificationsService,
    NotificationsGateway,
  ],

  exports: [NotificationsGateway],
})
export class NotificationsModule {}