// src/app.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common';
import { AppService } from './app.service';
import { AccountingService } from './accounting/accounting.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly accountingService: AccountingService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Post('test-invoice')
  async testInvoice() {
    try {
      const journalEntry = await this.accountingService.postInvoice({
        id: 'inv-001',
        amount: 1000,
        currency: 'USD',
        company_id: 'test-company',
      });
      
      return {
        message: '✅ Invoice posted successfully!',
        journalEntry,
      };
    } catch (error: unknown) {
      return {
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  @Post('test-payment')
  async testPayment() {
    try {
      const journalEntry = await this.accountingService.receivePayment({
        id: 'pay-001', 
        amount: 500,
        currency: 'USD',
        company_id: 'test-company',
      });
      
      return {
        message: '✅ Payment received successfully!',
        journalEntry,
      };
    } catch (error: unknown) {
      return {
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}