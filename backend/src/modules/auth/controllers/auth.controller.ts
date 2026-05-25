import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
} from '@nestjs/common';

import { LoginDto } from '../dto/login.dto';

import { AuthService } from '../services/auth.service';

import { JwtAuthGuard } from '../guards/jwt-auth.guard';

import { CurrentUser } from '../decorators/current-user.decorator';

import { JwtPayload } from '../types/jwt-payload.type';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('seed-admin')
  async seedAdmin() {
    await this.authService.createAdminUser();

    return {
      message: 'Admin user created successfully',
    };
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  getCurrentUser(@CurrentUser() user: JwtPayload) {
    return user;
  }
}