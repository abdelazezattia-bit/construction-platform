import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Prisma } from '@prisma/client';

import { PrismaService } from '../../../prisma/prisma.service';

import { DocumentFilesService } from '../../document-files/services/document-files.service';

import { CreateRfiDto } from '../dto/create-rfi.dto';

import { AnswerRfiDto } from '../dto/answer-rfi.dto';

import { CreateMethodStatementDto } from '../dto/create-method-statement.dto';

import { CreateDesignCalculationDto } from '../dto/create-design-calculation.dto';

import { CreateMaterialSubmittalDto } from '../dto/create-material-submittal.dto';

import { UpdateWorkflowStatusDto } from '../dto/update-workflow-status.dto';

import { CreateSubmissionPackageDto } from '../dto/create-submission-package.dto';

const SAFE_USER_SELECT = {
  id: true,
  fullName: true,
  jobTitle: true,
} satisfies Prisma.UserSelect;

@Injectable()
export class EngineeringDocsService {
  constructor(
    private readonly prisma: PrismaService,

    private readonly documentFilesService: DocumentFilesService,
  ) {}

  // ---- RFIs ----

  async createRfi(
    projectId: string,
    userId: string,
    dto: CreateRfiDto,
    file?: Express.Multer.File,
  ) {
    const count = await this.prisma.rFI.count(
      { where: { projectId } },
    );

    const rfi = await this.prisma.rFI.create({
      data: {
        projectId,

        rfiNumber: `RFI-${String(count + 1).padStart(3, '0')}`,

        subject: dto.subject,

        question: dto.question,

        priority: dto.priority,

        dueDate: dto.dueDate
          ? new Date(dto.dueDate)
          : undefined,

        askedById: userId,
      },
    });

    if (file) {
      await this.documentFilesService.upload(
        'rfiId',
        rfi.id,
        userId,
        'SUBMITTED',
        file,
      );
    }

    return this.prisma.rFI.findUniqueOrThrow({
      where: { id: rfi.id },

      include: {
        askedBy: {
          select: SAFE_USER_SELECT,
        },

        answeredBy: {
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
    });
  }

  async getRfis(projectId: string) {
    return this.prisma.rFI.findMany({
      where: { projectId },

      include: {
        askedBy: {
          select: SAFE_USER_SELECT,
        },

        answeredBy: {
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
    });
  }

  async answerRfi(
    id: string,
    userId: string,
    dto: AnswerRfiDto,
  ) {
    const rfi =
      await this.prisma.rFI.findUnique({
        where: { id },
      });

    if (!rfi) {
      throw new NotFoundException(
        'RFI not found',
      );
    }

    return this.prisma.rFI.update({
      where: { id },

      data: {
        answer: dto.answer,

        status: 'ANSWERED',

        answeredById: userId,

        answeredAt: new Date(),
      },

      include: {
        askedBy: {
          select: SAFE_USER_SELECT,
        },

        answeredBy: {
          select: SAFE_USER_SELECT,
        },
      },
    });
  }

  async closeRfi(id: string) {
    const rfi =
      await this.prisma.rFI.findUnique({
        where: { id },
      });

    if (!rfi) {
      throw new NotFoundException(
        'RFI not found',
      );
    }

    return this.prisma.rFI.update({
      where: { id },

      data: { status: 'CLOSED' },

      include: {
        askedBy: {
          select: SAFE_USER_SELECT,
        },

        answeredBy: {
          select: SAFE_USER_SELECT,
        },
      },
    });
  }

  // ---- Method Statements ----

  async createMethodStatement(
    projectId: string,
    userId: string,
    dto: CreateMethodStatementDto,
    file?: Express.Multer.File,
  ) {
    const count =
      await this.prisma.methodStatement.count(
        { where: { projectId } },
      );

    const record =
      await this.prisma.methodStatement.create({
        data: {
          projectId,

          documentNumber: `MS-${String(count + 1).padStart(3, '0')}`,

          title: dto.title,

          description: dto.description,

          submittedById: userId,
        },
      });

    if (file) {
      await this.documentFilesService.upload(
        'methodStatementId',
        record.id,
        userId,
        'SUBMITTED',
        file,
      );
    }

    return this.prisma.methodStatement.findUniqueOrThrow(
      {
        where: { id: record.id },

        include: {
          submittedBy: {
            select: SAFE_USER_SELECT,
          },

          reviewedBy: {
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

  async getMethodStatements(
    projectId: string,
  ) {
    return this.prisma.methodStatement.findMany(
      {
        where: { projectId },

        include: {
          submittedBy: {
            select: SAFE_USER_SELECT,
          },

          reviewedBy: {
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

  async updateMethodStatementStatus(
    id: string,
    userId: string,
    dto: UpdateWorkflowStatusDto,
  ) {
    const record =
      await this.prisma.methodStatement.findUnique(
        { where: { id } },
      );

    if (!record) {
      throw new NotFoundException(
        'Method statement not found',
      );
    }

    return this.prisma.methodStatement.update({
      where: { id },

      data: {
        status: dto.status,

        remarks: dto.remarks,

        reviewedById: userId,

        reviewedAt: new Date(),
      },

      include: {
        submittedBy: {
          select: SAFE_USER_SELECT,
        },

        reviewedBy: {
          select: SAFE_USER_SELECT,
        },
      },
    });
  }

  // ---- Design Calculations ----

  async createDesignCalculation(
    projectId: string,
    userId: string,
    dto: CreateDesignCalculationDto,
    file?: Express.Multer.File,
  ) {
    const count =
      await this.prisma.designCalculation.count(
        { where: { projectId } },
      );

    const record =
      await this.prisma.designCalculation.create(
        {
          data: {
            projectId,

            documentNumber: `DC-${String(count + 1).padStart(3, '0')}`,

            title: dto.title,

            description: dto.description,

            discipline: dto.discipline,

            submittedById: userId,
          },
        },
      );

    if (file) {
      await this.documentFilesService.upload(
        'designCalculationId',
        record.id,
        userId,
        'SUBMITTED',
        file,
      );
    }

    return this.prisma.designCalculation.findUniqueOrThrow(
      {
        where: { id: record.id },

        include: {
          submittedBy: {
            select: SAFE_USER_SELECT,
          },

          reviewedBy: {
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

  async getDesignCalculations(
    projectId: string,
  ) {
    return this.prisma.designCalculation.findMany(
      {
        where: { projectId },

        include: {
          submittedBy: {
            select: SAFE_USER_SELECT,
          },

          reviewedBy: {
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

  async updateDesignCalculationStatus(
    id: string,
    userId: string,
    dto: UpdateWorkflowStatusDto,
  ) {
    const record =
      await this.prisma.designCalculation.findUnique(
        { where: { id } },
      );

    if (!record) {
      throw new NotFoundException(
        'Design calculation not found',
      );
    }

    return this.prisma.designCalculation.update(
      {
        where: { id },

        data: {
          status: dto.status,

          remarks: dto.remarks,

          reviewedById: userId,

          reviewedAt: new Date(),
        },

        include: {
          submittedBy: {
            select: SAFE_USER_SELECT,
          },

          reviewedBy: {
            select: SAFE_USER_SELECT,
          },
        },
      },
    );
  }

  // ---- Material Submittals ----

  async createMaterialSubmittal(
    projectId: string,
    userId: string,
    dto: CreateMaterialSubmittalDto,
    file?: Express.Multer.File,
  ) {
    const count =
      await this.prisma.materialSubmittal.count(
        { where: { projectId } },
      );

    const record =
      await this.prisma.materialSubmittal.create(
        {
          data: {
            projectId,

            materialNumber: `MAT-${String(count + 1).padStart(3, '0')}`,

            title: dto.title,

            description: dto.description,

            manufacturer: dto.manufacturer,

            submittedById: userId,
          },
        },
      );

    if (file) {
      await this.documentFilesService.upload(
        'materialSubmittalId',
        record.id,
        userId,
        'SUBMITTED',
        file,
      );
    }

    return this.prisma.materialSubmittal.findUniqueOrThrow(
      {
        where: { id: record.id },

        include: {
          submittedBy: {
            select: SAFE_USER_SELECT,
          },

          reviewedBy: {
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

  async getMaterialSubmittals(
    projectId: string,
  ) {
    return this.prisma.materialSubmittal.findMany(
      {
        where: { projectId },

        include: {
          submittedBy: {
            select: SAFE_USER_SELECT,
          },

          reviewedBy: {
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

  async updateMaterialSubmittalStatus(
    id: string,
    userId: string,
    dto: UpdateWorkflowStatusDto,
  ) {
    const record =
      await this.prisma.materialSubmittal.findUnique(
        { where: { id } },
      );

    if (!record) {
      throw new NotFoundException(
        'Material submittal not found',
      );
    }

    return this.prisma.materialSubmittal.update(
      {
        where: { id },

        data: {
          status: dto.status,

          remarks: dto.remarks,

          reviewedById: userId,

          reviewedAt: new Date(),
        },

        include: {
          submittedBy: {
            select: SAFE_USER_SELECT,
          },

          reviewedBy: {
            select: SAFE_USER_SELECT,
          },
        },
      },
    );
  }

  // ---- Master Document Register ----

  async getDocumentRegister(
    projectId: string,
  ) {
    const [
      drawings,
      rfis,
      methodStatements,
      designCalculations,
      materialSubmittals,
    ] = await Promise.all([
      this.prisma.shopDrawing.findMany({
        where: {
          projectId,
          deletedAt: null,
        },
        include: {
          createdBy: {
            select: SAFE_USER_SELECT,
          },
        },
      }),

      this.prisma.rFI.findMany({
        where: { projectId },
        include: {
          askedBy: {
            select: SAFE_USER_SELECT,
          },
        },
      }),

      this.prisma.methodStatement.findMany({
        where: { projectId },
        include: {
          submittedBy: {
            select: SAFE_USER_SELECT,
          },
        },
      }),

      this.prisma.designCalculation.findMany(
        {
          where: { projectId },
          include: {
            submittedBy: {
              select: SAFE_USER_SELECT,
            },
          },
        },
      ),

      this.prisma.materialSubmittal.findMany(
        {
          where: { projectId },
          include: {
            submittedBy: {
              select: SAFE_USER_SELECT,
            },
          },
        },
      ),
    ]);

    const register = [
      ...drawings.map((item) => ({
        id: item.id,
        type: 'SHOP_DRAWING' as const,
        number: item.drawingNumber,
        title: item.title,
        status: item.currentStatus,
        submittedBy:
          item.createdBy.fullName,
        createdAt: item.createdAt,
      })),

      ...rfis.map((item) => ({
        id: item.id,
        type: 'RFI' as const,
        number: item.rfiNumber,
        title: item.subject,
        status: item.status,
        submittedBy:
          item.askedBy.fullName,
        createdAt: item.createdAt,
      })),

      ...methodStatements.map((item) => ({
        id: item.id,
        type: 'METHOD_STATEMENT' as const,
        number: item.documentNumber,
        title: item.title,
        status: item.status,
        submittedBy:
          item.submittedBy.fullName,
        createdAt: item.createdAt,
      })),

      ...designCalculations.map(
        (item) => ({
          id: item.id,
          type: 'DESIGN_CALCULATION' as const,
          number: item.documentNumber,
          title: item.title,
          status: item.status,
          submittedBy:
            item.submittedBy.fullName,
          createdAt: item.createdAt,
        }),
      ),

      ...materialSubmittals.map(
        (item) => ({
          id: item.id,
          type: 'MATERIAL_SUBMITTAL' as const,
          number: item.materialNumber,
          title: item.title,
          status: item.status,
          submittedBy:
            item.submittedBy.fullName,
          createdAt: item.createdAt,
        }),
      ),
    ];

    return register.sort(
      (a, b) =>
        b.createdAt.getTime() -
        a.createdAt.getTime(),
    );
  }

  // ---- Submission Packages ----

  async createSubmissionPackage(
    projectId: string,
    dto: CreateSubmissionPackageDto,
  ) {
    const count =
      await this.prisma.submissionPackage.count(
        { where: { projectId } },
      );

    return this.prisma.submissionPackage.create(
      {
        data: {
          projectId,

          packageNumber: `SP-${String(count + 1).padStart(3, '0')}`,

          title: dto.title,
        },

        include: {
          revisions: {
            include: {
              drawing: true,
            },
          },
        },
      },
    );
  }

  async getSubmissionPackages(
    projectId: string,
  ) {
    return this.prisma.submissionPackage.findMany(
      {
        where: { projectId },

        include: {
          revisions: {
            include: {
              drawing: true,
            },
          },
        },

        orderBy: { createdAt: 'desc' },
      },
    );
  }

  async addRevisionToPackage(
    packageId: string,
    revisionId: string,
  ) {
    const pkg =
      await this.prisma.submissionPackage.findUnique(
        { where: { id: packageId } },
      );

    if (!pkg) {
      throw new NotFoundException(
        'Submission package not found',
      );
    }

    await this.prisma.shopDrawingRevision.update(
      {
        where: { id: revisionId },

        data: {
          submissionPackageId: packageId,
        },
      },
    );

    return this.prisma.submissionPackage.findUnique(
      {
        where: { id: packageId },

        include: {
          revisions: {
            include: {
              drawing: true,
            },
          },
        },
      },
    );
  }

  async submitPackage(
    packageId: string,
    userId: string,
  ) {
    const pkg =
      await this.prisma.submissionPackage.findUnique(
        { where: { id: packageId } },
      );

    if (!pkg) {
      throw new NotFoundException(
        'Submission package not found',
      );
    }

    return this.prisma.submissionPackage.update(
      {
        where: { id: packageId },

        data: {
          status: 'SUBMITTED',

          submittedById: userId,

          submittedAt: new Date(),
        },

        include: {
          revisions: {
            include: {
              drawing: true,
            },
          },
        },
      },
    );
  }
}
