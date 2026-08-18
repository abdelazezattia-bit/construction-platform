import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Prisma } from '@prisma/client';

import { PrismaService } from '../../../prisma/prisma.service';

import { DocumentFilesService } from '../../document-files/services/document-files.service';

import { CreateInspectionRequestDto } from '../dto/create-inspection-request.dto';

import { UpdateMirStatusDto } from '../dto/update-mir-status.dto';

import { UpdateWirStatusDto } from '../dto/update-wir-status.dto';

import { CreateItpDto } from '../dto/create-itp.dto';

import { UpdateItpDto } from '../dto/update-itp.dto';

import { CreateNcrDto } from '../dto/create-ncr.dto';

import { UpdateNcrDto } from '../dto/update-ncr.dto';

import { CreatePunchItemDto } from '../dto/create-punch-item.dto';

import { UpdatePunchItemDto } from '../dto/update-punch-item.dto';

import { CreateChecklistDto } from '../dto/create-checklist.dto';

import { UpdateChecklistDto } from '../dto/update-checklist.dto';

const SAFE_USER_SELECT = {
  id: true,
  fullName: true,
  jobTitle: true,
} satisfies Prisma.UserSelect;

@Injectable()
export class QaqcService {
  constructor(
    private readonly prisma: PrismaService,

    private readonly documentFilesService: DocumentFilesService,
  ) {}

  async createMir(
    projectId: string,
    userId: string,
    dto: CreateInspectionRequestDto,
    file?: Express.Multer.File,
  ) {
    const count =
      await this.prisma.materialInspectionRequest.count(
        { where: { projectId } },
      );

    const record =
      await this.prisma.materialInspectionRequest.create(
        {
          data: {
            projectId,

            requestNumber: `MIR-${String(count + 1).padStart(3, '0')}`,

            title: dto.title,

            description: dto.description,

            discipline: dto.discipline,

            scheduledDate: dto.scheduledDate
              ? new Date(dto.scheduledDate)
              : undefined,

            requestedById: userId,
          },
        },
      );

    if (file) {
      await this.documentFilesService.upload(
        'materialInspectionRequestId',
        record.id,
        userId,
        'SUBMITTED',
        file,
      );
    }

    return this.prisma.materialInspectionRequest.findUniqueOrThrow(
      {
        where: { id: record.id },

        include: {
          requestedBy: {
            select: SAFE_USER_SELECT,
          },

          inspectedBy: {
            select: SAFE_USER_SELECT,
          },

          files: {
            include: {
              uploadedBy: {
                select: SAFE_USER_SELECT,
              },
            },
          },
        },
      },
    );
  }

  async getProjectMirs(projectId: string) {
    return this.prisma.materialInspectionRequest.findMany(
      {
        where: { projectId },

        include: {
          requestedBy: {
            select: SAFE_USER_SELECT,
          },

          inspectedBy: {
            select: SAFE_USER_SELECT,
          },

          files: {
            include: {
              uploadedBy: {
                select: SAFE_USER_SELECT,
              },
            },
          },
        },

        orderBy: { createdAt: 'desc' },
      },
    );
  }

  async updateMirStatus(
    id: string,
    userId: string,
    dto: UpdateMirStatusDto,
  ) {
    const mir =
      await this.prisma.materialInspectionRequest.findUnique(
        { where: { id } },
      );

    if (!mir) {
      throw new NotFoundException(
        'Material inspection request not found',
      );
    }

    return this.prisma.materialInspectionRequest.update(
      {
        where: { id },

        data: {
          status: dto.status,

          remarks: dto.remarks,

          inspectedById: userId,

          inspectedAt: new Date(),
        },

        include: {
          requestedBy: {
            select: SAFE_USER_SELECT,
          },

          inspectedBy: {
            select: SAFE_USER_SELECT,
          },

          files: {
            include: {
              uploadedBy: {
                select: SAFE_USER_SELECT,
              },
            },
          },
        },
      },
    );
  }

  async createWir(
    projectId: string,
    userId: string,
    dto: CreateInspectionRequestDto,
    file?: Express.Multer.File,
  ) {
    const count =
      await this.prisma.workInspectionRequest.count(
        { where: { projectId } },
      );

    const record =
      await this.prisma.workInspectionRequest.create(
        {
          data: {
            projectId,

            requestNumber: `WIR-${String(count + 1).padStart(3, '0')}`,

            title: dto.title,

            description: dto.description,

            discipline: dto.discipline,

            scheduledDate: dto.scheduledDate
              ? new Date(dto.scheduledDate)
              : undefined,

            requestedById: userId,
          },
        },
      );

    if (file) {
      await this.documentFilesService.upload(
        'workInspectionRequestId',
        record.id,
        userId,
        'SUBMITTED',
        file,
      );
    }

    return this.prisma.workInspectionRequest.findUniqueOrThrow(
      {
        where: { id: record.id },

        include: {
          requestedBy: {
            select: SAFE_USER_SELECT,
          },

          inspectedBy: {
            select: SAFE_USER_SELECT,
          },

          files: {
            include: {
              uploadedBy: {
                select: SAFE_USER_SELECT,
              },
            },
          },
        },
      },
    );
  }

