import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useWallet } from '@solana/wallet-adapter-react';
import { BN, type IdlAccounts } from '@coral-xyz/anchor';
import { useProgram } from '../../solana/program';
import { sendAndConfirmTx } from '../../solana/sendTransaction';
import { getShipmentPDA, getProductPDA } from '../../solana/pda';
import { autoGeoRecord } from '../../solana/autoGeoRecord';
import { queryKeys } from '../queries/queryKeys';
import { useCreateNotification } from './useCreateNotification';
import { showSuccessSwal, showErrorSwal } from '../../lib/swal';
import type { ShipmentStatus } from '../../interfaces';
import type { TrazabilitySol } from '../../solana/idl/trazability_sol';

type ShipmentAccount = IdlAccounts<TrazabilitySol>['shipment'];

interface UpdateShipmentStatusParams {
  shipmentId: number;
  productId: number;
  newStatus: ShipmentStatus;
  action: string;
  details: string;
  actorRole: string;
}

export function useUpdateShipmentStatus() {
  const queryClient = useQueryClient();
  const { program, provider } = useProgram();
  const { publicKey } = useWallet();
  const { mutate: createNotif } = useCreateNotification();

  return useMutation({
    mutationFn: async (params: UpdateShipmentStatusParams) => {
      if (!program || !publicKey || !provider) throw new Error('Wallet no conectada');

      const [shipmentPDA] = getShipmentPDA(new BN(params.shipmentId));
      const [productPDA] = getProductPDA(new BN(params.productId));

      const tx = await program.methods
        .updateShipmentStatus(params.newStatus, params.action, params.details)
        .accounts({
          actorSigner: publicKey,
          shipment: shipmentPDA,
          product: productPDA,
        })
        .transaction();

      const signature = await sendAndConfirmTx(provider, tx);
      await autoGeoRecord(program, provider, publicKey, params.shipmentId, params.actorRole);
      return signature;
    },
    onSuccess: (txSig, params) => {
      showSuccessSwal(txSig);
      queryClient.refetchQueries({ queryKey: queryKeys.shipment(params.shipmentId) });
      queryClient.refetchQueries({ queryKey: queryKeys.traceRecords(params.shipmentId) });
      queryClient.refetchQueries({ queryKey: queryKeys.shipments() });
      queryClient.refetchQueries({ queryKey: queryKeys.geoLocations(params.shipmentId) });

      const shipment = queryClient.getQueryData<ShipmentAccount>(queryKeys.shipment(params.shipmentId));
      if (shipment) {
        const wallets: string[] = [
          shipment.sender.toBase58(),
          shipment.recipient.toBase58(),
          shipment.hub.toBase58(),
          shipment.carrier.toBase58(),
        ];
        wallets.forEach((wallet) =>
          createNotif({
            title: 'Estado del envio actualizado',
            description: `El envio #${params.shipmentId} cambió de estado: ${params.action}.`,
            wallet,
          }),
        );
      }
    },
    onError: (error) => {
      showErrorSwal(error);
    },
  });
}
