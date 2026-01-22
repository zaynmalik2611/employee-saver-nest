import { Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class AuthService {
  constructor() {}

  signIn(email: string, password: string): { token: string } {
    if (email === 'admin@example.com' && password === 'admin123') {
      return { token: 'abc123' };
    }
    throw new UnauthorizedException('Invalid credentials');
  }
}
