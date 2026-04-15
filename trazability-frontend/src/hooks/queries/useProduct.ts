import { useQuery } from '@tanstack/react-query';
import { BN } from '@coral-xyz/anchor';
import { queryKeys } from './queryKeys';
import { useProgram } from '../../solana/program';
import { getProductPDA } from '../../solana/pda';

export function useProduct(productId: number) {
  const { program } = useProgram();

  return useQuery({
    queryKey: queryKeys.product(productId),
    queryFn: async () => {
      if (!program) throw new Error('Program not initialized');
      const [pda] = getProductPDA(new BN(productId));
      return program.account.product.fetch(pda);
    },
    enabled: !!program && productId > 0,
  });
}
