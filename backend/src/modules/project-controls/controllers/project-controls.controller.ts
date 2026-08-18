import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';

import { memoryStorage } from 'multer';

import { ProjectRole } from '@prisma/client';

import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

import { CurrentUser } from '../../auth/decorators/current-user.decorator';

import { JwtPayload } from '../../auth/types/jwt-payload.type';

import { ProjectMemberGuard } from '../../projects/guards/project-member.guard';

import { ProjectRolesGuard } from '../../projects/guards/project-roles.guard';

import {
  ALL_PROJECT_ROLES,
  ProjectRoles,
} from '../../projects/decorators/project-roles.decorator';

import { CreateMilestoneDto } from '../dto/create-milestone.dto';

import { UpdateMilestoneStatusDto } from '../dto/update-milestone-status.dto';

import { CreateBudgetLineDto } from '../dto/create-budget-line.dto';

import { UpdateBudgetLineDto } from '../dto/update-budget-line.dto';

import { CreateBoqItemDto } from '../dto/create-boq-item.dto';

import { UpdateBoqItemDto } from '../dto/update-boq-item.dto';

import { UpdateBoqProductivityDto } from '../dto/update-boq-productivity.dto';

import { ProjectControlsService } from '../services/project-controls.service';

// BOQ Excel imports are parsed in memory (never written to disk) —
// the file itself isn't a document we keep, just a one-time data
// source.
const excelUploadInterceptor = FileInterceptor(
  'file',
  {
    storage: memoryStorage(),

    limits: {
      fileSize: 10 * 1024 * 1024,
    },
  },
);

// Full edit access (planning, expenses, BOQ setup/import) belongs
// to the project manager, cost control and planner. Every GET
// route below re-opens itself to all project roles, and the BOQ
// productivity route carries its own, wider, override too — the
// technical office logs monthly executed quantities without
// needing full BOQ edit rights.
@UseGuards(
  JwtAuthGuard,
  ProjectMemberGuard,
  ProjectRolesGuard,
)
@ProjectRoles(
  ProjectRole.PROJECT_MANAGER,
  ProjectRole.COST_CONTROL,
  ProjectRole.PLANNER,
)
@Controller('projects/:projectId/project-controls')
export class ProjectControlsController {
  constructor(
    private readonly projectControlsService: ProjectControlsService,
  ) {}

