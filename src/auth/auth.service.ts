import { Injectable } from '@nestjs/common';

@Injectable()
export class AuthService {
  testAuth() {
    return { message: 'Auth service is working!' };
  }
}