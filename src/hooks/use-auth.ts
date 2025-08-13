'use client';

import { useAuthContext } from '@/components/providers';

export const useAuth = () => {
  return useAuthContext();
};
