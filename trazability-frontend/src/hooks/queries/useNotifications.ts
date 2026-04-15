import { useQuery } from '@tanstack/react-query';
import { useWallet } from '@solana/wallet-adapter-react';
import { fetchNotifications } from '../../actions/notifications';
import { queryKeys } from './queryKeys';

export function useNotifications() {
  const { publicKey } = useWallet();
  const wallet = publicKey?.toBase58() ?? '';

  return useQuery({
    queryKey: queryKeys.notifications(wallet),
    queryFn: () => fetchNotifications(wallet),
    enabled: !!publicKey,
    refetchInterval: 30_000,
  });
}
