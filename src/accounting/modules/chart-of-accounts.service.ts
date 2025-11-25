// src/accounting/modules/chart-of-accounts.service.ts
import { Injectable } from '@nestjs/common';

export interface Account {
  id: string;
  name: string;
  type: 'asset' | 'liability' | 'equity' | 'income' | 'expense';
  code: string;
  parent_code?: string;
  currency: string;
  balance: number;
  opening_balance: number;
  company_id: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateAccountDto {
  name: string;
  type: 'asset' | 'liability' | 'equity' | 'income' | 'expense';
  code: string;
  parent_code?: string;
  currency: string;
  opening_balance: number;
  company_id: string;
}

@Injectable()
export class ChartOfAccountsService {
  private accounts: Account[] = []; // استبدل هذا بقاعدة بيانات حقيقية

  // الدوال الحالية
  getDefaultAccounts() {
    return this.accounts.filter(account => account.is_active);
  }

  getAccountsByType(type: 'asset' | 'liability' | 'equity' | 'income' | 'expense') {
    return this.accounts.filter(account => account.type === type && account.is_active);
  }

  // الدوال الجديدة المطلوبة
  async createAccount(createAccountDto: CreateAccountDto): Promise<Account> {
    const newAccount: Account = {
      id: Date.now().toString(),
      name: createAccountDto.name,
      type: createAccountDto.type,
      code: createAccountDto.code,
      parent_code: createAccountDto.parent_code,
      currency: createAccountDto.currency,
      balance: createAccountDto.opening_balance,
      opening_balance: createAccountDto.opening_balance,
      company_id: createAccountDto.company_id,
      is_active: true,
      created_at: new Date(),
      updated_at: new Date(),
    };

    this.accounts.push(newAccount);
    return newAccount;
  }

  async updateAccountBalance(
    code: string, 
    newBalance: number, 
    currency: string, 
    company_id: string
  ): Promise<Account> {
    const account = this.accounts.find(
      acc => acc.code === code && acc.company_id === company_id
    );
    
    if (!account) {
      throw new Error('الحساب غير موجود');
    }

    account.balance = newBalance;
    account.updated_at = new Date();
    
    return account;
  }

  async getAccountByCode(code: string, company_id: string): Promise<Account> {
    const account = this.accounts.find(
      acc => acc.code === code && acc.company_id === company_id && acc.is_active
    );
    
    if (!account) {
      throw new Error('الحساب غير موجود');
    }
    
    return account;
  }

  async getAccountsByCompany(company_id: string): Promise<Account[]> {
    return this.accounts.filter(
      account => account.company_id === company_id && account.is_active
    );
  }

  async getAccountTransactions(
    accountCode: string, 
    company_id: string, 
    startDate?: Date, 
    endDate?: Date
  ) {
    // هذه دالة تجريبية - تحتاج للتكامل مع نظام القيود اليومية
    return {
      accountCode,
      transactions: [],
      totalDebit: 0,
      totalCredit: 0,
      period: { startDate, endDate }
    };
  }
}