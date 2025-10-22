import { Injectable } from '@nestjs/common';

@Injectable()
export class UsersService {
  private readonly users = [
    {
      id: 'ana.admin@cun.edu.co',
      email: 'ana.admin@cun.edu.co',
      name: 'Ana Admin',
      schoolId: '1',
      programId: 'prog-admin',
      semester: 1,
      avatar: 'mascota-1',
    },
    {
      id: 'diego.dg@cun.edu.co',
      email: 'diego.dg@cun.edu.co',
      name: 'Diego DG',
      schoolId: '3',
      programId: 'prog-dg',
      semester: 1,
      avatar: 'mascota-2',
    },
    {
      id: 'isa.ing@cun.edu.co',
      email: 'isa.ing@cun.edu.co',
      name: 'Isa Ing',
      schoolId: '4',
      programId: 'prog-is',
      semester: 1,
      avatar: 'mascota-3',
    }
  ];

  /**
   * ✅ MÉTODO AÑADIDO
   * Busca un usuario por su ID (que en este mock es el email).
   * Acepta string o number para compatibilidad con el JWT.
   */
  findById(id: string | number) {
    // Convertimos el id a string para asegurar la comparación correcta
    return this.users.find(u => u.id === String(id));
  }

  findByEmail(email: string) {
    return this.users.find(u => u.email === email);
  }
  
  upsertFromEmail(email: string) {
    const norm = (email ?? '').trim().toLowerCase();
    const exists = this.findByEmail(norm);
    if (exists) return exists;

    // ⚠️ Mock: asignamos escuela/programa según el email
    // Ajusta estas reglas si cambias tus correos de prueba
    let schoolId = 'sch-te';
    let programId = 'prog-admin';
    if (norm.includes('diego.dg'))   { schoolId = 'sch-dc'; programId = 'prog-dg'; }
    if (norm.includes('isa.ing'))    { schoolId = 'sch-ing'; programId = 'prog-is'; }

    const newUser = {
      id: norm,
      email: norm,
      name: norm.split('@')[0],  // “ana.admin”, etc.
      schoolId,
      programId,
      semester: 1,
      avatar: 'mascota-1',
    };
    // Como es mock en memoria, “agregamos” al array
    (this as any).users.push(newUser);
    return newUser;
  }
}