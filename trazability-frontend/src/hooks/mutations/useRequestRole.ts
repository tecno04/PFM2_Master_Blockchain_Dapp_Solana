import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useWallet } from '@solana/wallet-adapter-react';
import { useProgram } from '../../solana/program';
import { sendAndConfirmTx } from '../../solana/sendTransaction';
import { queryKeys } from '../queries/queryKeys';
import Swal from 'sweetalert2';
import { getExplorerUrl } from '../../lib/explorer';
import { EXPECTED_NETWORK } from '../../solana/constants';
import type { ActorRole } from '../../interfaces';

interface RequestRoleParams {
  firstName: string;
  lastName: string;
  cuit: string;
  address: string;
  phone: string;
  role: ActorRole;
}

export function useRequestRole() {
  const queryClient = useQueryClient();
  const { program, provider } = useProgram();
  const { publicKey } = useWallet();

  return useMutation({
    mutationFn: async (params: RequestRoleParams) => {
      if (!program || !publicKey || !provider) throw new Error('Wallet no conectada');

      const tx = await program.methods
        .requestRole(
          params.firstName,
          params.lastName,
          params.cuit,
          params.address,
          params.phone,
          params.role,
        )
        .accounts({ user: publicKey })
        .transaction();

      const signature = await sendAndConfirmTx(provider, tx);
      return signature;
    },
    onSuccess: (txSig) => {
      const explorerUrl = getExplorerUrl(txSig, EXPECTED_NETWORK);
      Swal.fire({
        icon: 'success',
        title: 'Solicitud enviada',
        html: `Tu solicitud de rol fue enviada correctamente.<br><a href="${explorerUrl}" target="_blank" style="color: #6366f1;">Ver en Explorer</a>`,
        background: '#1f2937',
        color: '#f9fafb',
        confirmButtonColor: '#4f46e5',
      });
      queryClient.refetchQueries({ queryKey: queryKeys.actor(publicKey!.toBase58()) });
      queryClient.refetchQueries({ queryKey: ['actors'] });
    },
    onError: (error) => {
      Swal.fire({
        icon: 'error',
        title: 'Error al solicitar rol',
        text: error instanceof Error ? error.message : 'Error desconocido',
        background: '#1f2937',
        color: '#f9fafb',
        confirmButtonColor: '#4f46e5',
      });
    },
  });
}
