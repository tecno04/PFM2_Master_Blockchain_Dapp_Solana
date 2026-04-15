import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useWallet } from '@solana/wallet-adapter-react';
import { markAsRead } from '../../actions/notifications';
import { queryKeys } from '../queries/queryKeys';

export function useMarkAsRead() {
  const queryClient = useQueryClient();
  const { publicKey } = useWallet();

  return useMutation({
    mutationFn: ({ id, wallet }: { id: string; wallet: string }) => markAsRead(id, wallet),
    onSuccess: () => {
      const wallet = publicKey?.toBase58() ?? '';
      queryClient.refetchQueries({ queryKey: queryKeys.notifications(wallet) });
    },
  });
}
