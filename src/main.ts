import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // إصلاح إعدادات CORS
  app.enableCors({
    origin: 'http://localhost:3000', // Frontend port
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
    allowedHeaders: 'Content-Type, Authorization, X-Requested-With',
  });
  
  // استخدم port مختلف للـ Backend
  await app.listen(3001);
  console.log('🚀 Backend running on http://localhost:3001');
  console.log('📱 Frontend running on http://localhost:3000');
  console.log('🔗 CORS enabled for frontend connection');
}
bootstrap();