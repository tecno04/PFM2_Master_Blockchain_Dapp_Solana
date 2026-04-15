import { useQuery } from '@tanstack/react-query';
import { queryKeys } from './queryKeys';
import { useProgram } from '../../solana/program';

export function useProducts() {
  const { program } = useProgram();

  return useQuery({
    queryKey: queryKeys.products(),
    queryFn: async () => {
      if (!program) throw new Error('Program not initialized');
      return program.account.product.all();
    },
    enabled: !!program,
  });
}