  async getProjectWirs(projectId: string) {
    return this.prisma.workInspectionRequest.findMany(
      {
        where: { projectId },

        include: {
          requestedBy: {
            select: SAFE_USER_SELECT,
          },

          inspectedBy: {
            select: SAFE_USER_SELECT,
          },

          files: {
            include: {
              uploadedBy: {
                select: SAFE_USER_SELECT,
              },
            },
          },
        },

        orderBy: { createdAt: 'desc' },
      },
    );
  }

  async updateWirStatus(
    id: string,
    userId: string,
    dto: UpdateWirStatusDto,
  ) {
    const wir =
      await this.prisma.workInspectionRequest.findUnique(
        { where: { id } },
      );

    if (!wir) {
      throw new NotFoundException(
        'Work inspection request not found',
      );
    }

    return this.prisma.workInspectionRequest.update(
      {
        where: { id },

        data: {
          status: dto.status,

          remarks: dto.remarks,

          inspectedById: userId,

          inspectedAt: new Date(),
        },

        include: {
          requestedBy: {
            select: SAFE_USER_SELECT,
          },

          inspectedBy: {
            select: SAFE_USER_SELECT,
          },

          files: {
            include: {
              uploadedBy: {
                select: SAFE_USER_SELECT,
              },
            },
          },
        },
      },
    );
  }

  // =========================================================
  // Inspection Test Plans (ITP)
  // =========================================================

  async createItp(
    projectId: string,
    userId: string,
    dto: CreateItpDto,
  ) {
    const count =
      await this.prisma.inspectionTestPlan.count(
        { where: { projectId } },
      );

    return this.prisma.inspectionTestPlan.create(
      {
        data: {
          projectId,

          itpNumber: `ITP-${String(count + 1).padStart(3, '0')}`,

          title: dto.title,

          description: dto.description,

          discipline: dto.discipline,

          items: dto.items as Prisma.InputJsonValue,

          createdById: userId,
        },

        include: {
          createdBy: {
            select: SAFE_USER_SELECT,
          },
        },
      },
    );
  }

  async getProjectItps(projectId: string) {
    return this.prisma.inspectionTestPlan.findMany(
      {
        where: { projectId },

        include: {
          createdBy: {
            select: SAFE_USER_SELECT,
          },
        },

        orderBy: { createdAt: 'desc' },
      },
    );
  }

  async updateItp(
    id: string,
    dto: UpdateItpDto,
  ) {
    const itp =
      await this.prisma.inspectionTestPlan.findUnique(
        { where: { id } },
      );

    if (!itp) {
      throw new NotFoundException(
        'Inspection Test Plan not found',
      );
    }

    return this.prisma.inspectionTestPlan.update(
      {
        where: { id },

        data: {
          title: dto.title,

          description: dto.description,

          discipline: dto.discipline,

          status: dto.status,

          items:
            dto.items as
              | Prisma.InputJsonValue
              | undefined,
        },

        include: {
          createdBy: {
            select: SAFE_USER_SELECT,
          },
        },
      },
    );
  }

  // =========================================================
  // Non-Conformance Reports (NCR)
  // =========================================================

  async createNcr(
    projectId: string,
    userId: string,
    dto: CreateNcrDto,
  ) {
    const count =
      await this.prisma.nonConformanceReport.count(
        { where: { projectId } },
      );

    return this.prisma.nonConformanceReport.create(
      {
        data: {
          projectId,

          ncrNumber: `NCR-${String(count + 1).padStart(3, '0')}`,

          title: dto.title,

          description: dto.description,

          location: dto.location,

          discipline: dto.discipline,

          severity: dto.severity,

          assignedToId: dto.assignedToId,

          targetCloseDate:
            dto.targetCloseDate
              ? new Date(
                  dto.targetCloseDate,
                )
              : undefined,

          raisedById: userId,
        },

        include: {
          raisedBy: {
            select: SAFE_USER_SELECT,
          },

          assignedTo: {
            select: SAFE_USER_SELECT,
          },

          closedBy: {
            select: SAFE_USER_SELECT,
          },
        },
      },
    );
  }

