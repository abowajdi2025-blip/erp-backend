// src/accounting/accounts/accounts.controller.ts
import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { AccountingService } from '../accounting.service';

@Controller('accounts')
export class AccountsController {
  constructor(private readonly accountingService: AccountingService) {}

  @Post()
  async createAccount(@Body() createAccountDto: any) {
    return this.accountingService.createAccount(createAccountDto);
  }

  @Get()
  async getAccounts(@Body() body: { company_id: string }) {
    return this.accountingService.listAccounts(body.company_id);
  }

  @Get(':code')
  async getAccount(
    @Param('code') code: string,
    @Body() body: { company_id: string }
  ) {
    return this.accountingService.getAccountDetails({
      code,
      company_id: body.company_id,
    });
  }
}