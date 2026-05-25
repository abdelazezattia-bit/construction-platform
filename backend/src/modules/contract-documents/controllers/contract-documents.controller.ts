import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

import { CurrentUser } from '../../auth/decorators/current-user.decorator';

import { JwtPayload } from '../../auth/types/jwt-payload.type';

import { CreateContractDocumentDto } from '../dto/create-contract-document.dto';

import { ContractDocumentsService } from '../services/contract-documents.service';

@UseGuards(JwtAuthGuard)
@Controller('projects/:projectId/contract-documents')
export class ContractDocumentsController {
  constructor(
    private readonly contractDocumentsService: ContractDocumentsService,
  ) {}

  @Post()
  create(
    @Param('projectId') projectId: string,

    @CurrentUser() user: JwtPayload,

    @Body()
    createContractDocumentDto: CreateContractDocumentDto,
  ) {
    return this.contractDocumentsService.create(
      projectId,

      user.sub,

      createContractDocumentDto,
    );
  }

  @Get()
  findAll(@Param('projectId') projectId: string) {
    return this.contractDocumentsService.getProjectDocuments(
      projectId,
    );
  }
}