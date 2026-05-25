import { Module } from '@nestjs/common';

import { PrismaModule } from '../../prisma/prisma.module';

import { ContractDocumentsController } from './controllers/contract-documents.controller';

import { ContractDocumentsService } from './services/contract-documents.service';

@Module({
  imports: [PrismaModule],

  controllers: [ContractDocumentsController],

  providers: [ContractDocumentsService],
})
export class ContractDocumentsModule {}