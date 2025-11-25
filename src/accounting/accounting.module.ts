// src/accounting/accounting.module.ts
import { Module } from '@nestjs/common';
import { AccountingService } from './accounting.service';
import { AccountingEngine } from './engine/accounting.engine';
import { ChartOfAccountsService } from './modules/chart-of-accounts.service';

@Module({
  providers: [AccountingService, AccountingEngine, ChartOfAccountsService],
  exports: [AccountingService, AccountingEngine, ChartOfAccountsService],
})
export class AccountingModule {}