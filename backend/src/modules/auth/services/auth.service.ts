import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';

import * as bcrypt from 'bcrypt';

import { PrismaService } from '../../../prisma/prisma.service';

import { UserRole } from '@prisma/client';

import { LoginDto } from '../dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,

    private readonly jwtService: JwtService,
  ) {}

  async createAdminUser(): Promise<void> {
    const existingAdmin = await this.prisma.user.findUnique({
      where: {
        email: 'admin@construction.com',
      },
    });

    if (existingAdmin) {
      return;
    }

    const hashedPassword = await bcrypt.hash('Admin123!', 10);

    await this.prisma.user.create({
      data: {
        fullName: 'System Administrator',

        email: 'admin@construction.com',

        password: hashedPassword,

        role: UserRole.ADMIN,
      },
    });
  }

  async login(loginDto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: {
        email: loginDto.email,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is disabled');
    }

    const payload = {
      sub: user.id,

      email: user.email,

      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,

      user: {
        id: user.id,

        fullName: user.fullName,

        email: user.email,

        role: user.role,
      },
    };
  }
}