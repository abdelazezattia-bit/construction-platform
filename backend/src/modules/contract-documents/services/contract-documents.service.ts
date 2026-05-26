import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../../../prisma/prisma.service';

import { CreateContractDocumentDto } from '../dto/create-contract-document.dto';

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
        createdBy: true,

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
        createdBy: true,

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
          createdBy: true,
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
        createdBy: true,
      },

      orderBy: {
        version: 'asc',
      },
    });
  }
}