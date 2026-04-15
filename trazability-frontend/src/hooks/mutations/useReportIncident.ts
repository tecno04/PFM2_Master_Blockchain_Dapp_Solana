import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useWallet } from '@solana/wallet-adapter-react';
import { BN } from '@coral-xyz/anchor';
import { useProgram } from '../../solana/program';
import { sendAndConfirmTx } from '../../solana/sendTransaction';
import { getShipmentPDA } from '../../solana/pda';
import { queryKeys } from '../queries/queryKeys';
import { showSuccessSwal, showErrorSwal } from '../../lib/swal';
import type { IncidentType } from '../../interfaces';

interface ReportIncidentParams {
  shipmentId: number;
  incidentId: number;
  incidentType: IncidentType;
  description: string;
}

export function useReportIncident() {
  const queryClient = useQueryClient();
  const { program, provider } = useProgram();
  const { publicKey } = useWallet();

  return useMutation({
    mutationFn: async (params: ReportIncidentParams) => {
      if (!program || !publicKey || !provider) throw new Error('Wallet no conectada');

      const [shipmentPDA] = getShipmentPDA(new BN(params.shipmentId));

      const tx = await program.methods
        .reportIncident(
          new BN(params.incidentId),
          params.incidentType,
          params.description,
        )
        .accounts({
          actorSigner: publicKey,
          shipment: shipmentPDA,
        })
        .transaction();

      const signature = await sendAndConfirmTx(provider, tx);
      return signature;
    },
    onSuccess: (txSig, params) => {
      showSuccessSwal(txSig);
      queryClient.refetchQueries({ queryKey: queryKeys.incidents(params.shipmentId) });
      queryClient.refetchQueries({ queryKey: queryKeys.shipment(params.shipmentId) });
    },
    onError: (error) => {
      showErrorSwal(error);
    },
  });
}
