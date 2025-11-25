// src/invoices/invoices.controller.ts
import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { InvoicesService } from './invoices.service';

@Controller('invoices')
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Post()
  createInvoice(@Body() invoiceData: any) {
    return this.invoicesService.createInvoice({
      ...invoiceData,
      company_id: 'test-company',
    });
  }

  @Post(':id/post')
  postInvoice(@Param('id') id: string) {
    return this.invoicesService.postInvoice(id);
  }

  @Post(':id/payment')
  receivePayment(@Param('id') id: string, @Body() paymentData: any) {
    return this.invoicesService.receivePayment(id, paymentData.amount);
  }

  @Get()
  getInvoices() {
    return this.invoicesService.getInvoices();
  }

  @Get(':id')
  getInvoice(@Param('id') id: string) {
    return this.invoicesService.getInvoice(id);
  }
}