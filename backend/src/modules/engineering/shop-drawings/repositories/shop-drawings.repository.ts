import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma.service';

@Injectable()
export class ShopDrawingsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAllByProject(projectId: string) {
    return this.prisma.shopDrawing.findMany({
      where: {
        projectId,
        deletedAt: null,
      },

      include: {
        currentRevision: {
          include: {
            files: true,
          },
        },

        revisions: {
          where: {
            deletedAt: null,
          },

          orderBy: {
            revisionSequence: 'desc',
          },
        },
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findById(id: string) {
    return this.prisma.shopDrawing.findFirst({
      where: {
        id,
        deletedAt: null,
      },

      include: {
        currentRevision: {
          include: {
            files: true,
            approvals: true,
            comments: true,
          },
        },

        revisions: {
          where: {
            deletedAt: null,
          },

          include: {
            files: true,
          },

          orderBy: {
            revisionSequence: 'desc',
          },
        },

        workflowTransactions: {
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });
  }

  async create(data: {
    projectId: string;
    drawingNumber: string;
    title: string;
    discipline: any;
    description?: string;
    createdById: string;
  }) {
    return this.prisma.shopDrawing.create({
      data,
    });
  }

  async updateCurrentRevision(
    drawingId: string,
    revisionId: string,
  ) {
    return this.prisma.shopDrawing.update({
      where: {
        id: drawingId,
      },

      data: {
        currentRevisionId: revisionId,
      },
    });
  }

  async updateWorkflowStatus(
    drawingId: string,
    status: any,
  ) {
    return this.prisma.shopDrawing.update({
      where: {
        id: drawingId,
      },

      data: {
        currentStatus: status,
      },
    });
  }

  async softDelete(id: string) {
    return this.prisma.shopDrawing.update({
      where: {
        id,
      },

      data: {
        deletedAt: new Date(),
      },
    });
  }
}