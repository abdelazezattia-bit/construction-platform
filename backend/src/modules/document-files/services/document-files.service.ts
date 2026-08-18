import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  FileUploadPurpose,
  Prisma,
  SupplierDocumentType,
} from '@prisma/client';

import { PrismaService } from '../../../prisma/prisma.service';

const SAFE_USER_SELECT = {
  id: true,
  fullName: true,
  jobTitle: true,
} satisfies Prisma.UserSelect;

// The single FK column on DocumentFile that ties an uploaded file
// back to its owning record. Every controller that exposes file
// upload/list routes for a document type passes its own column
// name in here — this is what makes the service reusable across
// RFIs, method statements, design calculations, material
// submittals, inspection requests, suppliers, quotations and
// purchase orders without duplicating the upload/list/delete logic
// nine times over.
export type DocumentFileParentField =
  | 'rfiId'
  | 'methodStatementId'
  | 'designCalculationId'
  | 'materialSubmittalId'
  | 'materialInspectionRequestId'
  | 'workInspectionRequestId'
  | 'supplierId'
  | 'quotationId'
  | 'purchaseOrderId'
  | 'inspectionTestPlanId'
  | 'ncrId'
  | 'punchListItemId'
  | 'qualityChecklistId';

@Injectable()
export class DocumentFilesService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async upload(
    parentField: DocumentFileParentField,
    parentId: string,
    userId: string,
    purpose: FileUploadPurpose | undefined,
    file: Express.Multer.File,
    supplierDocumentType?: SupplierDocumentType,
  ) {
    const data: Prisma.DocumentFileUncheckedCreateInput =
      {
        purpose: purpose ?? 'SUBMITTED',

        fileName: file.filename,

        originalName: file.originalname,

        mimeType: file.mimetype,

        filePath: file.path,

        fileSize: file.size,

        uploadedById: userId,

        supplierDocumentType,

        [parentField]: parentId,
      };

    return this.prisma.documentFile.create({
      data,

      include: {
        uploadedBy: {
          select: SAFE_USER_SELECT,
        },
      },
    });
  }

  async list(
    parentField: DocumentFileParentField,
    parentId: string,
  ) {
    const where: Prisma.DocumentFileWhereInput =
      {
        [parentField]: parentId,
      };

    return this.prisma.documentFile.findMany({
      where,

      include: {
        uploadedBy: {
          select: SAFE_USER_SELECT,
        },
      },

      orderBy: { createdAt: 'desc' },
    });
  }

  async remove(id: string) {
    const file =
      await this.prisma.documentFile.findUnique(
        { where: { id } },
      );

    if (!file) {
      throw new NotFoundException(
        'File not found',
      );
    }

    await this.prisma.documentFile.delete({
      where: { id },
    });

    return { message: 'File deleted' };
  }
}
