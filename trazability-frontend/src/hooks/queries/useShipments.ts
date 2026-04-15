import { useQuery } from '@tanstack/react-query';
import { queryKeys } from './queryKeys';
import { useProgram } from '../../solana/program';

export function useShipments() {
  const { program } = useProgram();

  return useQuery({
    queryKey: queryKeys.shipments(),
    queryFn: async () => {
      if (!program) throw new Error('Program not initialized');
      return program.account.shipment.all();
    },
    enabled: !!program,
  });
}
