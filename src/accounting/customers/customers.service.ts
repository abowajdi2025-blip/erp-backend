// src/accounting/customers/customers.service.ts
import { Injectable } from '@nestjs/common';

@Injectable()
export class CustomersService {
  // يمكن إضافة دوال خاصة بالعملاء هنا لاحقاً
  
  // دالة تجريبية
  getHello(): string {
    return 'خدمة العملاء جاهزة!';
  }
}