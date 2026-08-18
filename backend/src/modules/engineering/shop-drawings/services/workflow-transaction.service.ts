import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';

import {
  EngineeringActivityAction,
  Prisma,
  WorkflowAction,
  WorkflowStatus,
} from '@prisma/client';

import { PrismaService } from '../../../../prisma/prisma.service';

@Injectable()
export class WorkflowTransactionService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async submitRevisionTransaction(data: {
    drawingId: string;
    revisionId: string;
    actedById: string;
  }) {
    return this.prisma.$transaction(
      async (
        tx: Prisma.TransactionClient,
      ) => {
        const revision =
          await tx.shopDrawingRevision.findFirst({
            where: {
              id: data.revisionId,
              deletedAt: null,
            },

            include: {
              drawing: true,
            },
          });

        if (!revision) {
          throw new BadRequestException(
            'Revision not found',
          );
        }

        if (
          revision.status !==
          WorkflowStatus.DRAFT
        ) {
          throw new BadRequestException(
            'Only draft revisions can be submitted',
          );
        }

        await tx.shopDrawingRevision.update({
          where: {
            id: data.revisionId,
          },

          data: {
            status:
              WorkflowStatus.SUBMITTED,

            submittedAt: new Date(),
          },
        });

        await tx.shopDrawing.update({
          where: {
            id: data.drawingId,
          },

          data: {
            currentStatus:
              WorkflowStatus.SUBMITTED,
          },
        });

        await tx.workflowTransaction.create({
          data: {
            drawingId: data.drawingId,

            revisionId: data.revisionId,

            fromStatus:
              WorkflowStatus.DRAFT,

            toStatus:
              WorkflowStatus.SUBMITTED,

            action:
              WorkflowAction.SUBMIT,

            actedById:
              data.actedById,
          },
        });

        await tx.engineeringActivityLog.create({
          data: {
            projectId:
              revision.drawing.projectId,

            drawingId:
              data.drawingId,

            revisionId:
              data.revisionId,

            userId:
              data.actedById,

            action:
              EngineeringActivityAction.REVISION_SUBMITTED,

            description:
              'Revision submitted for review',
          },
        });

        return {
          success: true,
        };
      },
    );
  }
}