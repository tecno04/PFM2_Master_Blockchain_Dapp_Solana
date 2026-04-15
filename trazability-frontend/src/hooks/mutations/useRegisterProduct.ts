import { useMutation, useQueryClient } from '@tanstack/react-query';
import { PublicKey } from '@solana/web3.js';
import { useWallet } from '@solana/wallet-adapter-react';
import { BN } from '@coral-xyz/anchor';
import { useProgram } from '../../solana/program';
import { sendAndConfirmTx } from '../../solana/sendTransaction';
import { getConfigPDA, getProductPDA } from '../../solana/pda';
import { queryKeys } from '../queries/queryKeys';
import { showSuccessSwal, showErrorSwal } from '../../lib/swal';

interface RegisterProductParams {
  productId: number;
  name: string;
  price: number;
  description: string;
  quantity: number;
  sku: number;
  purchaseDate: number;
  isIot: boolean;
  wallet: string;
}

export function useRegisterProduct() {
  const queryClient = useQueryClient();
  const { program, provider } = useProgram();
  const { publicKey } = useWallet();

  return useMutation({
    mutationFn: async (params: RegisterProductParams) => {
      if (!program || !publicKey || !provider) throw new Error('Wallet no conectada');

      const [configPDA] = getConfigPDA();
      const [productPDA] = getProductPDA(new BN(params.productId));

      const tx = await program.methods
        .registerProduct(
          new BN(params.productId),
          params.name,
          new BN(params.price),
          params.description,
          params.quantity,
          params.sku,
          new BN(params.purchaseDate),
          params.isIot,
          new PublicKey(params.wallet),
        )
        .accounts({
          authority: publicKey,
          config: configPDA,
          product: productPDA,
        })
        .transaction();

      const signature = await sendAndConfirmTx(provider, tx);
      return signature;
    },
    onSuccess: (txSig) => {
      showSuccessSwal(txSig);
      queryClient.refetchQueries({ queryKey: queryKeys.products() });
      queryClient.refetchQueries({ queryKey: queryKeys.config });
    },
    onError: (error) => {
      showErrorSwal(error);
    },
  });
}
