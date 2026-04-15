import { useQuery } from '@tanstack/react-query';
import { PublicKey } from '@solana/web3.js';
import { queryKeys } from './queryKeys';
import { useProgram } from '../../solana/program';
import { getActorPDA } from '../../solana/pda';

export function useActor(wallet?: PublicKey | null) {
  const { program } = useProgram();

  return useQuery({
    queryKey: queryKeys.actor(wallet?.toBase58() ?? ''),
    queryFn: async () => {
      if (!program || !wallet) throw new Error('Program or wallet not available');
      const [actorPDA] = getActorPDA(wallet);
      return program.account.actor.fetch(actorPDA);
    },
    enabled: !!program && !!wallet,
  });
}
