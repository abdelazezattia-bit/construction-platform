import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import { UserRole } from '@prisma/client';

import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

import { RolesGuard } from '../../auth/guards/roles.guard';

import { Roles } from '../../auth/decorators/roles.decorator';

import { CurrentUser } from '../../auth/decorators/current-user.decorator';

import { JwtPayload } from '../../auth/types/jwt-payload.type';

import { ProjectManagerOrAdminGuard } from '../guards/project-manager-or-admin.guard';

import { CreateProjectDto } from '../dto/create-project.dto';

import { UpdateProjectDto } from '../dto/update-project.dto';

import { AddProjectMemberDto } from '../dto/add-project-member.dto';

import { UpdateMemberRoleDto } from '../dto/update-member-role.dto';

import { ProjectsService } from '../services/projects.service';

@UseGuards(JwtAuthGuard)
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post()
  create(
    @Body() createProjectDto: CreateProjectDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.projectsService.create(
      createProjectDto,
      user.sub,
    );
  }

  @Get()
  findAll() {
    return this.projectsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.projectsService.findOne(id);
  }

  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Patch(':id')
  update(
    @Param('id') id: string,

    @Body() updateProjectDto: UpdateProjectDto,
  ) {
    return this.projectsService.update(
      id,
      updateProjectDto,
    );
  }

  @UseGuards(ProjectManagerOrAdminGuard)
  @Post(':id/members')
  addMember(
    @Param('id') projectId: string,

    @Body() addProjectMemberDto: AddProjectMemberDto,
  ) {
    return this.projectsService.addMember(
      projectId,
      addProjectMemberDto,
    );
  }

  @Get(':id/members')
  getMembers(@Param('id') projectId: string) {
    return this.projectsService.getProjectMembers(projectId);
  }

  @UseGuards(ProjectManagerOrAdminGuard)
  @Patch(':id/members/:userId')
  updateMemberRole(
    @Param('id') projectId: string,

    @Param('userId') userId: string,

    @Body() updateMemberRoleDto: UpdateMemberRoleDto,
  ) {
    return this.projectsService.updateMemberRole(
      projectId,
      userId,
      updateMemberRoleDto,
    );
  }

  @UseGuards(ProjectManagerOrAdminGuard)
  @Delete(':id/members/:userId')
  removeMember(
    @Param('id') projectId: string,

    @Param('userId') userId: string,
  ) {
    return this.projectsService.removeMember(
      projectId,
      userId,
    );
  }
}
