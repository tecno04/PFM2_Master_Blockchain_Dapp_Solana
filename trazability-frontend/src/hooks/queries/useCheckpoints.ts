import { useQuery } from '@tanstack/react-query';
import { queryKeys } from './queryKeys';
import { useProgram } from '../../solana/program';

export function useCheckpoints(shipmentId: number) {
  const { program } = useProgram();

  return useQuery({
    queryKey: queryKeys.checkpoints(shipmentId),
    queryFn: async () => {
      if (!program) throw new Error('Program not initialized');
      const all = await program.account.checkpoint.all();
      return all
        .filter((c) => c.account.shipmentId.toNumber() === shipmentId)
        .sort((a, b) => a.account.timestamp.toNumber() - b.account.timestamp.toNumber());
    },
    enabled: !!program && shipmentId > 0,
  });
}
