import { Module } from '@nestjs/common';

import { PrismaModule } from '../../prisma/prisma.module';

import { DocumentFilesModule } from '../document-files/document-files.module';

import { SuppliersController } from './controllers/suppliers.controller';

import { SuppliersService } from './services/suppliers.service';

@Module({
  imports: [PrismaModule, DocumentFilesModule],

  controllers: [SuppliersController],

  providers: [SuppliersService],

  exports: [SuppliersService],
})
export class SuppliersModule {}
