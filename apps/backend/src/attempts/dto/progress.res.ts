// apps/backend/src/attempts/dto/progress.res.ts
export type SubjectProgressResDto = {
  subjectId: number;
  totalRachas: number;
  completedRachas: number;
  completedBlocks: number[];
  subjectScore: number;
  subjectTotal: number;
  passed: boolean;
};
