// src/modules/documents/documents.controller.ts
import { Controller, Get, Post, Delete, Param, Body, Query, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DocumentsService } from './documents.service';

@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadDocument(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: any
  ) {
    return this.documentsService.uploadDocument(
      file,
      body.companyId,
      body.uploadedBy,
      body.category,
      body
    );
  }

  @Get()
  async getCompanyDocuments(
    @Query('companyId') companyId: string,
    @Query() filters: any
  ) {
    return this.documentsService.getCompanyDocuments(companyId, filters);
  }

  @Get(':id')
  async getDocumentInfo(@Param('id') id: string, @Query('userId') userId: string) {
    return this.documentsService.getDocumentInfo(id, userId);
  }

  @Delete(':id')
  async deleteDocument(@Param('id') id: string, @Query('userId') userId: string) {
    return this.documentsService.deleteDocument(id, userId);
  }
}