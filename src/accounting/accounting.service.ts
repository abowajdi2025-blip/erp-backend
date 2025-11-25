// src/accounting/accounting.service.ts - تحديث بالإضافات الجديدة
import { Injectable } from '@nestjs/common';
import { AccountingEngine, AccountingEvent, JournalEntry } from './engine/accounting.engine';
import { ChartOfAccountsService } from './modules/chart-of-accounts.service';

@Injectable()
export class AccountingService {
  constructor(
    private readonly accountingEngine: AccountingEngine,
    private readonly chartOfAccounts: ChartOfAccountsService,
  ) {}

  // === الدوال الحالية (التي أرسلتها) ===
  async postInvoice(invoiceData: {
    id: string;
    amount: number;
    currency: string;
    company_id: string;
  }): Promise<JournalEntry> {
    const event: AccountingEvent = {
      type: 'INVOICE_POSTED',
      entity_id: invoiceData.id,
      amount: invoiceData.amount,
      currency: invoiceData.currency,
      exchange_rate: 1,
      effective_date: new Date(),
      company_id: invoiceData.company_id,
    };

    return this.accountingEngine.processEvent(event);
  }

  async receivePayment(paymentData: {
    id: string;
    amount: number;
    currency: string;
    company_id: string;
  }): Promise<JournalEntry> {
    const event: AccountingEvent = {
      type: 'PAYMENT_RECEIVED',
      entity_id: paymentData.id,
      amount: paymentData.amount,
      currency: paymentData.currency,
      exchange_rate: 1,
      effective_date: new Date(),
      company_id: paymentData.company_id,
    };

    return this.accountingEngine.processEvent(event);
  }

  async postSupplierInvoice(invoiceData: {
    id: string;
    amount: number;
    currency: string;
    company_id: string;
  }): Promise<JournalEntry> {
    const event: AccountingEvent = {
      type: 'SUPPLIER_INVOICE_RECEIVED',
      entity_id: invoiceData.id,
      amount: invoiceData.amount,
      currency: invoiceData.currency,
      exchange_rate: 1,
      effective_date: new Date(),
      company_id: invoiceData.company_id,
    };

    return this.accountingEngine.processEvent(event);
  }

  async paySupplierInvoice(paymentData: {
    id: string;
    amount: number;
    currency: string;
    company_id: string;
  }): Promise<JournalEntry> {
    const event: AccountingEvent = {
      type: 'SUPPLIER_INVOICE_PAID',
      entity_id: paymentData.id,
      amount: paymentData.amount,
      currency: paymentData.currency,
      exchange_rate: 1,
      effective_date: new Date(),
      company_id: paymentData.company_id,
    };

    return this.accountingEngine.processEvent(event);
  }

  // === الدوال الجديدة لإدارة الحسابات ===
  
  async createAccount(accountData: {
    name: string;
    type: 'asset' | 'liability' | 'equity' | 'income' | 'expense';
    code: string;
    parentCode?: string;
    currency: string;
    openingBalance?: number;
    company_id: string;
  }) {
    return this.chartOfAccounts.createAccount({
      name: accountData.name,
      type: accountData.type,
      code: accountData.code,
      parent_code: accountData.parentCode,
      currency: accountData.currency,
      opening_balance: accountData.openingBalance || 0,
      company_id: accountData.company_id,
    });
  }

  async updateAccountBalance(accountData: {
    code: string;
    newBalance: number;
    currency: string;
    company_id: string;
  }) {
    return this.chartOfAccounts.updateAccountBalance(
      accountData.code,
      accountData.newBalance,
      accountData.currency,
      accountData.company_id
    );
  }

  async getAccountDetails(accountData: {
    code: string;
    company_id: string;
  }) {
    return this.chartOfAccounts.getAccountByCode(
      accountData.code,
      accountData.company_id
    );
  }

  async listAccounts(company_id: string) {
    return this.chartOfAccounts.getAccountsByCompany(company_id);
  }

  // === الدوال الجديدة لإدارة العملاء ===
  
  async createCustomerAccount(customerData: {
    name: string;
    email?: string;
    phone?: string;
    taxNumber?: string;
    creditLimit: number;
    openingBalance: number;
    currency: string;
    company_id: string;
  }) {
    // إنشاء حساب عميل في دليل الحسابات
    const customerAccount = await this.chartOfAccounts.createAccount({
      name: `عميل - ${customerData.name}`,
      type: 'asset', // حسابات العملاء تعتبر أصول
      code: this.generateCustomerAccountCode(),
      currency: customerData.currency,
      opening_balance: customerData.openingBalance,
      company_id: customerData.company_id,
    });

    // يمكنك هنا إضافة العميل إلى قاعدة بيانات العملاء المنفصلة
    return {
      account: customerAccount,
      customer: {
        name: customerData.name,
        email: customerData.email,
        phone: customerData.phone,
        taxNumber: customerData.taxNumber,
        creditLimit: customerData.creditLimit,
        accountCode: customerAccount.code,
      }
    };
  }

  async updateCustomerBalance(customerData: {
    accountCode: string;
    newBalance: number;
    currency: string;
    company_id: string;
  }) {
    return this.chartOfAccounts.updateAccountBalance(
      customerData.accountCode,
      customerData.newBalance,
      customerData.currency,
      customerData.company_id
    );
  }

  async getCustomerTransactions(customerData: {
    accountCode: string;
    company_id: string;
    startDate?: Date;
    endDate?: Date;
  }) {
    return this.chartOfAccounts.getAccountTransactions(
      customerData.accountCode,
      customerData.company_id,
      customerData.startDate,
      customerData.endDate
    );
  }

  // === دوال مساعدة ===
  
  private generateCustomerAccountCode(): string {
    return `110${Date.now().toString().slice(-6)}`; // 110 لأصول العملاء
  }

  // الدوال الحالية لـ Chart of Accounts
  getChartOfAccounts() {
    return this.chartOfAccounts.getDefaultAccounts();
  }

  getAccountsByType(type: string) {
    return this.chartOfAccounts.getAccountsByType(type as any);
  }

  // دالة جديدة للحصول على تقرير الحسابات
  async getAccountsReport(company_id: string) {
    const accounts = await this.chartOfAccounts.getAccountsByCompany(company_id);
    
    const report = {
      totalAssets: 0,
      totalLiabilities: 0,
      totalEquity: 0,
      totalIncome: 0,
      totalExpenses: 0,
      accountsByType: {}
    };

    accounts.forEach(account => {
      // حساب المجاميع حسب النوع
      if (account.type === 'asset') report.totalAssets += account.balance;
      if (account.type === 'liability') report.totalLiabilities += account.balance;
      if (account.type === 'equity') report.totalEquity += account.balance;
      if (account.type === 'income') report.totalIncome += account.balance;
      if (account.type === 'expense') report.totalExpenses += account.balance;

      // تجميع الحسابات حسب النوع
      if (!report.accountsByType[account.type]) {
        report.accountsByType[account.type] = [];
      }
      report.accountsByType[account.type].push(account);
    });

    return report;
  }
}