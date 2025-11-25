import { Injectable } from '@nestjs/common';
import { AccountingService } from '../accounting/accounting.service';

export interface Invoice {
  id: string;
  invoice_number: string;
  customer_name: string;
  amount: number;
  currency: string;
  issue_date: Date;
  due_date: Date;
  status: 'draft' | 'sent' | 'paid' | 'cancelled';
  company_id: string;
}

@Injectable()
export class InvoicesService {
  private invoices: Invoice[] = [];

  constructor(private accountingService: AccountingService) {}

  async createInvoice(invoiceData: Omit<Invoice, 'id' | 'status'>): Promise<Invoice> {
    const invoice: Invoice = {
      ...invoiceData,
      id: `inv-${Date.now()}`,
      status: 'draft',
    };

    this.invoices.push(invoice);
    return invoice;
  }

  async postInvoice(invoiceId: string): Promise<any> {
    const invoice = this.invoices.find(inv => inv.id === invoiceId);
    
    if (!invoice) {
      throw new Error('Invoice not found');
    }

    if (invoice.status !== 'draft') {
      throw new Error('Invoice already posted');
    }

    const journalEntry = await this.accountingService.postInvoice({
      id: invoice.id,
      amount: invoice.amount,
      currency: invoice.currency,
      company_id: invoice.company_id,
    });

    invoice.status = 'sent';

    return {
      invoice,
      journalEntry,
      message: '✅ Invoice posted successfully!'
    };
  }

  async receivePayment(invoiceId: string, paymentAmount: number): Promise<any> {
    const invoice = this.invoices.find(inv => inv.id === invoiceId);
    
    if (!invoice) {
      throw new Error('Invoice not found');
    }

    const journalEntry = await this.accountingService.receivePayment({
      id: `pay-${Date.now()}`,
      amount: paymentAmount,
      currency: invoice.currency,
      company_id: invoice.company_id,
    });

    if (paymentAmount >= invoice.amount) {
      invoice.status = 'paid';
    }

    return {
      invoice,
      journalEntry,
      message: '✅ Payment received successfully!'
    };
  }

  getInvoices(): Invoice[] {
    return this.invoices;
  }

  getInvoice(id: string): Invoice | undefined {
    return this.invoices.find(inv => inv.id === id);
  }
}