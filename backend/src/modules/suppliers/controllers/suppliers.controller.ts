import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';

import { diskStorage } from 'multer';

import { extname } from 'path';

import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

import { CurrentUser } from '../../auth/decorators/current-user.decorator';

import { JwtPayload } from '../../auth/types/jwt-payload.type';

import { DocumentFilesService } from '../../document-files/services/document-files.service';

import { UploadDocumentFileDto } from '../../document-files/dto/upload-document-file.dto';

import { CreateSupplierDto } from '../dto/create-supplier.dto';

import { UpdateSupplierDto } from '../dto/update-supplier.dto';

import { SuppliersService } from '../services/suppliers.service';

const supplierFileInterceptor = FileInterceptor(
  'file',
  {
    storage: diskStorage({
      destination: './uploads/suppliers',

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
  },
);

@UseGuards(JwtAuthGuard)
@Controller('suppliers')
export class SuppliersController {
  constructor(
    private readonly suppliersService: SuppliersService,

    private readonly documentFilesService: DocumentFilesService,
  ) {}

  @Post()
  create(@Body() dto: CreateSupplierDto) {
    return this.suppliersService.create(dto);
  }

  @Get()
  findAll(
    @Query('includeInactive')
    includeInactive?: string,
  ) {
    return this.suppliersService.findAll(
      includeInactive === 'true',
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.suppliersService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,

    @Body() dto: UpdateSupplierDto,
  ) {
    return this.suppliersService.update(
      id,
      dto,
    );
  }

  // ---- Supplier documents (commercial registration,
  // certificates, quotations they've sent, signed POs, etc.) ----

  @Post(':id/files')
  @UseInterceptors(supplierFileInterceptor)
  uploadFile(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile()
    file: Express.Multer.File,

    @Body() dto: UploadDocumentFileDto,
  ) {
    return this.documentFilesService.upload(
      'supplierId',
      id,
      user.sub,
      dto.purpose,
      file,
      dto.supplierDocumentType,
    );
  }

  @Get(':id/files')
  getFiles(@Param('id') id: string) {
    return this.documentFilesService.list(
      'supplierId',
      id,
    );
  }
}
