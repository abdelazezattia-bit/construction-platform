import { Module } from '@nestjs/common';

import { PrismaModule } from '../../prisma/prisma.module';

import { DocumentFilesModule } from '../document-files/document-files.module';

import { ShopDrawingsController } from './shop-drawings/controllers/shop-drawings.controller';

import { ShopDrawingsService } from './shop-drawings/services/shop-drawings.service';

import { WorkflowService } from './shop-drawings/services/workflow.service';

import { WorkflowTransactionService } from './shop-drawings/services/workflow-transaction.service';

import { RevisionFilesService } from './shop-drawings/services/revision-files.service';

import { ShopDrawingsRepository } from './shop-drawings/repositories/shop-drawings.repository';

import { RevisionsRepository } from './shop-drawings/repositories/revisions.repository';

import { RevisionFilesRepository } from './shop-drawings/repositories/revision-files.repository';

import { WorkflowRepository } from './shop-drawings/repositories/workflow.repository';

import { EngineeringDocsController } from './controllers/engineering-docs.controller';

import { EngineeringDocsService } from './services/engineering-docs.service';

@Module({
  imports: [PrismaModule, DocumentFilesModule],

  controllers: [
    ShopDrawingsController,

    EngineeringDocsController,
  ],

  providers: [
    ShopDrawingsService,

    WorkflowService,

    WorkflowTransactionService,

    RevisionFilesService,

    ShopDrawingsRepository,

    RevisionsRepository,

    RevisionFilesRepository,

    WorkflowRepository,

    EngineeringDocsService,
  ],

  exports: [
    ShopDrawingsService,

    WorkflowService,

    RevisionFilesService,
  ],
})
export class EngineeringModule {}