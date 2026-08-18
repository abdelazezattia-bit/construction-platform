import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma.service';
import {
  ApprovalDecision,
  WorkflowAction,
  WorkflowStatus,
} from '@prisma/client';

@Injectable()
export class WorkflowRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createWorkflowTransaction(data: {
    drawingId: string;
    revisionId: string;
    fromStatus?: WorkflowStatus;
    toStatus: WorkflowStatus;
    action: WorkflowAction;
    remarks?: string;
    actedById: string;
  }) {
    return this.prisma.workflowTransaction.create({
      data,
    });
  }

  async getWorkflowHistory(revisionId: string) {
    return this.prisma.workflowTransaction.findMany({
      where: {
        revisionId,
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async createApproval(data: {
    drawingId: string;
    revisionId: string;
    reviewerId: string;
    decision?: ApprovalDecision;
    remarks?: string;
  }) {
    return this.prisma.drawingApproval.create({
      data,
    });
  }

  async updateApproval(
    approvalId: string,
    decision: ApprovalDecision,
    remarks?: string,
  ) {
    return this.prisma.drawingApproval.update({
      where: {
        id: approvalId,
      },

      data: {
        decision,
        remarks,
        decidedAt: new Date(),
      },
    });
  }

  async getRevisionApprovals(revisionId: string) {
    return this.prisma.drawingApproval.findMany({
      where: {
        revisionId,
        deletedAt: null,
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async addComment(data: {
    drawingId: string;
    revisionId: string;
    userId: string;
    content: string;
    isInternal?: boolean;
  }) {
    return this.prisma.drawingComment.create({
      data,
    });
  }

  async getRevisionComments(revisionId: string) {
    return this.prisma.drawingComment.findMany({
      where: {
        revisionId,
        deletedAt: null,
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async createActivityLog(data: {
    projectId: string;
    drawingId?: string;
    revisionId?: string;
    userId: string;
    action: any;
    description: string;
    metadata?: any;
  }) {
    return this.prisma.engineeringActivityLog.create({
      data,
    });
  }

  async getDrawingActivityLogs(drawingId: string) {
    return this.prisma.engineeringActivityLog.findMany({
      where: {
        drawingId,
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}