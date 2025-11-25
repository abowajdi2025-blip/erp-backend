import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { SuppliersService } from './suppliers.service';

@Controller('suppliers')
export class SuppliersController {
  constructor(private readonly suppliersService: SuppliersService) {}

  @Post()
  createSupplier(@Body() supplierData: any) {
    return this.suppliersService.createSupplier({
      ...supplierData,
      company_id: 'test-company',
    });
  }

  @Post('invoices')
  createSupplierInvoice(@Body() invoiceData: any) {
    return this.suppliersService.createSupplierInvoice({
      ...invoiceData,
      company_id: 'test-company',
    });
  }

  @Post('invoices/:id/receive')
  receiveSupplierInvoice(@Param('id') id: string) {
    return this.suppliersService.receiveSupplierInvoice(id);
  }

  @Post('invoices/:id/pay')
  paySupplierInvoice(@Param('id') id: string) {
    return this.suppliersService.paySupplierInvoice(id); // تم التصحيح من paysSupplierInvoice إلى paySupplierInvoice
  }

  @Get()
  getSuppliers() {
    return this.suppliersService.getSuppliers();
  }

  @Get('invoices')
  getSupplierInvoices() {
    return this.suppliersService.getSupplierInvoices();
  }
}