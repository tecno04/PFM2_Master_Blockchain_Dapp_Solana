import { useQuery } from '@tanstack/react-query';
import { BN } from '@coral-xyz/anchor';
import { queryKeys } from './queryKeys';
import { useProgram } from '../../solana/program';
import { getShipmentPDA } from '../../solana/pda';

export function useShipment(shipmentId: number) {
  const { program } = useProgram();

  return useQuery({
    queryKey: queryKeys.shipment(shipmentId),
    queryFn: async () => {
      if (!program) throw new Error('Program not initialized');
      const [pda] = getShipmentPDA(new BN(shipmentId));
      return program.account.shipment.fetch(pda);
    },
    enabled: !!program && shipmentId > 0,
  });
}
