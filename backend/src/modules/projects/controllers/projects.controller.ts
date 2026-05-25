import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

import { CreateProjectDto } from '../dto/create-project.dto';

import { AddProjectMemberDto } from '../dto/add-project-member.dto';

import { ProjectsService } from '../services/projects.service';

@UseGuards(JwtAuthGuard)
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  create(@Body() createProjectDto: CreateProjectDto) {
    return this.projectsService.create(createProjectDto);
  }

  @Get()
  findAll() {
    return this.projectsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.projectsService.findOne(id);
  }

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
}