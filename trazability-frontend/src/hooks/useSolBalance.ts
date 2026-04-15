import { useQuery } from '@tanstack/react-query';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';
import { queryKeys } from './queries/queryKeys';

export function useSolBalance() {
  const { publicKey } = useWallet();
  const { connection } = useConnection();

  return useQuery({
    queryKey: queryKeys.solBalance(publicKey?.toBase58() ?? ''),
    queryFn: () => connection.getBalance(publicKey!),
    enabled: !!publicKey,
    refetchInterval: () => 45_000 + Math.random() * 10_000,
    select: (lamports) => lamports / LAMPORTS_PER_SOL,
  });
}
