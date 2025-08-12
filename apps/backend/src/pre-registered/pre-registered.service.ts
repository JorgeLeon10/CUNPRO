import { Injectable } from '@nestjs/common';

@Injectable()
export class PreRegisteredService {
  private readonly allowed = [
    { email: 'ana.admin@cun.edu.co', password: 'admin123' },
    { email: 'diego.dg@cun.edu.co',  password: 'diseno123' },
    { email: 'isa.ing@cun.edu.co',   password: 'ing123' },
    // ...otros que ya tengas
  ];

  isAllowed(email: string, password?: string) {
    if (!password) return this.allowed.some(u => u.email === email);
    return this.allowed.some(u => u.email === email && u.password === password);
  }

  list() { return this.allowed; }
}
