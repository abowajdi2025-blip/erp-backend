import { Injectable } from '@nestjs/common';
import { AccountingService } from '../accounting/accounting.service';

export interface Supplier {
  id: string;
  name: string;
  contact_email: string;
  phone: string;
  address: string;
  tax_number: string;
  company_id: string;
  is_active: boolean;
  created_at: Date;
}

export interface SupplierInvoice {
  id: string;
  supplier_id: string;
  invoice_number: string;
  amount: number;
  currency: string;
  issue_date: Date;
  due_date: Date;
  status: 'draft' | 'received' | 'paid' | 'cancelled';
  description: string;
  company_id: string;
}

@Injectable()
export class SuppliersService {
  private suppliers: Supplier[] = [];
  private supplierInvoices: SupplierInvoice[] = [];

  constructor(private accountingService: AccountingService) {}

  async createSupplier(supplierData: Omit<Supplier, 'id' | 'is_active' | 'created_at'>): Promise<Supplier> {
    const supplier: Supplier = {
      ...supplierData,
      id: `sup-${Date.now()}`,
      is_active: true,
      created_at: new Date(),
    };
    this.suppliers.push(supplier);
    return supplier;
  }

  async createSupplierInvoice(invoiceData: Omit<SupplierInvoice, 'id' | 'status'>): Promise<SupplierInvoice> {
    const invoice: SupplierInvoice = {
      ...invoiceData,
      id: `sup-inv-${Date.now()}`,
      status: 'draft',
    };
    this.supplierInvoices.push(invoice);
    return invoice;
  }

  async receiveSupplierInvoice(invoiceId: string): Promise<any> {
    const invoice = this.supplierInvoices.find(inv => inv.id === invoiceId);
    if (!invoice) throw new Error('Supplier invoice not found');
    if (invoice.status !== 'draft') throw new Error('Invoice already received');

    const journalEntry = await this.accountingService.postSupplierInvoice({
      id: invoice.id,
      amount: invoice.amount,
      currency: invoice.currency,
      company_id: invoice.company_id,
    });

    invoice.status = 'received';
    return { invoice, journalEntry, message: '✅ Supplier invoice received successfully!' };
  }

  async paySupplierInvoice(invoiceId: string): Promise<any> {
    const invoice = this.supplierInvoices.find(inv => inv.id === invoiceId);
    if (!invoice) throw new Error('Supplier invoice not found');
    if (invoice.status !== 'received') throw new Error('Invoice not received or already paid');

    const journalEntry = await this.accountingService.paySupplierInvoice({
      id: invoice.id,
      amount: invoice.amount,
      currency: invoice.currency,
      company_id: invoice.company_id,
    });

    invoice.status = 'paid';
    return { invoice, journalEntry, message: '✅ Supplier invoice paid successfully!' };
  }

  getSuppliers(): Supplier[] { return this.suppliers; }
  getSupplierInvoices(): SupplierInvoice[] { return this.supplierInvoices; }
}