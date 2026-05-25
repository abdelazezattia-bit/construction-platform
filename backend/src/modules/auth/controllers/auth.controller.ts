import { Body, Controller, Post } from '@nestjs/common';

import { LoginDto } from '../dto/login.dto';

import { AuthService } from '../services/auth.service';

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
}