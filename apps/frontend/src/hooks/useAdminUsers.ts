// src/hooks/useAdminUsers.ts
import { useEffect, useState } from 'react';
import type { AdminUser } from '@/services/adminUsersService';
import adminUsersService from '@/services/adminUsersService'; // ← default

export function useAdminUsers() {
  const [data, setData] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    adminUsersService.listAdminUsers(ctrl.signal)
      .then(setData)
      .catch(setError)
      .finally(() => setLoading(false));
    return () => ctrl.abort();
  }, []);

  return { data, loading, error };
}
