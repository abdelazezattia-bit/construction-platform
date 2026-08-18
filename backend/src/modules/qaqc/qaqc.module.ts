import { Module } from '@nestjs/common';

import { PrismaModule } from '../../prisma/prisma.module';

import { DocumentFilesModule } from '../document-files/document-files.module';

import { QaqcController } from './controllers/qaqc.controller';

import { QaqcService } from './services/qaqc.service';

@Module({
  imports: [PrismaModule, DocumentFilesModule],

  controllers: [QaqcController],

  providers: [QaqcService],
})
export class QaqcModule {}
