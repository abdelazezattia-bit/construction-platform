import {
  Controller,
  Get,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

import { CurrentUser } from '../../auth/decorators/current-user.decorator';

import { JwtPayload } from '../../auth/types/jwt-payload.type';

import { NotificationsService } from '../services/notifications.service';

@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
  ) {}

  @Get('my')
  getMyNotifications(
    @CurrentUser() user: JwtPayload,
  ) {
    return this.notificationsService.getMyNotifications(
      user.sub,
    );
  }

  @Patch(':id/read')
  markAsRead(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,
  ) {
    return this.notificationsService.markAsRead(
      id,
      user.sub,
    );
  }

  @Patch('read-all')
  markAllAsRead(
    @CurrentUser() user: JwtPayload,
  ) {
    return this.notificationsService.markAllAsRead(
      user.sub,
    );
  }
}