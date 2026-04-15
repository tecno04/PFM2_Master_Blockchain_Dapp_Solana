import { useQuery } from '@tanstack/react-query';
import { queryKeys } from './queryKeys';
import { useProgram } from '../../solana/program';

export function useIncidents(shipmentId: number) {
  const { program } = useProgram();

  return useQuery({
    queryKey: queryKeys.incidents(shipmentId),
    queryFn: async () => {
      if (!program) throw new Error('Program not initialized');
      const all = await program.account.incident.all();
      return all
        .filter((i) => i.account.shipmentId.toNumber() === shipmentId)
        .sort((a, b) => a.account.timestamp.toNumber() - b.account.timestamp.toNumber());
    },
    enabled: !!program && shipmentId > 0,
  });
}
