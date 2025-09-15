// src/types/User.ts
export interface User {
  id: number;
  name: string;
  lastName: string;
  email: string;
  school: string;
  program: string;
  semester: number;
  assignedSubjects: number[];
  role: 'ADMIN' | 'STUDENT'; 
  fullName?: string;
  programId: number;
  progress: number;
  
}
