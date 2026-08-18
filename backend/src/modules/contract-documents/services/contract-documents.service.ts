import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../../../prisma/prisma.service';

import { Prisma } from '@prisma/client';

import { CreateContractDocumentDto } from '../dto/create-contract-document.dto';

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
export class ContractDocumentsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async create(
    projectId: string,

    userId: string,

    createContractDocumentDto: CreateContractDocumentDto,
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

    if (
      !createContractDocumentDto.fileName ||
      !createContractDocumentDto.filePath
    ) {
      throw new BadRequestException(
        'File upload is required',
      );
    }

    return this.prisma.contractDocument.create({
      data: {
        title:
          createContractDocumentDto.title,

        description:
          createContractDocumentDto.description,

        type:
          createContractDocumentDto.type,

        category:
          createContractDocumentDto.category,

        discipline:
          createContractDocumentDto.discipline,

        documentNumber:
          createContractDocumentDto.documentNumber,

        revisionLabel:
          createContractDocumentDto.revisionLabel,

        tags:
          createContractDocumentDto.tags ??
          [],

        fileName:
          createContractDocumentDto.fileName,

        filePath:
          createContractDocumentDto.filePath,

        projectId,

        createdById: userId,
      },

      include: {
        createdBy: {
          select: SAFE_USER_SELECT,
        },

        project: true,
      },
    });
  }

  async uploadNewVersion(
    documentId: string,

    userId: string,

    createContractDocumentDto: CreateContractDocumentDto,
  ) {
    const originalDocument =
      await this.prisma.contractDocument.findUnique({
        where: {
          id: documentId,
        },
      });

    if (!originalDocument) {
      throw new NotFoundException(
        'Original document not found',
      );
    }

    if (
      !createContractDocumentDto.fileName ||
      !createContractDocumentDto.filePath
    ) {
      throw new BadRequestException(
        'File upload is required',
      );
    }

    const rootDocumentId =
      originalDocument.parentDocumentId ??
      originalDocument.id;

    const latestVersionDocument =
      await this.prisma.contractDocument.findFirst({
        where: {
          OR: [
            {
              id: rootDocumentId,
            },

            {
              parentDocumentId:
                rootDocumentId,
            },
          ],
        },

        orderBy: {
          version: 'desc',
        },
      });

    const nextVersion =
      (latestVersionDocument?.version ?? 1) +
      1;

    return this.prisma.contractDocument.create({
      data: {
        title:
          createContractDocumentDto.title,

        description:
          createContractDocumentDto.description,

        type:
          createContractDocumentDto.type,

        category:
          createContractDocumentDto.category,

        discipline:
          createContractDocumentDto.discipline,

        documentNumber:
          createContractDocumentDto.documentNumber,

        revisionLabel:
          createContractDocumentDto.revisionLabel,

        tags:
          createContractDocumentDto.tags ??
          [],

        fileName:
          createContractDocumentDto.fileName,

        filePath:
          createContractDocumentDto.filePath,

        projectId:
          originalDocument.projectId,

        createdById: userId,

        version: nextVersion,

        parentDocumentId:
          rootDocumentId,
      },

      include: {
        createdBy: {
          select: SAFE_USER_SELECT,
        },

        project: true,

        parentDocument: true,
      },
    });
  }

  async getProjectDocuments(
    projectId: string,
  ) {
    const documents =
      await this.prisma.contractDocument.findMany({
        where: {
          projectId,
        },

        include: {
          createdBy: {
          select: SAFE_USER_SELECT,
        },
        },

        orderBy: {
          createdAt: 'desc',
        },
      });

    const latestDocumentsMap = new Map();

    for (const document of documents) {
      const rootDocumentId =
        document.parentDocumentId ??
        document.id;

      const existingDocument =
        latestDocumentsMap.get(
          rootDocumentId,
        );

      if (
        !existingDocument ||
        document.version >
          existingDocument.version
      ) {
        latestDocumentsMap.set(
          rootDocumentId,
          document,
        );
      }
    }

    return Array.from(
      latestDocumentsMap.values(),
    );
  }

  async getDocumentHistory(
    documentId: string,
  ) {
    const document =
      await this.prisma.contractDocument.findUnique({
        where: {
          id: documentId,
        },
      });

    if (!document) {
      throw new NotFoundException(
        'Document not found',
      );
    }

    const rootDocumentId =
      document.parentDocumentId ??
      document.id;

    return this.prisma.contractDocument.findMany({
      where: {
        OR: [
          {
            id: rootDocumentId,
          },

          {
            parentDocumentId:
              rootDocumentId,
          },
        ],
      },

      include: {
        createdBy: {
          select: SAFE_USER_SELECT,
        },
      },

      orderBy: {
        version: 'asc',
      },
    });
  }
}