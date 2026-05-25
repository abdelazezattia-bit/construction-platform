import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../../../prisma/prisma.service';

import { CreateProjectDto } from '../dto/create-project.dto';

import { AddProjectMemberDto } from '../dto/add-project-member.dto';

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createProjectDto: CreateProjectDto) {
    return this.prisma.project.create({
      data: {
        name: createProjectDto.name,

        code: createProjectDto.code,

        description: createProjectDto.description,

        startDate: createProjectDto.startDate
          ? new Date(createProjectDto.startDate)
          : undefined,

        endDate: createProjectDto.endDate
          ? new Date(createProjectDto.endDate)
          : undefined,
      },
    });
  }

  async findAll() {
    return this.prisma.project.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(projectId: string) {
    const project = await this.prisma.project.findUnique({
      where: {
        id: projectId,
      },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return project;
  }

  async addMember(
    projectId: string,
    addProjectMemberDto: AddProjectMemberDto,
  ) {
    const project = await this.prisma.project.findUnique({
      where: {
        id: projectId,
      },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const user = await this.prisma.user.findUnique({
      where: {
        id: addProjectMemberDto.userId,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.projectMember.create({
      data: {
        projectId,

        userId: addProjectMemberDto.userId,

        projectRole: addProjectMemberDto.role,
      },

      include: {
        user: true,

        project: true,
      },
    });
  }

  async getProjectMembers(projectId: string) {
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