import { useMutation, useQueryClient } from '@tanstack/react-query';
import { PublicKey } from '@solana/web3.js';
import { useWallet } from '@solana/wallet-adapter-react';
import { useProgram } from '../../solana/program';
import { sendAndConfirmTx } from '../../solana/sendTransaction';
import { getConfigPDA, getActorPDA } from '../../solana/pda';
import { queryKeys } from '../queries/queryKeys';
import Swal from 'sweetalert2';
import { getExplorerUrl } from '../../lib/explorer';
import { EXPECTED_NETWORK } from '../../solana/constants';

interface ApproveRoleParams {
  actorWallet: string;
}

export function useApproveRole() {
  const queryClient = useQueryClient();
  const { program, provider } = useProgram();
  const { publicKey } = useWallet();

  return useMutation({
    mutationFn: async (params: ApproveRoleParams) => {
      if (!program || !publicKey || !provider) throw new Error('Wallet no conectada');

      const actorPubkey = new PublicKey(params.actorWallet);
      const [configPDA] = getConfigPDA();
      const [actorPDA] = getActorPDA(actorPubkey);

      const tx = await program.methods
        .approveRole()
        .accounts({
          authority: publicKey,
          config: configPDA,
          actor: actorPDA,
        })
        .transaction();

      const signature = await sendAndConfirmTx(provider, tx);
      return signature;
    },
    onSuccess: (txSig, params) => {
      const explorerUrl = getExplorerUrl(txSig, EXPECTED_NETWORK);
      Swal.fire({
        icon: 'success',
        title: 'Rol aprobado',
        html: `El rol fue aprobado correctamente.<br><a href="${explorerUrl}" target="_blank" style="color: #6366f1;">Ver en Explorer</a>`,
        background: '#1f2937',
        color: '#f9fafb',
        confirmButtonColor: '#4f46e5',
      });
      queryClient.refetchQueries({ queryKey: queryKeys.actor(params.actorWallet) });
      queryClient.refetchQueries({ queryKey: ['actors'] });
    },
    onError: (error) => {
      Swal.fire({
        icon: 'error',
        title: 'Error al aprobar rol',
        text: error instanceof Error ? error.message : 'Error desconocido',
        background: '#1f2937',
        color: '#f9fafb',
        confirmButtonColor: '#4f46e5',
      });
    },
  });
}
