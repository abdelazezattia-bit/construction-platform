import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../../../prisma/prisma.service';

import { CreateContractDocumentDto } from '../dto/create-contract-document.dto';

@Injectable()
export class ContractDocumentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    projectId: string,

    userId: string,

    createContractDocumentDto: CreateContractDocumentDto,
  ) {
    const project = await this.prisma.project.findUnique({
      where: {
        id: projectId,
      },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return this.prisma.contractDocument.create({
      data: {
        title: createContractDocumentDto.title,

        description:
          createContractDocumentDto.description,

        type: createContractDocumentDto.type,

        fileName: createContractDocumentDto.fileName,

        filePath: createContractDocumentDto.filePath,

        projectId,

        createdById: userId,
      },

      include: {
        createdBy: true,

        project: true,
      },
    });
  }

  async getProjectDocuments(projectId: string) {
    return this.prisma.contractDocument.findMany({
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
  }
}