// apps/backend/src/attempts/dto/submit-attempt.res.ts
export type SubmitAttemptResDto = {
  attemptId: number;
  status: 'IN_PROGRESS' | 'FINISHED' | 'TIMED_OUT';
  total: number;
  correctCount: number;
  score: number;
  timedOut: boolean;
  finishedAt: string;
  perQuestion: { questionId: number; isCorrect: boolean; timeMs: number }[];
};
