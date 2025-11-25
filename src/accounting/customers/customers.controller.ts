// src/accounting/customers/customers.controller.ts
import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { AccountingService } from '../accounting.service';

@Controller('customers')
export class CustomersController {
  constructor(private readonly accountingService: AccountingService) {}

  @Post()
  async createCustomer(@Body() createCustomerDto: any) {
    return this.accountingService.createCustomerAccount(createCustomerDto);
  }

  @Get(':accountCode/transactions')
  async getCustomerTransactions(
    @Param('accountCode') accountCode: string,
    @Query('company_id') company_id: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    return this.accountingService.getCustomerTransactions({
      accountCode,
      company_id,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    });
  }

  @Get('test')
  async test() {
    return { message: 'واجهة العملاء تعمل بنجاح!' };
  }
}