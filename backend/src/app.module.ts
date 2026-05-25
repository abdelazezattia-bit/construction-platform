import { Module } from '@nestjs/common';

import { ConfigModule } from '@nestjs/config';

import { AuthModule } from './modules/auth/auth.module';

import { UsersModule } from './modules/users/users.module';

import { ProjectsModule } from './modules/projects/projects.module';

import { ContractDocumentsModule } from './modules/contract-documents/contract-documents.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    AuthModule,

    UsersModule,

    ProjectsModule,

    ContractDocumentsModule,
  ],
})
export class AppModule {}