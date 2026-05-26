import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Prisma } from '@prisma/client';

import { PrismaService } from '../../../prisma/prisma.service';

import { CreateProjectDto } from '../dto/create-project.dto';

import { AddProjectMemberDto } from '../dto/add-project-member.dto';

@Injectable()
export class ProjectsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async create(
    createProjectDto: CreateProjectDto,
  ) {
    try {
      return await this.prisma.project.create({
        data: {
          name: createProjectDto.name,

          code: createProjectDto.code,

          description:
            createProjectDto.description,

          startDate: new Date(
            createProjectDto.startDate,
          ),

          endDate: createProjectDto.endDate
            ? new Date(
                createProjectDto.endDate,
              )
            : null,
        },
      });
    } catch (error) {
      if (
        error instanceof
          Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Project code already exists',
        );
      }

      throw error;
    }
  }

  async findAll() {
    return this.prisma.project.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const project =
      await this.prisma.project.findUnique({
        where: {
          id,
        },

        include: {
          members: {
            include: {
              user: true,
            },
          },

          contractDocuments: true,
        },
      });

    if (!project) {
      throw new NotFoundException(
        'Project not found',
      );
    }

    return project;
  }

  async addMember(
    projectId: string,

    addProjectMemberDto: AddProjectMemberDto,
  ) {
    const project =
      await this.prisma.project.findUnique({
        where: {
          id: projectId,
        },
      });

    if (!project) {
      throw new NotFoundException(
        'Project not found',
      );
    }

    const user =
      await this.prisma.user.findUnique({
        where: {
          id: addProjectMemberDto.userId,
        },
      });

    if (!user) {
      throw new NotFoundException(
        'User not found',
      );
    }

    const existingMembership =
      await this.prisma.projectMember.findUnique({
        where: {
          userId_projectId: {
            userId:
              addProjectMemberDto.userId,

            projectId,
          },
        },
      });

    if (existingMembership) {
      throw new ConflictException(
        'User is already a member of this project',
      );
    }

    return this.prisma.projectMember.create({
      data: {
        userId:
          addProjectMemberDto.userId,

        projectId,

        projectRole:
          addProjectMemberDto.projectRole,
      },

      include: {
        user: true,

        project: true,
      },
    });
  }

  async getProjectMembers(
    projectId: string,
  ) {
    const project =
      await this.prisma.project.findUnique({
        where: {
          id: projectId,
        },
      });

    if (!project) {
      throw new NotFoundException(
        'Project not found',
      );
    }

    return this.prisma.projectMember.findMany({
      where: {
        projectId,
      },

      include: {
        user: true,
      },

      orderBy: {
        assignedAt: 'desc',
      },
    });
  }
}