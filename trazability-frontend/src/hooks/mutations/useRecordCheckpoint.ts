import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useWallet } from '@solana/wallet-adapter-react';
import { BN } from '@coral-xyz/anchor';
import { useProgram } from '../../solana/program';
import { sendAndConfirmTx } from '../../solana/sendTransaction';
import { getShipmentPDA } from '../../solana/pda';
import { queryKeys } from '../queries/queryKeys';
import { showSuccessSwal, showErrorSwal } from '../../lib/swal';
import type { CheckpointType } from '../../interfaces';

interface RecordCheckpointParams {
  shipmentId: number;
  checkpointId: number;
  location: string;
  checkpointType: CheckpointType;
  metadata: string;
  temperature: number;
  humidity: number;
}

export function useRecordCheckpoint() {
  const queryClient = useQueryClient();
  const { program, provider } = useProgram();
  const { publicKey } = useWallet();

  return useMutation({
    mutationFn: async (params: RecordCheckpointParams) => {
      if (!program || !publicKey || !provider) throw new Error('Wallet no conectada');

      const [shipmentPDA] = getShipmentPDA(new BN(params.shipmentId));

      const tx = await program.methods
        .recordCheckpoint(
          new BN(params.checkpointId),
          params.location,
          params.checkpointType,
          params.metadata,
          params.temperature,
          params.humidity,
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
      queryClient.refetchQueries({ queryKey: queryKeys.checkpoints(params.shipmentId) });
      queryClient.refetchQueries({ queryKey: queryKeys.shipment(params.shipmentId) });
    },
    onError: (error) => {
      showErrorSwal(error);
    },
  });
}
