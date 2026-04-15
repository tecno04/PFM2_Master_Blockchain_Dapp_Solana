import { Outlet, Navigate } from 'react-router';
import { useWallet } from '@solana/wallet-adapter-react';
import { useIsAdmin } from '../../hooks/useIsAdmin';
import { useNetworkValidation } from '../../hooks/useNetworkValidation';
import { useConfig } from '../../hooks/queries/useConfig';

export default function AdminProtectedLayout() {
  const { publicKey } = useWallet();
  const { isCorrectNetwork, isProgramAvailable } = useNetworkValidation();
  const { isLoading: isConfigLoading } = useConfig();
  const isAdmin = useIsAdmin();

  if (!publicKey) {
    return <Navigate to="/" replace />;
  }

  if (!isCorrectNetwork) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] px-4">
        <p className="text-gray-400 text-center">
          Conectate a la red correcta para continuar.
        </p>
      </div>
    );
  }

  if (!isProgramAvailable) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] px-4">
        <div className="text-center space-y-2">
          <p className="text-yellow-400 font-medium">Programa no disponible</p>
          <p className="text-gray-400 text-sm">
            El smart contract no esta desplegado en esta red.
          </p>
        </div>
      </div>
    );
  }

  if (isConfigLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500" />
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
