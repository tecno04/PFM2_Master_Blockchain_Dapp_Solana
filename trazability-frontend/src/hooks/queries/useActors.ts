import { useQuery } from '@tanstack/react-query';
import { queryKeys } from './queryKeys';
import { useProgram } from '../../solana/program';

export function useActors(filters?: { role?: string; status?: string }) {
  const { program } = useProgram();

  return useQuery({
    queryKey: queryKeys.actors(filters),
    queryFn: async () => {
      if (!program) throw new Error('Program not initialized');
      const allActors = await program.account.actor.all();

      return allActors.filter((a) => {
        if (!a.account?.role || !a.account?.status) return false;
        const roleKey = Object.keys(a.account.role)[0];
        const statusKey = Object.keys(a.account.status)[0];

        if (filters?.role && roleKey !== filters.role) return false;
        if (filters?.status && statusKey !== filters.status) return false;
        return true;
      });
    },
    enabled: !!program,
  });
}
