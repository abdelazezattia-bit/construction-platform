import { Module } from '@nestjs/common';

import { ConfigModule } from '@nestjs/config';

import { PrismaModule } from './prisma/prisma.module';

import { AuthModule } from './modules/auth/auth.module';

import { UsersModule } from './modules/users/users.module';

import { ProjectsModule } from './modules/projects/projects.module';

import { ContractDocumentsModule } from './modules/contract-documents/contract-documents.module';

import { TasksModule } from './modules/tasks/tasks.module';

import { NotificationsModule } from './modules/notifications/notifications.module';

import { EngineeringModule } from './modules/engineering/engineering.module';

import { DocumentFilesModule } from './modules/document-files/document-files.module';

import { QaqcModule } from './modules/qaqc/qaqc.module';

import { SuppliersModule } from './modules/suppliers/suppliers.module';

import { ProcurementModule } from './modules/procurement/procurement.module';

import { ProjectControlsModule } from './modules/project-controls/project-controls.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    PrismaModule,

    AuthModule,

    UsersModule,

    ProjectsModule,

    ContractDocumentsModule,

    TasksModule,

    NotificationsModule,

    EngineeringModule,

    DocumentFilesModule,

    QaqcModule,

    SuppliersModule,

    ProcurementModule,

    ProjectControlsModule,
  ],
})
export class AppModule {}