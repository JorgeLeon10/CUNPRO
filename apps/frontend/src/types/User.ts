
export type User = {
  id: number;
  email: string;
  role: 'ADMIN' | 'STUDENT' | 'TEACHER' | string;

  name?: string | null;
  lastName?: string | null;
  fullName?: string | null;

  programId?: number | null;  // 👈 necesarios para Dashboard
  schoolId?: number | null;

  // opcionales si luego mandas nombres
  program?: string | null;
  school?: string | null;
};
