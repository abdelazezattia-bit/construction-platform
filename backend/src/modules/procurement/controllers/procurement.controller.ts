import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';

import { diskStorage, memoryStorage } from 'multer';

import { extname } from 'path';

import { ProjectRole } from '@prisma/client';

import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

import { CurrentUser } from '../../auth/decorators/current-user.decorator';

import { JwtPayload } from '../../auth/types/jwt-payload.type';

import { ProjectMemberGuard } from '../../projects/guards/project-member.guard';

import { ProjectRolesGuard } from '../../projects/guards/project-roles.guard';

import {
  ALL_PROJECT_ROLES,
  ProjectRoles,
} from '../../projects/decorators/project-roles.decorator';

import { DocumentFilesService } from '../../document-files/services/document-files.service';

import { UploadDocumentFileDto } from '../../document-files/dto/upload-document-file.dto';

import { CreateProcurementRequestDto } from '../dto/create-procurement-request.dto';

import { UpdateProcurementRequestDto } from '../dto/update-procurement-request.dto';

import { UpdateProcurementRequestStatusDto } from '../dto/update-procurement-request-status.dto';

import { CreateRfqDto } from '../dto/create-rfq.dto';

import { UpdateRfqStatusDto } from '../dto/update-rfq-status.dto';

import { UpdateQuotationDto } from '../dto/update-quotation.dto';

import { CreateQuotationDto } from '../dto/create-quotation.dto';

import { SelectQuotationDto } from '../dto/select-quotation.dto';

import { CreatePurchaseOrderDto } from '../dto/create-purchase-order.dto';

import { UpdatePurchaseOrderDto } from '../dto/update-purchase-order.dto';

import { UpdatePurchaseOrderStatusDto } from '../dto/update-purchase-order-status.dto';

import { ProcurementService } from '../services/procurement.service';

const procurementFileInterceptor =
  FileInterceptor('file', {
    storage: diskStorage({
      destination: './uploads/procurement',

      filename: (_req, file, callback) => {
        const uniqueName =
          Date.now() +
          '-' +
          Math.round(Math.random() * 1e9);

        callback(
          null,
          `${uniqueName}${extname(file.originalname)}`,
        );
      },
    }),

    limits: {
      fileSize: 10 * 1024 * 1024,
    },
  });

// PDF text is only read in memory to produce a draft for the user
// to review — nothing here is written to disk, so this never
// becomes a real uploaded document until the quotation itself (or
// its file attachment) is actually saved.
const pdfExtractInterceptor = FileInterceptor(
  'file',
  {
    storage: memoryStorage(),

    limits: {
      fileSize: 15 * 1024 * 1024,
    },
  },
);

// RFQ item sheets are parsed in memory — the file itself isn't kept
// as a document, just a one-time data source for the item list.
const excelUploadInterceptor = FileInterceptor(
  'file',
  {
    storage: memoryStorage(),

    limits: {
      fileSize: 10 * 1024 * 1024,
    },
  },
);

// Edit access is limited to the project manager, procurement and
// cost control (who needs to link purchase orders to the budget).
// Every GET route re-opens itself to all project roles.
@UseGuards(
  JwtAuthGuard,
  ProjectMemberGuard,
  ProjectRolesGuard,
)
@ProjectRoles(
  ProjectRole.PROJECT_MANAGER,
  ProjectRole.PROCUREMENT,
  ProjectRole.COST_CONTROL,
)
@Controller('projects/:projectId/procurement')
export class ProcurementController {
  constructor(
    private readonly procurementService: ProcurementService,

    private readonly documentFilesService: DocumentFilesService,
  ) {}

  // ---- Procurement Requests ----

