import { Injectable } from '@nestjs/common';
import { ChartOfAccountsService } from '../modules/chart-of-accounts.service';

export interface AccountingEvent {
  type: 'INVOICE_POSTED' | 'PAYMENT_RECEIVED' | 'JOURNAL_ENTRY' | 'SUPPLIER_INVOICE_RECEIVED' | 'SUPPLIER_INVOICE_PAID';
  entity_id: string;
  amount: number;
  currency: string;
  exchange_rate: number;
  effective_date: Date;
  company_id: string;
}

export interface JournalEntry {
  id: string;
  entry_number: string;
  entry_date: Date;
  description: string;
  company_id: string;
  lines: JournalEntryLine[];
}

export interface JournalEntryLine {
  account_code: string;
  debit: number;
  credit: number;
  description: string;
}

@Injectable()
export class AccountingEngine {
  constructor(private readonly chartOfAccounts: ChartOfAccountsService) {}

  async processEvent(event: AccountingEvent): Promise<JournalEntry> {
    console.log('Processing accounting event:', event);
    
    switch (event.type) {
      case 'INVOICE_POSTED':
        return this.processInvoicePosted(event);
      case 'PAYMENT_RECEIVED':
        return this.processPaymentReceived(event);
      case 'SUPPLIER_INVOICE_RECEIVED':
        return this.processSupplierInvoiceReceived(event);
      case 'SUPPLIER_INVOICE_PAID':
        return this.processSupplierInvoicePaid(event);
      default:
        throw new Error(`Unsupported event type: ${event.type}`);
    }
  }

  private processInvoicePosted(event: AccountingEvent): JournalEntry {
    const journalEntry: JournalEntry = {
      id: 'temp-' + Date.now(),
      entry_number: `JE-${Date.now()}`,
      entry_date: event.effective_date,
      description: `Invoice Posted - ${event.entity_id}`,
      company_id: event.company_id,
      lines: [
        {
          account_code: '102',
          debit: event.amount,
          credit: 0,
          description: 'Invoice receivable'
        },
        {
          account_code: '401',
          debit: 0,
          credit: event.amount,
          description: 'Revenue from sales'
        }
      ]
    };
    return journalEntry;
  }

  private processPaymentReceived(event: AccountingEvent): JournalEntry {
    const journalEntry: JournalEntry = {
      id: 'temp-' + Date.now(),
      entry_number: `JE-${Date.now()}`,
      entry_date: event.effective_date,
      description: `Payment Received - ${event.entity_id}`,
      company_id: event.company_id,
      lines: [
        {
          account_code: '101',
          debit: event.amount,
          credit: 0,
          description: 'Cash receipt'
        },
        {
          account_code: '102',
          debit: 0,
          credit: event.amount,
          description: 'Reduce receivable'
        }
      ]
    };
    return journalEntry;
  }

  private processSupplierInvoiceReceived(event: AccountingEvent): JournalEntry {
    const journalEntry: JournalEntry = {
      id: 'temp-' + Date.now(),
      entry_number: `JE-${Date.now()}`,
      entry_date: event.effective_date,
      description: `Supplier Invoice Received - ${event.entity_id}`,
      company_id: event.company_id,
      lines: [
        {
          account_code: '501',
          debit: event.amount,
          credit: 0,
          description: 'Expenses/Inventory from supplier'
        },
        {
          account_code: '201',
          debit: 0,
          credit: event.amount,
          description: 'Accounts payable to supplier'
        }
      ]
    };
    return journalEntry;
  }

  private processSupplierInvoicePaid(event: AccountingEvent): JournalEntry {
    const journalEntry: JournalEntry = {
      id: 'temp-' + Date.now(),
      entry_number: `JE-${Date.now()}`,
      entry_date: event.effective_date,
      description: `Supplier Invoice Paid - ${event.entity_id}`,
      company_id: event.company_id,
      lines: [
        {
          account_code: '201',
          debit: event.amount,
          credit: 0,
          description: 'Reduce accounts payable'
        },
        {
          account_code: '101',
          debit: 0,
          credit: event.amount,
          description: 'Cash payment to supplier'
        }
      ]
    };
    return journalEntry;
  }
}