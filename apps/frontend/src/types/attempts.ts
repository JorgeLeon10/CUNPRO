// apps/src/types/attempts.ts
export type AnswerGiven = string | string[];
export type SubmitItem = {
  questionId: number;
  answerGiven: AnswerGiven;
  timeMs: number; // milisegundos que tardó esa pregunta
};

export type StartAttemptRes = {
  attemptId: number;
  subjectId: number;
  block: number;
  status: 'IN_PROGRESS';
  total: number;
  startedAt: string;
};

export type SubmitAttemptRes = {
  attemptId: number;
  status: 'FINISHED' | 'TIMED_OUT';
  total: number;
  correctCount: number;
  score: number;
  timedOut: boolean;
  finishedAt: string;
  perQuestion: { questionId: number; isCorrect: boolean; timeMs: number }[];
};

export type SubjectProgressRes = {
  subjectId: number;
  totalRachas: number;
  completedRachas: number;
  completedBlocks: number[];
  subjectScore: number;
  subjectTotal: number;
  passed: boolean;
};
