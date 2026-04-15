import { useQuery } from '@tanstack/react-query';
import { queryKeys } from './queryKeys';
import { useProgram } from '../../solana/program';

export function useTraceRecords(shipmentId: number) {
  const { program } = useProgram();

  return useQuery({
    queryKey: queryKeys.traceRecords(shipmentId),
    queryFn: async () => {
      if (!program) throw new Error('Program not initialized');
      const all = await program.account.traceRecord.all();
      return all
        .filter((t) => t.account.shipmentId.toNumber() === shipmentId)
        .sort((a, b) => a.account.timestamp.toNumber() - b.account.timestamp.toNumber());
    },
    enabled: !!program && shipmentId > 0,
  });
}
