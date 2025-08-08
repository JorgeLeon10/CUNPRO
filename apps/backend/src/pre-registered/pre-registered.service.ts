import { Injectable } from '@nestjs/common';

@Injectable()
export class PreRegisteredService {
  private preRegistered = [
    {
      
    },
    {
      email: 'juan.perez@cun.edu.co',
      password: '654321',
      programId: 2,
      assignedSubjects: [4, 5],
      startSemester: 2,
      status: 'active',
    },
  ];

  findByEmail(email: string) {
  const e = (email ?? '').trim().toLowerCase();
  //return this.preRegistered.find((u) => u.email.toLowerCase() === e);
}

  markAsUsed(email: string) {
    const user = this.findByEmail(email);
    //if (user) user.status = 'active';
  }
}

