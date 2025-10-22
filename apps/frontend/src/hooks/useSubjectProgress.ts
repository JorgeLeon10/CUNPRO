// apps/frontend/src/hooks/useSubjectProgress.ts
import { useQuery } from '@tanstack/react-query';
import { http } from '@/services/http';

export function useSubjectProgress(userId?: string, subjectId?: number) {
  return useQuery({
    queryKey: ['progress', userId, subjectId],
    enabled: !!userId && !!subjectId,
    queryFn: async () => {
      const { data } = await http.get('/results/progress', {
        params: { userId, subjectId }
      });
      return data;
    }
  });
}
