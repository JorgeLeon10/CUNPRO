import { Injectable } from '@nestjs/common';

@Injectable()
export class PreRegisteredService {
  private readonly allowed = [
    { email: 'ana.admin@cun.edu.co', password: 'admin123' },
    { email: 'diego.dg@cun.edu.co', password: 'diseno123' },
    { email: 'isa.ing@cun.edu.co', password: 'ing123' },
  ];

  isAllowed(email: string, password?: string) {
    const norm = (email ?? '').trim().toLowerCase();
    if (!password) return this.allowed.some((u) => u.email === norm);
    return this.allowed.some(
      (u) => u.email === norm && u.password === password,
    );
  }

  findByEmail(email: string) {
    const norm = (email ?? '').trim().toLowerCase();
    return this.allowed.find((u) => u.email === norm) || null;
  }

  list() {
    return this.allowed;
  }
}
