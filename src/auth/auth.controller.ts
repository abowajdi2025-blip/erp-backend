import { Controller, Post, Body, Get } from '@nestjs/common';

@Controller('auth')
export class AuthController {
  
  @Get('test')
  test() {
    return { 
      message: '✅ Auth endpoint is working!',
      timestamp: new Date().toISOString()
    };
  }

  @Post('login')
  async login(@Body() loginData: any) {
    console.log('🔐 Login attempt:', loginData);
    
    // محاكاة تسجيل الدخول الناجح
    // في التطبيق الحقيقي، هنا نتحقق من قاعدة البيانات
    
    if (loginData.email && loginData.password) {
      return {
        success: true,
        message: 'تم تسجيل الدخول بنجاح',
        token: 'demo_jwt_token_' + Date.now(),
        user: {
          id: 1,
          name: 'مستخدم النظام',
          email: loginData.email,
          role: 'admin',
          company: 'شركة تجريبية'
        }
      };
    } else {
      return {
        success: false,
        message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة'
      };
    }
  }
}