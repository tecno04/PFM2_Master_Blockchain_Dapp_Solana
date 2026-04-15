import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useWallet } from '@solana/wallet-adapter-react';
import { markAllAsRead } from '../../actions/notifications';
import { queryKeys } from '../queries/queryKeys';

export function useMarkAllAsRead() {
  const queryClient = useQueryClient();
  const { publicKey } = useWallet();

  return useMutation({
    mutationFn: (wallet: string) => markAllAsRead(wallet),
    onSuccess: () => {
      const wallet = publicKey?.toBase58() ?? '';
      queryClient.refetchQueries({ queryKey: queryKeys.notifications(wallet) });
    },
  });
}
