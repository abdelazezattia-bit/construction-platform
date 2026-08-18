import { Module } from '@nestjs/common';

import { PrismaModule } from '../../prisma/prisma.module';

import { SuppliersModule } from '../suppliers/suppliers.module';

import { DocumentFilesModule } from '../document-files/document-files.module';

import { ProcurementController } from './controllers/procurement.controller';

import { ProcurementService } from './services/procurement.service';

@Module({
  imports: [
    PrismaModule,
    SuppliersModule,
    DocumentFilesModule,
  ],

  controllers: [ProcurementController],

  providers: [ProcurementService],
})
export class ProcurementModule {}