  async getProjectNcrs(projectId: string) {
    return this.prisma.nonConformanceReport.findMany(
      {
        where: { projectId },

        include: {
          raisedBy: {
            select: SAFE_USER_SELECT,
          },

          assignedTo: {
            select: SAFE_USER_SELECT,
          },

          closedBy: {
            select: SAFE_USER_SELECT,
          },
        },

        orderBy: { createdAt: 'desc' },
      },
    );
  }

  async updateNcr(
    id: string,
    userId: string,
    dto: UpdateNcrDto,
  ) {
    const ncr =
      await this.prisma.nonConformanceReport.findUnique(
        { where: { id } },
      );

    if (!ncr) {
      throw new NotFoundException(
        'NCR not found',
      );
    }

    const isClosing =
      dto.status === 'CLOSED' &&
      ncr.status !== 'CLOSED';

    return this.prisma.nonConformanceReport.update(
      {
        where: { id },

        data: {
          status: dto.status,

          correctiveAction:
            dto.correctiveAction,

          assignedToId: dto.assignedToId,

          targetCloseDate:
            dto.targetCloseDate
              ? new Date(
                  dto.targetCloseDate,
                )
              : undefined,

          closedAt: isClosing
            ? new Date()
            : undefined,

          closedById: isClosing
            ? userId
            : undefined,
        },

        include: {
          raisedBy: {
            select: SAFE_USER_SELECT,
          },

          assignedTo: {
            select: SAFE_USER_SELECT,
          },

          closedBy: {
            select: SAFE_USER_SELECT,
          },
        },
      },
    );
  }

  // =========================================================
  // Punch List / Snag Items
  // =========================================================

  async createPunchItem(
    projectId: string,
    userId: string,
    dto: CreatePunchItemDto,
  ) {
    const count =
      await this.prisma.punchListItem.count({
        where: { projectId },
      });

    return this.prisma.punchListItem.create({
      data: {
        projectId,

        itemNumber: `PL-${String(count + 1).padStart(3, '0')}`,

        title: dto.title,

        description: dto.description,

        location: dto.location,

        priority: dto.priority,

        assignedToId: dto.assignedToId,

        dueDate: dto.dueDate
          ? new Date(dto.dueDate)
          : undefined,

        raisedById: userId,
      },

      include: {
        raisedBy: {
          select: SAFE_USER_SELECT,
        },

        assignedTo: {
          select: SAFE_USER_SELECT,
        },

        closedBy: {
          select: SAFE_USER_SELECT,
        },
      },
    });
  }

  async getProjectPunchItems(
    projectId: string,
  ) {
    return this.prisma.punchListItem.findMany({
      where: { projectId },

      include: {
        raisedBy: {
          select: SAFE_USER_SELECT,
        },

        assignedTo: {
          select: SAFE_USER_SELECT,
        },

        closedBy: {
          select: SAFE_USER_SELECT,
        },
      },

      orderBy: { createdAt: 'desc' },
    });
  }

  async updatePunchItem(
    id: string,
    userId: string,
    dto: UpdatePunchItemDto,
  ) {
    const item =
      await this.prisma.punchListItem.findUnique(
        { where: { id } },
      );

    if (!item) {
      throw new NotFoundException(
        'Punch list item not found',
      );
    }

    const isResolving =
      dto.status === 'RESOLVED' &&
      item.status !== 'RESOLVED';

    const isClosing =
      dto.status === 'CLOSED' &&
      item.status !== 'CLOSED';

    return this.prisma.punchListItem.update({
      where: { id },

      data: {
        status: dto.status,

        assignedToId: dto.assignedToId,

        dueDate: dto.dueDate
          ? new Date(dto.dueDate)
          : undefined,

        resolvedAt: isResolving
          ? new Date()
          : undefined,

        closedById: isClosing
          ? userId
          : undefined,
      },

      include: {
        raisedBy: {
          select: SAFE_USER_SELECT,
        },

        assignedTo: {
          select: SAFE_USER_SELECT,
        },

        closedBy: {
          select: SAFE_USER_SELECT,
        },
      },
    });
  }

  // =========================================================
  // Quality Checklists
  // =========================================================