  @Post('requests')
  createRequest(
    @Param('projectId') projectId: string,

    @CurrentUser() user: JwtPayload,

    @Body() dto: CreateProcurementRequestDto,
  ) {
    return this.procurementService.createRequest(
      projectId,
      user.sub,
      dto,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('requests')
  getRequests(
    @Param('projectId') projectId: string,
  ) {
    return this.procurementService.getRequests(
      projectId,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('requests/:id')
  getRequestDetail(@Param('id') id: string) {
    return this.procurementService.getRequestDetail(
      id,
    );
  }

  @Patch('requests/:id')
  updateRequest(
    @Param('id') id: string,

    @Body() dto: UpdateProcurementRequestDto,
  ) {
    return this.procurementService.updateRequest(
      id,
      dto,
    );
  }

  @Patch('requests/:id/status')
  updateRequestStatus(
    @Param('id') id: string,

    @Body()
    dto: UpdateProcurementRequestStatusDto,
  ) {
    return this.procurementService.updateRequestStatus(
      id,
      dto,
    );
  }

  @Delete('requests/:id')
  removeRequest(@Param('id') id: string) {
    return this.procurementService.removeRequest(
      id,
    );
  }

  // ---- Request items (Excel import) + professional PDF — lives
  // on the base request so the material list and a ready-to-send
  // PDF exist even before any RFQ/supplier is chosen. ----

  @Post('requests/:id/items/import')
  @UseInterceptors(excelUploadInterceptor)
  importRequestItems(
    @Param('id') id: string,

    @UploadedFile()
    file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException(
        'An Excel file is required',
      );
    }

    return this.procurementService.importRequestItemsFromExcel(
      id,
      file.buffer,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('requests/:id/pdf')
  async getRequestPdf(
    @Param('id') id: string,
  ) {
    const { buffer, filename } =
      await this.procurementService.getRequestPdf(
        id,
      );

    return new StreamableFile(buffer, {
      type: 'application/pdf',
      disposition: `attachment; filename="${filename}"`,
    });
  }

  // ---- RFQs & Quotations ----

  @Post('requests/:id/rfqs')
  createRfq(
    @Param('id') procurementRequestId: string,

    @CurrentUser() user: JwtPayload,

    @Body() dto: CreateRfqDto,
  ) {
    return this.procurementService.createRfq(
      procurementRequestId,
      user.sub,
      dto,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('requests/:id/rfqs')
  getRfqsForRequest(
    @Param('id') procurementRequestId: string,
  ) {
    return this.procurementService.getRfqsForRequest(
      procurementRequestId,
    );
  }

  @Patch('rfqs/:id/status')
  updateRfqStatus(
    @Param('id') id: string,

    @Body() dto: UpdateRfqStatusDto,
  ) {
    return this.procurementService.updateRfqStatus(
      id,
      dto,
    );
  }

  // ---- Quotations database (the "materials priced so far" list —
  // standalone or RFQ-linked) ----

  @Post('quotations')
  createQuotation(
    @Param('projectId') projectId: string,

    @Body() dto: CreateQuotationDto,
  ) {
    return this.procurementService.createQuotation(
      projectId,
      dto,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('quotations')
  getQuotations(
    @Param('projectId') projectId: string,
  ) {
    return this.procurementService.getQuotations(
      projectId,
    );
  }

  @Post('quotations/extract-pdf')
  @UseInterceptors(pdfExtractInterceptor)
  extractQuotationPdf(
    @UploadedFile()
    file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException(
        'A PDF file is required',
      );
    }

    return this.procurementService.extractQuotationPdf(
      file.buffer,
    );
  }

  @Patch('quotations/:id')
  updateQuotation(
    @Param('id') id: string,

    @Body() dto: UpdateQuotationDto,
  ) {
    return this.procurementService.updateQuotation(
      id,
      dto,
    );
  }

  @Post('quotations/:id/files')
  @UseInterceptors(procurementFileInterceptor)
  uploadQuotationFile(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile()
    file: Express.Multer.File,

    @Body() dto: UploadDocumentFileDto,
  ) {
    return this.documentFilesService.upload(
      'quotationId',
      id,
      user.sub,
      dto.purpose,
      file,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('quotations/:id/files')
  getQuotationFiles(@Param('id') id: string) {
    return this.documentFilesService.list(
      'quotationId',
      id,
    );
  }

  @Post('quotations/:id/select')
  selectQuotation(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,

    @Body() dto: SelectQuotationDto,
  ) {
    return this.procurementService.selectQuotation(
      id,
      user.sub,
      dto,
    );
  }

  // ---- Purchase Orders ----

  @Post('purchase-orders')
  createPurchaseOrder(
    @Param('projectId') projectId: string,

    @CurrentUser() user: JwtPayload,

    @Body() dto: CreatePurchaseOrderDto,
  ) {
    return this.procurementService.createPurchaseOrder(
      projectId,
      user.sub,
      dto,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('purchase-orders')
  getPurchaseOrders(
    @Param('projectId') projectId: string,
  ) {
    return this.procurementService.getPurchaseOrders(
      projectId,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('purchase-orders/:id')
  getPurchaseOrderDetail(
    @Param('id') id: string,
  ) {
    return this.procurementService.getPurchaseOrderDetail(
      id,
    );
  }

  @Patch('purchase-orders/:id')
  updatePurchaseOrder(
    @Param('id') id: string,

    @Body() dto: UpdatePurchaseOrderDto,
  ) {
    return this.procurementService.updatePurchaseOrder(
      id,
      dto,
    );
  }

  @Patch('purchase-orders/:id/status')
  updatePurchaseOrderStatus(
    @Param('id') id: string,

    @Body() dto: UpdatePurchaseOrderStatusDto,
  ) {
    return this.procurementService.updatePurchaseOrderStatus(
      id,
      dto,
    );
  }

  @Post('purchase-orders/:id/files')
  @UseInterceptors(procurementFileInterceptor)
  uploadPurchaseOrderFile(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile()
    file: Express.Multer.File,

    @Body() dto: UploadDocumentFileDto,
  ) {
    return this.documentFilesService.upload(
      'purchaseOrderId',
      id,
      user.sub,
      dto.purpose,
      file,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('purchase-orders/:id/files')
  getPurchaseOrderFiles(
    @Param('id') id: string,
  ) {
    return this.documentFilesService.list(
      'purchaseOrderId',
      id,
    );
  }

  // ---- Register ----

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('register')
  getProcurementRegister(
    @Param('projectId') projectId: string,
  ) {
    return this.procurementService.getProcurementRegister(
      projectId,
    );
  }
}
