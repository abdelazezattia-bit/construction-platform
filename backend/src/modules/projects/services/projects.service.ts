import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Prisma } from '@prisma/client';

import { PrismaService } from '../../../prisma/prisma.service';

import { CreateProjectDto } from '../dto/create-project.dto';

import { AddProjectMemberDto } from '../dto/add-project-member.dto';

import { UpdateProjectDto } from '../dto/update-project.dto';

import { UpdateMemberRoleDto } from '../dto/update-member-role.dto';

const SAFE_USER_SELECT = {
  id: true,
  fullName: true,
  email: true,
  role: true,
  jobTitle: true,
  department: true,
  avatar: true,
  isActive: true,
} satisfies Prisma.UserSelect;

@Injectable()
export class ProjectsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async create(
    createProjectDto: CreateProjectDto,
    creatorUserId?: string,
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

          contractValue:
            createProjectDto.contractValue,

          location:
            createProjectDto.location,

          ownerName:
            createProjectDto.ownerName,

          consultantName:
            createProjectDto.consultantName,

          mainContractorName:
            createProjectDto.mainContractorName,

          // The creator is dropped straight onto the team as its
          // project manager — otherwise the project starts with
          // zero members and even its own creator gets blocked out
          // of every project-scoped section until someone manually
          // adds them back.
          members: creatorUserId
            ? {
                create: {
                  userId: creatorUserId,
                  projectRole: 'PROJECT_MANAGER',
                },
              }
            : undefined,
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
              user: {
                select: SAFE_USER_SELECT,
              },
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

  async update(
    id: string,
    updateProjectDto: UpdateProjectDto,
  ) {
    const project =
      await this.prisma.project.findUnique({
        where: { id },
      });

    if (!project) {
      throw new NotFoundException(
        'Project not found',
      );
    }

    try {
      return await this.prisma.project.update({
        where: { id },

        data: {
          name: updateProjectDto.name,

          code: updateProjectDto.code,

          description:
            updateProjectDto.description,

          status: updateProjectDto.status,

          progress:
            updateProjectDto.progress,

          startDate:
            updateProjectDto.startDate
              ? new Date(
                  updateProjectDto.startDate,
                )
              : undefined,

          endDate:
            updateProjectDto.endDate
              ? new Date(
                  updateProjectDto.endDate,
                )
              : undefined,

          contractValue:
            updateProjectDto.contractValue,

          location:
            updateProjectDto.location,

          ownerName:
            updateProjectDto.ownerName,

          consultantName:
            updateProjectDto.consultantName,

          mainContractorName:
            updateProjectDto.mainContractorName,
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
        user: {
          select: SAFE_USER_SELECT,
        },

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
        user: {
          select: SAFE_USER_SELECT,
        },
      },

      orderBy: {
        assignedAt: 'desc',
      },
    });
  }

  async updateMemberRole(
    projectId: string,
    userId: string,
    updateMemberRoleDto: UpdateMemberRoleDto,
  ) {
    const membership =
      await this.prisma.projectMember.findUnique(
        {
          where: {
            userId_projectId: {
              userId,
              projectId,
            },
          },
        },
      );

    if (!membership) {
      throw new NotFoundException(
        'This user is not a member of the project',
      );
    }

    return this.prisma.projectMember.update({
      where: {
        userId_projectId: {
          userId,
          projectId,
        },
      },

      data: {
        projectRole:
          updateMemberRoleDto.projectRole,
      },

      include: {
        user: {
          select: SAFE_USER_SELECT,
        },
      },
    });
  }

  async removeMember(
    projectId: string,
    userId: string,
  ) {
    const membership =
      await this.prisma.projectMember.findUnique(
        {
          where: {
            userId_projectId: {
              userId,
              projectId,
            },
          },
        },
      );

    if (!membership) {
      throw new NotFoundException(
        'This user is not a member of the project',
      );
    }

    await this.prisma.projectMember.delete({
      where: {
        userId_projectId: {
          userId,
          projectId,
        },
      },
    });

    return {
      message: 'Member removed from project',
    };
  }
}