  async createChecklist(
    projectId: string,
    userId: string,
    dto: CreateChecklistDto,
  ) {
    const count =
      await this.prisma.qualityChecklist.count({
        where: { projectId },
      });

    return this.prisma.qualityChecklist.create({
      data: {
        projectId,

        checklistNumber: `QC-${String(count + 1).padStart(3, '0')}`,

        title: dto.title,

        discipline: dto.discipline,

        wirId: dto.wirId,

        items: dto.items as Prisma.InputJsonValue,

        createdById: userId,
      },

      include: {
        createdBy: {
          select: SAFE_USER_SELECT,
        },

        wir: {
          select: {
            id: true,
            requestNumber: true,
            title: true,
          },
        },
      },
    });
  }

  async getProjectChecklists(
    projectId: string,
  ) {
    return this.prisma.qualityChecklist.findMany(
      {
        where: { projectId },

        include: {
          createdBy: {
            select: SAFE_USER_SELECT,
          },

          wir: {
            select: {
              id: true,
              requestNumber: true,
              title: true,
            },
          },
        },

        orderBy: { createdAt: 'desc' },
      },
    );
  }

  async updateChecklist(
    id: string,
    dto: UpdateChecklistDto,
  ) {
    const checklist =
      await this.prisma.qualityChecklist.findUnique(
        { where: { id } },
      );

    if (!checklist) {
      throw new NotFoundException(
        'Quality checklist not found',
      );
    }

    return this.prisma.qualityChecklist.update({
      where: { id },

      data: {
        status: dto.status,

        items:
          dto.items as
            | Prisma.InputJsonValue
            | undefined,
      },

      include: {
        createdBy: {
          select: SAFE_USER_SELECT,
        },

        wir: {
          select: {
            id: true,
            requestNumber: true,
            title: true,
          },
        },
      },
    });
  }

  // =========================================================
  // QA/QC Register
  // =========================================================

  async getQaqcRegister(projectId: string) {
    const [
      mirs,
      wirs,
      ncrs,
      punchItems,
      checklists,
      itps,
    ] = await Promise.all([
      this.prisma.materialInspectionRequest.findMany(
        {
          where: { projectId },
          include: {
            requestedBy: {
              select: SAFE_USER_SELECT,
            },
          },
        },
      ),

      this.prisma.workInspectionRequest.findMany(
        {
          where: { projectId },
          include: {
            requestedBy: {
              select: SAFE_USER_SELECT,
            },
          },
        },
      ),

      this.prisma.nonConformanceReport.findMany(
        {
          where: { projectId },
          include: {
            raisedBy: {
              select: SAFE_USER_SELECT,
            },
          },
        },
      ),

      this.prisma.punchListItem.findMany({
        where: { projectId },
        include: {
          raisedBy: {
            select: SAFE_USER_SELECT,
          },
        },
      }),

      this.prisma.qualityChecklist.findMany({
        where: { projectId },
        include: {
          createdBy: {
            select: SAFE_USER_SELECT,
          },
        },
      }),

      this.prisma.inspectionTestPlan.findMany({
        where: { projectId },
        include: {
          createdBy: {
            select: SAFE_USER_SELECT,
          },
        },
      }),
    ]);

    const register = [
      ...mirs.map((item) => ({
        id: item.id,
        type: 'MIR' as const,
        number: item.requestNumber,
        title: item.title,
        status: item.status as string,
        by: item.requestedBy.fullName,
        createdAt: item.createdAt,
      })),

      ...wirs.map((item) => ({
        id: item.id,
        type: 'WIR' as const,
        number: item.requestNumber,
        title: item.title,
        status: item.status as string,
        by: item.requestedBy.fullName,
        createdAt: item.createdAt,
      })),

      ...ncrs.map((item) => ({
        id: item.id,
        type: 'NCR' as const,
        number: item.ncrNumber,
        title: item.title,
        status: item.status as string,
        by: item.raisedBy.fullName,
        createdAt: item.createdAt,
      })),

      ...punchItems.map((item) => ({
        id: item.id,
        type: 'PUNCH_ITEM' as const,
        number: item.itemNumber,
        title: item.title,
        status: item.status as string,
        by: item.raisedBy.fullName,
        createdAt: item.createdAt,
      })),

      ...checklists.map((item) => ({
        id: item.id,
        type: 'CHECKLIST' as const,
        number: item.checklistNumber,
        title: item.title,
        status: item.status as string,
        by: item.createdBy.fullName,
        createdAt: item.createdAt,
      })),

      ...itps.map((item) => ({
        id: item.id,
        type: 'ITP' as const,
        number: item.itpNumber,
        title: item.title,
        status: item.status as string,
        by: item.createdBy.fullName,
        createdAt: item.createdAt,
      })),
    ];

    return register.sort(
      (a, b) =>
        b.createdAt.getTime() -
        a.createdAt.getTime(),
    );
  }
}
