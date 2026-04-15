import { useMutation, useQueryClient } from '@tanstack/react-query';
import { PublicKey } from '@solana/web3.js';
import { useWallet } from '@solana/wallet-adapter-react';
import { BN } from '@coral-xyz/anchor';
import { useProgram } from '../../solana/program';
import { sendAndConfirmTx } from '../../solana/sendTransaction';
import { getProductPDA } from '../../solana/pda';
import { autoGeoRecord } from '../../solana/autoGeoRecord';
import { queryKeys } from '../queries/queryKeys';
import { useCreateNotification } from './useCreateNotification';
import Swal from 'sweetalert2';
import { getExplorerUrl } from '../../lib/explorer';
import { EXPECTED_NETWORK } from '../../solana/constants';

interface CreateShipmentParams {
  shipmentId: number;
  productId: number;
  recipient: string;
  carrier: string;
  hub: string;
  origin: string;
  destination: string;
  requiresColdChain: boolean;
}

export function useCreateShipment() {
  const queryClient = useQueryClient();
  const { program, provider } = useProgram();
  const { publicKey } = useWallet();
  const { mutate: createNotif } = useCreateNotification();

  return useMutation({
    mutationFn: async (params: CreateShipmentParams) => {
      if (!program || !publicKey || !provider) throw new Error('Wallet no conectada');

      const shipmentBN = new BN(params.shipmentId);
      const [productPDA] = getProductPDA(new BN(params.productId));

      const tx = await program.methods
        .createShipment(
          shipmentBN,
          new PublicKey(params.recipient),
          new PublicKey(params.carrier),
          new PublicKey(params.hub),
          params.origin,
          params.destination,
          params.requiresColdChain,
        )
        .accounts({
          senderSigner: publicKey,
          product: productPDA,
        })
        .transaction();

      const signature = await sendAndConfirmTx(provider, tx);
      await autoGeoRecord(program, provider, publicKey, params.shipmentId, 'sender');
      return signature;
    },
    onSuccess: (txSig, params) => {
      const explorerUrl = getExplorerUrl(txSig, EXPECTED_NETWORK);
      Swal.fire({
        icon: 'success',
        title: 'Envio creado',
        html: `El envio fue creado correctamente.<br><a href="${explorerUrl}" target="_blank" style="color: #6366f1;">Ver en Explorer</a>`,
        background: '#1f2937',
        color: '#f9fafb',
        confirmButtonColor: '#4f46e5',
      });
      queryClient.refetchQueries({ queryKey: queryKeys.shipments() });
      queryClient.refetchQueries({ queryKey: queryKeys.products() });
      queryClient.refetchQueries({ queryKey: queryKeys.config });
      queryClient.refetchQueries({ queryKey: queryKeys.geoLocations(params.shipmentId) });

      if (publicKey) {
        const wallets = [publicKey.toBase58(), params.recipient, params.hub, params.carrier];
        wallets.forEach((wallet) =>
          createNotif({
            title: 'Nuevo envio creado',
            description: `Se creó el envio #${params.shipmentId} de ${params.origin} a ${params.destination}.`,
            wallet,
          }),
        );
      }
    },
    onError: (error) => {
      Swal.fire({
        icon: 'error',
        title: 'Error al crear envio',
        text: error instanceof Error ? error.message : 'Error desconocido',
        background: '#1f2937',
        color: '#f9fafb',
        confirmButtonColor: '#4f46e5',
      });
    },
  });
}
