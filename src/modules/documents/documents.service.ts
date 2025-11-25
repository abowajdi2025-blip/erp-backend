// src/modules/documents/documents.service.ts
import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { writeFile, mkdir, unlink } from 'fs/promises';
import { join, extname, dirname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { createHash } from 'crypto';
import { 
  DocumentCategory, 
  AccessLevel, 
  StorageType, 
  UploadDocumentOptions, 
  DocumentFilters 
} from '../../types/document.types';

// تعريف Multer File يدويًا
interface MulterFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
  destination?: string;
  filename?: string;
  path?: string;
}

@Injectable()
export class DocumentsService {
  private readonly uploadBasePath = join(process.cwd(), 'uploads');
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
    this.ensureUploadDirectory();
  }

  private async ensureUploadDirectory() {
    try {
      await mkdir(this.uploadBasePath, { recursive: true });
    } catch (error) {
      console.error('Error creating upload directory:', error);
    }
  }

  async uploadDocument(
    file: MulterFile,
    companyId: string,
    uploadedBy: string,
    category: DocumentCategory,
    options?: UploadDocumentOptions
  ) {
    // التحقق من حجم الملف (25MB كحد أقصى)
    const maxSize = 25 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new BadRequestException('حجم الملف كبير جداً (الحد الأقصى 25MB)');
    }

    // التحقق من أنواع الملفات المسموحة
    const allowedMimeTypes = [
      'application/pdf',
      'image/jpeg', 'image/png', 'image/gif',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/csv',
      'application/zip'
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException('نوع الملف غير مسموح به');
    }

    try {
      // إنشاء hash للملف
      const fileHash = createHash('sha256').update(file.buffer).digest('hex');
      
      // إنشاء مسار فريد للملف
      const fileExtension = extname(file.originalname);
      const uniqueFilename = `${uuidv4()}${fileExtension}`;
      const filePath = join('companies', companyId, 'documents', uniqueFilename);
      const fullPath = join(this.uploadBasePath, filePath);

      // إنشاء المجلدات إذا لم تكن موجودة
      await mkdir(dirname(fullPath), { recursive: true });

      // حفظ الملف في نظام الملفات
      await writeFile(fullPath, file.buffer);

      // حفظ البيانات في قاعدة البيانات
      const document = await this.prisma.document.create({
        data: {
          company_id: companyId,
          customer_id: options?.customerId,
          invoice_id: options?.invoiceId,
          journal_entry_id: options?.journalEntryId,
          uploaded_by: uploadedBy,
          file_name: file.originalname,
          file_size: file.size,
          mime_type: file.mimetype,
          file_extension: fileExtension.replace('.', ''),
          file_path: filePath,
          storage_type: StorageType.LOCAL,
          category: category,
          description: options?.description,
          tags: options?.tags ? options.tags.join(',') : '',
          access_level: options?.accessLevel || AccessLevel.PRIVATE,
          file_hash: fileHash,
        },
        include: {
          customer: {
            select: { name_ar: true, name_en: true }
          },
          invoice: {
            select: { invoice_number: true, amount: true }
          },
          uploaded_by_user: {
            select: { full_name: true, email: true }
          }
        }
      });

      return document;
    } catch (error) {
      console.error('Error uploading document:', error);
      throw new BadRequestException('فشل في رفع الملف');
    }
  }

  async getDocumentFilePath(documentId: string, userId: string) {
    const document = await this.prisma.document.findFirst({
      where: { id: documentId },
      include: { 
        company: true,
        uploaded_by_user: true
      },
    });

    if (!document) {
      throw new NotFoundException('الملف غير موجود');
    }

    // التحقق من الصلاحيات
    await this.checkDocumentAccess(document, userId);

    // تحديث وقت آخر وصول
    await this.prisma.document.update({
      where: { id: documentId },
      data: { last_accessed_at: new Date() },
    });

    return join(this.uploadBasePath, document.file_path);
  }

  async deleteDocument(documentId: string, userId: string) {
    const document = await this.prisma.document.findFirst({
      where: { id: documentId },
    });

    if (!document) {
      throw new NotFoundException('الملف غير موجود');
    }

    // حذف الملف من نظام الملفات
    const fullPath = join(this.uploadBasePath, document.file_path);
    try {
      await unlink(fullPath);
    } catch (error) {
      console.error('Error deleting file:', error);
    }

    // حذف السجل من قاعدة البيانات
    await this.prisma.document.delete({
      where: { id: documentId },
    });

    return { message: 'تم حذف الملف بنجاح' };
  }

  private async checkDocumentAccess(document: any, userId: string) {
    // التحقق من أن المستخدم ينتمي للشركة
    const user = await this.prisma.user.findFirst({
      where: { 
        id: userId, 
        company_id: document.company_id,
        is_active: true
      },
    });

    if (!user) {
      throw new NotFoundException('غير مصرح بالوصول إلى هذا الملف');
    }

    // منطق إضافي للتحقق من الصلاحيات حسب access_level
    if (document.access_level === AccessLevel.PRIVATE && 
        document.uploaded_by !== userId) {
      throw new NotFoundException('غير مصرح بالوصول إلى هذا الملف');
    }

    return true;
  }

  async getCompanyDocuments(companyId: string, filters?: DocumentFilters) {
    const where: any = { company_id: companyId };

    if (filters?.category) where.category = filters.category;
    if (filters?.customerId) where.customer_id = filters.customerId;
    if (filters?.invoiceId) where.invoice_id = filters.invoiceId;

    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const skip = (page - 1) * limit;

    const [documents, total] = await Promise.all([
      this.prisma.document.findMany({
        where,
        include: {
          customer: {
            select: { name_ar: true, name_en: true }
          },
          invoice: {
            select: { invoice_number: true, amount: true }
          },
          uploaded_by_user: {
            select: { full_name: true }
          }
        },
        orderBy: { uploaded_at: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.document.count({ where })
    ]);

    return {
      documents,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async getDocumentInfo(documentId: string, userId: string) {
    const document = await this.prisma.document.findFirst({
      where: { id: documentId },
      include: {
        customer: {
          select: { name_ar: true, name_en: true, tax_number: true }
        },
        invoice: {
          select: { invoice_number: true, amount: true, currency: true }
        },
        journal_entry: {
          select: { entry_number: true, description: true }
        },
        uploaded_by_user: {
          select: { full_name: true, email: true }
        },
        company: {
          select: { name_ar: true, name_en: true }
        }
      },
    });

    if (!document) {
      throw new NotFoundException('الملف غير موجود');
    }

    await this.checkDocumentAccess(document, userId);

    return document;
  }
}