import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useWallet } from '@solana/wallet-adapter-react';
import { useProgram } from '../../solana/program';
import { sendAndConfirmTx } from '../../solana/sendTransaction';
import { queryKeys } from '../queries/queryKeys';
import { showSuccessSwal, showErrorSwal } from '../../lib/swal';
import { PublicKey } from '@solana/web3.js';

interface ResolveIncidentParams {
  shipmentId: number;
  incidentPDA: PublicKey;
}

export function useResolveIncident() {
  const queryClient = useQueryClient();
  const { program, provider } = useProgram();
  const { publicKey } = useWallet();

  return useMutation({
    mutationFn: async (params: ResolveIncidentParams) => {
      if (!program || !publicKey || !provider) throw new Error('Wallet no conectada');

      const tx = await program.methods
        .resolveIncident()
        .accounts({
          actorSigner: publicKey,
          incident: params.incidentPDA,
        })
        .transaction();

      const signature = await sendAndConfirmTx(provider, tx);
      return signature;
    },
    onSuccess: (txSig, params) => {
      showSuccessSwal(txSig);
      queryClient.refetchQueries({ queryKey: queryKeys.incidents(params.shipmentId) });
    },
    onError: (error) => {
      showErrorSwal(error);
    },
  });
}
