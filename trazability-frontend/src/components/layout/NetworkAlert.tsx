import { useWallet } from '@solana/wallet-adapter-react';
import { useNetworkValidation } from '../../hooks/useNetworkValidation';

export default function NetworkAlert() {
  const { publicKey } = useWallet();
  const { isCorrectNetwork, expectedNetwork, isWalletOnSolana, isProgramAvailable, isProgramCheckLoading } = useNetworkValidation();

  if (!publicKey) return null;

  if (isWalletOnSolana === false) {
    return (
      <div className="w-full text-white text-center py-2.5 px-4 text-sm font-medium"
        style={{ background: 'linear-gradient(to right, #dc2626, #b91c1c)' }}>
        La wallet no esta conectada a una red de Solana. Cambia la red en tu wallet.
      </div>
    );
  }

  if (!isCorrectNetwork) {
    return (
      <div className="w-full text-white text-center py-2.5 px-4 text-sm font-medium"
        style={{ background: 'linear-gradient(to right, #dc2626, #b91c1c)' }}>
        Red incorrecta: no se pudo conectar a <strong>{expectedNetwork}</strong>. Contacta al administrador.
      </div>
    );
  }

  if (!isProgramCheckLoading && !isProgramAvailable) {
    return (
      <div className="w-full text-white text-center py-2.5 px-4 text-sm font-medium"
        style={{ background: 'linear-gradient(to right, #d97706, #b45309)' }}>
        El programa no esta desplegado en <strong>{expectedNetwork}</strong>. Las funciones estan deshabilitadas.
      </div>
    );
  }

  return null;
}
