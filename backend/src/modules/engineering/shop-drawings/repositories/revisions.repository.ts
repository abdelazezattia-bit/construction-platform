import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma.service';

@Injectable()
export class RevisionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string) {
    return this.prisma.shopDrawingRevision.findFirst({
      where: {
        id,
        deletedAt: null,
      },

      include: {
        files: true,

        approvals: true,

        comments: {
          orderBy: {
            createdAt: 'desc',
          },
        },

        workflowTransactions: {
          orderBy: {
            createdAt: 'desc',
          },
        },

        drawing: true,
      },
    });
  }

  async findCurrentRevision(drawingId: string) {
    return this.prisma.shopDrawingRevision.findFirst({
      where: {
        drawingId,
        isCurrent: true,
        deletedAt: null,
      },

      include: {
        files: true,
      },
    });
  }

  async getNextRevisionSequence(drawingId: string) {
    const latestRevision =
      await this.prisma.shopDrawingRevision.findFirst({
        where: {
          drawingId,
        },

        orderBy: {
          revisionSequence: 'desc',
        },
      });

    if (!latestRevision) {
      return 1;
    }

    return latestRevision.revisionSequence + 1;
  }

  async create(data: {
    drawingId: string;
    submissionPackageId?: string;
    revisionLabel: string;
    revisionSequence: number;
    submittedById: string;
    status?: any;
  }) {
    return this.prisma.shopDrawingRevision.create({
      data,
    });
  }

  async markAllAsNotCurrent(drawingId: string) {
    return this.prisma.shopDrawingRevision.updateMany({
      where: {
        drawingId,
        isCurrent: true,
      },

      data: {
        isCurrent: false,
      },
    });
  }

  async markAsCurrent(revisionId: string) {
    return this.prisma.shopDrawingRevision.update({
      where: {
        id: revisionId,
      },

      data: {
        isCurrent: true,
      },
    });
  }

  async updateStatus(
    revisionId: string,
    status: any,
  ) {
    return this.prisma.shopDrawingRevision.update({
      where: {
        id: revisionId,
      },

      data: {
        status,
      },
    });
  }

  async submitRevision(revisionId: string) {
    return this.prisma.shopDrawingRevision.update({
      where: {
        id: revisionId,
      },

      data: {
        submittedAt: new Date(),
      },
    });
  }

  async approveRevision(revisionId: string) {
    return this.prisma.shopDrawingRevision.update({
      where: {
        id: revisionId,
      },

      data: {
        approvedAt: new Date(),
      },
    });
  }

  async softDelete(revisionId: string) {
    return this.prisma.shopDrawingRevision.update({
      where: {
        id: revisionId,
      },

      data: {
        deletedAt: new Date(),
      },
    });
  }
}
