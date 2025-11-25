// src/types/document.types.ts
export enum DocumentCategory {
  FINANCIAL_STATEMENTS = 'FINANCIAL_STATEMENTS',
  TAX_DOCUMENTS = 'TAX_DOCUMENTS',
  INVOICES = 'INVOICES',
  CONTRACTS = 'CONTRACTS',
  LICENSES = 'LICENSES',
  IDENTIFICATION = 'IDENTIFICATION',
  BANK_DOCUMENTS = 'BANK_DOCUMENTS',
  LEGAL_DOCUMENTS = 'LEGAL_DOCUMENTS',
  AUDIT_REPORTS = 'AUDIT_REPORTS',
  RECEIPTS = 'RECEIPTS',
  PAYMENT_PROOFS = 'PAYMENT_PROOFS',
  OTHER = 'OTHER'
}

export enum AccessLevel {
  PUBLIC = 'PUBLIC',
  INTERNAL = 'INTERNAL',
  CONFIDENTIAL = 'CONFIDENTIAL',
  PRIVATE = 'PRIVATE'
}

export enum StorageType {
  LOCAL = 'LOCAL',
  S3 = 'S3',
  AZURE = 'AZURE',
  GOOGLE_CLOUD = 'GOOGLE_CLOUD'
}

export interface UploadDocumentOptions {
  customerId?: string;
  invoiceId?: string;
  journalEntryId?: string;
  description?: string;
  tags?: string[];
  accessLevel?: AccessLevel;
}

export interface DocumentFilters {
  category?: DocumentCategory;
  customerId?: string;
  invoiceId?: string;
  page?: number;
  limit?: number;
}