import {
  Controller,
  Delete,
  Param,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

import { DocumentFilesService } from '../services/document-files.service';

// A single shared delete route for every document file, regardless
// of which document type it belongs to — the file id is globally
// unique so there is no need to duplicate this per parent type.
@UseGuards(JwtAuthGuard)
@Controller('document-files')
export class DocumentFilesController {
  constructor(
    private readonly documentFilesService: DocumentFilesService,
  ) {}

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.documentFilesService.remove(id);
  }
}
