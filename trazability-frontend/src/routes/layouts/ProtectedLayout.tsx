import { Outlet, Navigate } from 'react-router';
import { useWallet } from '@solana/wallet-adapter-react';
import { useActorRole } from '../../hooks/useActorRole';
import { useNetworkValidation } from '../../hooks/useNetworkValidation';

export default function ProtectedLayout() {
  const { publicKey } = useWallet();
  const { isApproved, isLoading, status } = useActorRole();
  const { isOperational, isCorrectNetwork, isProgramAvailable } = useNetworkValidation();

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
            El smart contract no esta desplegado en esta red. Las funciones estan deshabilitadas.
          </p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500" />
      </div>
    );
  }

  if (!status) {
    return <Navigate to="/request-role" replace />;
  }

  if (status === 'pending') {
    return (
      <div className="flex items-center justify-center min-h-[60vh] px-4">
        <div className="text-center space-y-2">
          <p className="text-yellow-400 font-medium">Solicitud pendiente</p>
          <p className="text-gray-400 text-sm">
            Tu solicitud de rol esta siendo revisada por el administrador.
          </p>
        </div>
      </div>
    );
  }

  if (status === 'rejected') {
    return <Navigate to="/request-role" replace />;
  }

  if (!isApproved) {
    return <Navigate to="/request-role" replace />;
  }

  return <Outlet />;
}
