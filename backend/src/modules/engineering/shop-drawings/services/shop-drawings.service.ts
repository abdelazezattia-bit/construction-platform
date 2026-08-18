import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Discipline } from '@prisma/client';

import { ShopDrawingsRepository } from '../repositories/shop-drawings.repository';
import { RevisionsRepository } from '../repositories/revisions.repository';

@Injectable()
export class ShopDrawingsService {
  constructor(
    private readonly shopDrawingsRepository: ShopDrawingsRepository,

    private readonly revisionsRepository: RevisionsRepository,
  ) {}

  async getProjectDrawings(projectId: string) {
    return this.shopDrawingsRepository.findAllByProject(
      projectId,
    );
  }

  async getDrawingById(drawingId: string) {
    const drawing =
      await this.shopDrawingsRepository.findById(
        drawingId,
      );

    if (!drawing) {
      throw new NotFoundException(
        'Shop drawing not found',
      );
    }

    return drawing;
  }

  async createDrawing(data: {
    projectId: string;
    drawingNumber: string;
    title: string;
    discipline: Discipline;
    description?: string;
    createdById: string;
  }) {
    return this.shopDrawingsRepository.create(data);
  }

  async createInitialRevision(data: {
    drawingId: string;
    submittedById: string;
    revisionLabel: string;
  }) {
    const revisionSequence =
      await this.revisionsRepository.getNextRevisionSequence(
        data.drawingId,
      );

    const revision =
      await this.revisionsRepository.create({
        drawingId: data.drawingId,

        submittedById: data.submittedById,

        revisionLabel: data.revisionLabel,

        revisionSequence,
      });

    await this.revisionsRepository.markAllAsNotCurrent(
      data.drawingId,
    );

    await this.revisionsRepository.markAsCurrent(
      revision.id,
    );

    await this.shopDrawingsRepository.updateCurrentRevision(
      data.drawingId,
      revision.id,
    );

    return revision;
  }

  async softDeleteDrawing(drawingId: string) {
    return this.shopDrawingsRepository.softDelete(
      drawingId,
    );
  }
}