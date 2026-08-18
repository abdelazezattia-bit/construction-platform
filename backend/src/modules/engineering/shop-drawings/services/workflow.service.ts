import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';

import {
  ApprovalDecision,
  EngineeringActivityAction,
  WorkflowAction,
  WorkflowStatus,
} from '@prisma/client';

import { WorkflowRepository } from '../repositories/workflow.repository';

import { RevisionsRepository } from '../repositories/revisions.repository';

import { ShopDrawingsRepository } from '../repositories/shop-drawings.repository';

@Injectable()
export class WorkflowService {
  constructor(
    private readonly workflowRepository: WorkflowRepository,

    private readonly revisionsRepository: RevisionsRepository,

    private readonly shopDrawingsRepository: ShopDrawingsRepository,
  ) {}

  async submitRevision(data: {
    drawingId: string;
    revisionId: string;
    actedById: string;
  }) {
    const revision =
      await this.revisionsRepository.findById(
        data.revisionId,
      );

    if (!revision) {
      throw new BadRequestException(
        'Revision not found',
      );
    }

    if (
      revision.status !== WorkflowStatus.DRAFT
    ) {
      throw new BadRequestException(
        'Only draft revisions can be submitted',
      );
    }

    await this.revisionsRepository.updateStatus(
      data.revisionId,
      WorkflowStatus.SUBMITTED,
    );

    await this.revisionsRepository.submitRevision(
      data.revisionId,
    );

    await this.shopDrawingsRepository.updateWorkflowStatus(
      data.drawingId,
      WorkflowStatus.SUBMITTED,
    );

    await this.workflowRepository.createWorkflowTransaction({
      drawingId: data.drawingId,

      revisionId: data.revisionId,

      fromStatus: WorkflowStatus.DRAFT,

      toStatus: WorkflowStatus.SUBMITTED,

      action: WorkflowAction.SUBMIT,

      actedById: data.actedById,
    });

    await this.workflowRepository.createActivityLog({
      projectId: revision.drawing.projectId,

      drawingId: data.drawingId,

      revisionId: data.revisionId,

      userId: data.actedById,

      action:
        EngineeringActivityAction.REVISION_SUBMITTED,

      description:
        'Revision submitted for review',
    });

    return {
      success: true,
    };
  }

  async approveRevision(data: {
    drawingId: string;
    revisionId: string;
    approvalId: string;
    actedById: string;
    remarks?: string;
  }) {
    const revision =
      await this.revisionsRepository.findById(
        data.revisionId,
      );

    if (!revision) {
      throw new BadRequestException(
        'Revision not found',
      );
    }

    await this.workflowRepository.updateApproval(
      data.approvalId,

      ApprovalDecision.APPROVED,

      data.remarks,
    );

    await this.revisionsRepository.updateStatus(
      data.revisionId,
      WorkflowStatus.APPROVED,
    );

    await this.revisionsRepository.approveRevision(
      data.revisionId,
    );

    await this.shopDrawingsRepository.updateWorkflowStatus(
      data.drawingId,
      WorkflowStatus.APPROVED,
    );

    await this.workflowRepository.createWorkflowTransaction({
      drawingId: data.drawingId,

      revisionId: data.revisionId,

      fromStatus: WorkflowStatus.UNDER_REVIEW,

      toStatus: WorkflowStatus.APPROVED,

      action: WorkflowAction.APPROVE,

      actedById: data.actedById,

      remarks: data.remarks,
    });

    await this.workflowRepository.createActivityLog({
      projectId: revision.drawing.projectId,

      drawingId: data.drawingId,

      revisionId: data.revisionId,

      userId: data.actedById,

      action:
        EngineeringActivityAction.REVISION_APPROVED,

      description: 'Revision approved',
    });

    return {
      success: true,
    };
  }
  async addComment(data: {
  drawingId: string;
  revisionId: string;
  userId: string;
  content: string;
  isInternal?: boolean;
}) {
  const revision =
    await this.revisionsRepository.findById(
      data.revisionId,
    );

  if (!revision) {
    throw new BadRequestException(
      'Revision not found',
    );
  }

  const comment =
    await this.workflowRepository.addComment({
      drawingId: data.drawingId,

      revisionId: data.revisionId,

      userId: data.userId,

      content: data.content,

      isInternal: data.isInternal,
    });

  await this.workflowRepository.createActivityLog({
    projectId:
      revision.drawing.projectId,

    drawingId:
      data.drawingId,

    revisionId:
      data.revisionId,

    userId:
      data.userId,

    action:
      EngineeringActivityAction.COMMENT_ADDED,

    description:
      'Comment added to revision',
  });

  return comment;
}
async markRevisionApproved(data: {
  drawingId: string;
  revisionId: string;
  actedById: string;
  remarks?: string;
}) {
  const revision =
    await this.revisionsRepository.findById(
      data.revisionId,
    );

  if (!revision) {
    throw new BadRequestException(
      'Revision not found',
    );
  }

  const fromStatus = revision.status;

  await this.revisionsRepository.updateStatus(
    data.revisionId,
    WorkflowStatus.APPROVED,
  );

  await this.shopDrawingsRepository.updateWorkflowStatus(
    data.drawingId,
    WorkflowStatus.APPROVED,
  );

  await this.workflowRepository.createWorkflowTransaction({
    drawingId: data.drawingId,

    revisionId: data.revisionId,

    fromStatus,

    toStatus: WorkflowStatus.APPROVED,

    action: WorkflowAction.APPROVE,

    actedById: data.actedById,

    remarks: data.remarks,
  });

  await this.workflowRepository.createActivityLog({
    projectId: revision.drawing.projectId,

    drawingId: data.drawingId,

    revisionId: data.revisionId,

    userId: data.actedById,

    action:
      EngineeringActivityAction.REVISION_APPROVED,

    description: data.remarks
      ? `Revision approved — ${data.remarks}`
      : 'Revision approved',
  });

  return {
    success: true,
  };
}

async markRevisionRejected(data: {
  drawingId: string;
  revisionId: string;
  actedById: string;
  remarks?: string;
}) {
  const revision =
    await this.revisionsRepository.findById(
      data.revisionId,
    );

  if (!revision) {
    throw new BadRequestException(
      'Revision not found',
    );
  }

  const fromStatus = revision.status;

  await this.revisionsRepository.updateStatus(
    data.revisionId,
    WorkflowStatus.REJECTED,
  );

  await this.shopDrawingsRepository.updateWorkflowStatus(
    data.drawingId,
    WorkflowStatus.REJECTED,
  );

  await this.workflowRepository.createWorkflowTransaction({
    drawingId: data.drawingId,

    revisionId: data.revisionId,

    fromStatus,

    toStatus: WorkflowStatus.REJECTED,

    action: WorkflowAction.REJECT,

    actedById: data.actedById,

    remarks: data.remarks,
  });

  await this.workflowRepository.createActivityLog({
    projectId: revision.drawing.projectId,

    drawingId: data.drawingId,

    revisionId: data.revisionId,

    userId: data.actedById,

    action:
      EngineeringActivityAction.REVISION_REJECTED,

    description: data.remarks
      ? `Revision rejected — ${data.remarks}`
      : 'Revision rejected',
  });

  return {
    success: true,
  };
}
}