  @Post('milestones')
  createMilestone(
    @Param('projectId') projectId: string,

    @CurrentUser() user: JwtPayload,

    @Body() dto: CreateMilestoneDto,
  ) {
    return this.projectControlsService.createMilestone(
      projectId,
      user.sub,
      dto,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('milestones')
  getMilestones(
    @Param('projectId') projectId: string,
  ) {
    return this.projectControlsService.getMilestones(
      projectId,
    );
  }

  @Patch('milestones/:id/status')
  updateMilestoneStatus(
    @Param('id') id: string,

    @Body() dto: UpdateMilestoneStatusDto,
  ) {
    return this.projectControlsService.updateMilestoneStatus(
      id,
      dto,
    );
  }

  @Delete('milestones/:id')
  removeMilestone(
    @Param('id') id: string,
  ) {
    return this.projectControlsService.removeMilestone(
      id,
    );
  }

  // Logging and maintaining expenses is the accountant/accounts
  // manager's actual job, day to day — give them full CRUD on this
  // one section without opening up milestones or BOQ editing too.
  @ProjectRoles(
    ProjectRole.PROJECT_MANAGER,
    ProjectRole.COST_CONTROL,
    ProjectRole.PLANNER,
    ProjectRole.ACCOUNTANT,
    ProjectRole.ACCOUNTS_MANAGER,
  )
  @Post('budget-lines')
  createBudgetLine(
    @Param('projectId') projectId: string,

    @CurrentUser() user: JwtPayload,

    @Body() dto: CreateBudgetLineDto,
  ) {
    return this.projectControlsService.createBudgetLine(
      projectId,
      user.sub,
      dto,
    );
  }

  @ProjectRoles(
    ProjectRole.PROJECT_MANAGER,
    ProjectRole.COST_CONTROL,
    ProjectRole.PLANNER,
    ProjectRole.ACCOUNTANT,
    ProjectRole.ACCOUNTS_MANAGER,
  )
  @Post('budget-lines/import')
  @UseInterceptors(excelUploadInterceptor)
  importBudgetLines(
    @Param('projectId') projectId: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile()
    file: Express.Multer.File,
  ) {
    return this.projectControlsService.importBudgetLinesFromExcel(
      projectId,
      user.sub,
      file.buffer,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('budget-lines')
  getBudgetLines(
    @Param('projectId') projectId: string,
  ) {
    return this.projectControlsService.getBudgetLines(
      projectId,
    );
  }

  @ProjectRoles(
    ProjectRole.PROJECT_MANAGER,
    ProjectRole.COST_CONTROL,
    ProjectRole.PLANNER,
    ProjectRole.ACCOUNTANT,
    ProjectRole.ACCOUNTS_MANAGER,
  )
  @Patch('budget-lines/:id')
  updateBudgetLine(
    @Param('id') id: string,

    @Body() dto: UpdateBudgetLineDto,
  ) {
    return this.projectControlsService.updateBudgetLine(
      id,
      dto,
    );
  }

  // Deleting an expense is kept one notch narrower than editing it
  // — the accounts manager can, the accountant entering day-to-day
  // expenses can't undo one unilaterally.
  @ProjectRoles(
    ProjectRole.PROJECT_MANAGER,
    ProjectRole.COST_CONTROL,
    ProjectRole.PLANNER,
    ProjectRole.ACCOUNTS_MANAGER,
  )
  @Delete('budget-lines/:id')
  removeBudgetLine(
    @Param('id') id: string,
  ) {
    return this.projectControlsService.removeBudgetLine(
      id,
    );
  }

  // ---- Bill of Quantities (BOQ) ----

  @Post('boq')
  createBoqItem(
    @Param('projectId') projectId: string,

    @CurrentUser() user: JwtPayload,

    @Body() dto: CreateBoqItemDto,
  ) {
    return this.projectControlsService.createBoqItem(
      projectId,
      user.sub,
      dto,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('boq')
  getBoqItems(
    @Param('projectId') projectId: string,
  ) {
    return this.projectControlsService.getBoqItems(
      projectId,
    );
  }

  @Patch('boq/:id')
  updateBoqItem(
    @Param('id') id: string,

    @Body() dto: UpdateBoqItemDto,
  ) {
    return this.projectControlsService.updateBoqItem(
      id,
      dto,
    );
  }

  // Logging this month's executed quantity is the technical
  // office's job, day to day — give them this one narrow route
  // without opening up the rest of BOQ editing.
  @ProjectRoles(
    ProjectRole.PROJECT_MANAGER,
    ProjectRole.COST_CONTROL,
    ProjectRole.PLANNER,
    ProjectRole.TECHNICAL_OFFICE,
  )
  @Patch('boq/:id/productivity')
  updateBoqProductivity(
    @Param('id') id: string,

    @Body() dto: UpdateBoqProductivityDto,
  ) {
    return this.projectControlsService.updateBoqProductivity(
      id,
      dto.executedQuantity,
    );
  }

  @Delete('boq/:id')
  removeBoqItem(@Param('id') id: string) {
    return this.projectControlsService.removeBoqItem(
      id,
    );
  }

  @Post('boq/import')
  @UseInterceptors(excelUploadInterceptor)
  importBoq(
    @Param('projectId') projectId: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile()
    file: Express.Multer.File,
  ) {
    return this.projectControlsService.importBoqFromExcel(
      projectId,
      user.sub,
      file.buffer,
    );
  }

  // ---- Financial Report ----

  // The consolidated $ report is the one genuinely sensitive view
  // here — kept to leadership and cost-facing roles rather than
  // opened to everyone like the rest of this controller.
  @ProjectRoles(
    ProjectRole.PROJECT_MANAGER,
    ProjectRole.COST_CONTROL,
    ProjectRole.PLANNER,
    ProjectRole.TECHNICAL_OFFICE,
    ProjectRole.ACCOUNTANT,
    ProjectRole.ACCOUNTS_MANAGER,
  )
  @Get('financial-report')
  getFinancialReport(
    @Param('projectId') projectId: string,
  ) {
    return this.projectControlsService.getFinancialReport(
      projectId,
    );
  }
}
