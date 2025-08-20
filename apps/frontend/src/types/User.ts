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
  fullName?: string;
  programId: number;
  progress: number;
}
