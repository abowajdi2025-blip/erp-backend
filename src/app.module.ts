import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AccountingModule } from './accounting/accounting.module';
import { AuthModule } from './auth/auth.module';
import { InvoicesModule } from './invoices/invoices.module';
import { SuppliersModule } from './suppliers/suppliers.module';
import { DocumentsModule } from './modules/documents/documents.module';

@Module({
  imports: [
    AccountingModule, 
    AuthModule, 
    InvoicesModule, 
    SuppliersModule,
    DocumentsModule // أضف هذا السطر
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}