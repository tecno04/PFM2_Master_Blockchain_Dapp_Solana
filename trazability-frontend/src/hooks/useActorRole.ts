import { useWallet } from '@solana/wallet-adapter-react';
import { useActor } from './queries/useActor';

export function useActorRole() {
  const { publicKey } = useWallet();
  const { data: actor, isLoading } = useActor(publicKey);

  const role = actor ? Object.keys(actor.role)[0] : null;
  const status = actor ? Object.keys(actor.status)[0] : null;
  const isApproved = status === 'approved';

  return { role, status, actor, isLoading, isApproved };
}
