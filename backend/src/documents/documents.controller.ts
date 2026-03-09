import {
  Controller,
  Get,
  Patch,
  Post,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { UpdateLanguageDto } from './dto/update-language.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('documents')
@UseGuards(JwtAuthGuard)
export class DocumentsController {
  constructor(private documentsService: DocumentsService) { }

  @Get(':roomId')
  getDocument(
    @CurrentUser() user: { id: string },
    @Param('roomId') roomId: string,
  ) {
    return this.documentsService.getDocument(user.id, roomId);
  }

  @Patch(':roomId/language')
  updateLanguage(
    @CurrentUser() user: { id: string },
    @Param('roomId') roomId: string,
    @Body() dto: UpdateLanguageDto,
  ) {
    return this.documentsService.updateLanguage(user.id, roomId, dto);
  }

  @Get(':roomId/versions')
  getVersions(
    @CurrentUser() user: { id: string },
    @Param('roomId') roomId: string,
  ) {
    return this.documentsService.getVersions(user.id, roomId);
  }

  @Post(':roomId/versions/:versionId/restore')
  restoreVersion(
    @CurrentUser() user: { id: string },
    @Param('roomId') roomId: string,
    @Param('versionId') versionId: string,
  ) {
    return this.documentsService.restoreVersion(user.id, roomId, versionId);
  }
}
