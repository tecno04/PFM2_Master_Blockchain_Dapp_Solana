import { useEffect, useRef } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useWalletStore } from '../stores/useWalletStore';

export function useWalletGuard() {
  const { publicKey } = useWallet();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { setWallet, setPermission, reset } = useWalletStore();
  const prevPublicKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const currentKey = publicKey?.toBase58() ?? null;
    const prevKey = prevPublicKeyRef.current;

    if (currentKey && currentKey !== prevKey && prevKey !== null) {
      setWallet(currentKey);
      setPermission(true);
      queryClient.refetchQueries();
    } else if (currentKey && prevKey === null) {
      setWallet(currentKey);
      setPermission(true);
    } else if (!currentKey && prevKey !== null) {
      reset();
      navigate('/');
    }

    prevPublicKeyRef.current = currentKey;
  }, [publicKey, navigate, queryClient, setWallet, setPermission, reset]);
}
