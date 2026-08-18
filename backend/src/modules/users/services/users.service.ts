import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Prisma } from '@prisma/client';

import * as bcrypt from 'bcrypt';

import { PrismaService } from '../../../prisma/prisma.service';

import { CreateUserDto } from '../dto/create-user.dto';

import { UpdateUserDto } from '../dto/update-user.dto';

const SAFE_USER_SELECT = {
  id: true,
  fullName: true,
  email: true,
  role: true,
  jobTitle: true,
  department: true,
  phone: true,
  employeeCode: true,
  avatar: true,
  isActive: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async findAll(includeInactive = false) {
    return this.prisma.user.findMany({
      where: includeInactive
        ? undefined
        : { isActive: true },

      select: SAFE_USER_SELECT,

      orderBy: {
        fullName: 'asc',
      },
    });
  }

  async findOne(id: string) {
    const user =
      await this.prisma.user.findUnique({
        where: { id },

        select: SAFE_USER_SELECT,
      });

    if (!user) {
      throw new NotFoundException(
        'User not found',
      );
    }

    return user;
  }

  async create(createUserDto: CreateUserDto) {
    const existing =
      await this.prisma.user.findUnique({
        where: {
          email: createUserDto.email,
        },
      });

    if (existing) {
      throw new ConflictException(
        'A user with this email already exists',
      );
    }

    const hashedPassword =
      await bcrypt.hash(
        createUserDto.password,
        10,
      );

    return this.prisma.user.create({
      data: {
        fullName: createUserDto.fullName,

        email: createUserDto.email,

        password: hashedPassword,

        role: createUserDto.role,

        jobTitle: createUserDto.jobTitle,

        department:
          createUserDto.department,

        phone: createUserDto.phone,

        employeeCode:
          createUserDto.employeeCode,
      },

      select: SAFE_USER_SELECT,
    });
  }

  async update(
    id: string,
    updateUserDto: UpdateUserDto,
  ) {
    const user =
      await this.prisma.user.findUnique({
        where: { id },
      });

    if (!user) {
      throw new NotFoundException(
        'User not found',
      );
    }

    const hashedPassword =
      updateUserDto.password
        ? await bcrypt.hash(
            updateUserDto.password,
            10,
          )
        : undefined;

    return this.prisma.user.update({
      where: { id },

      data: {
        fullName: updateUserDto.fullName,

        role: updateUserDto.role,

        jobTitle: updateUserDto.jobTitle,

        department:
          updateUserDto.department,

        phone: updateUserDto.phone,

        employeeCode:
          updateUserDto.employeeCode,

        isActive: updateUserDto.isActive,

        password: hashedPassword,
      },

      select: SAFE_USER_SELECT,
    });
  }
}
