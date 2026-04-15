import { useMemo } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useSearchParams } from 'react-router';
import { useActorRole } from '../../hooks/useActorRole';
import RenderShipmentCards from '../../components/shipments/RenderShipmentCards';
import CreateShipmentModal from '../../components/shipments/CreateShipmentModal';
import InspectorTabs from '../../components/inspector/InspectorTabs';
import { ACTOR_ROLE_LABELS } from '../../lib/formatters';

export default function DashboardPage() {
  const { publicKey } = useWallet();
  const [, setSearchParams] = useSearchParams();
  const { role } = useActorRole();

  const roleLabel = role ? (ACTOR_ROLE_LABELS[role] ?? role) : 'Cargando...';

  const openShipmentModal = () => {
    setSearchParams({ OpenModalShipment: 'true' });
  };

  const content = useMemo(() => {
    if (!publicKey || !role) return null;

    switch (role) {
      case 'sender':
        return <RenderShipmentCards walletFilter={publicKey} filterField="sender" />;
      case 'recipient':
        return <RenderShipmentCards walletFilter={publicKey} filterField="recipient" />;
      case 'carrier':
        return <RenderShipmentCards walletFilter={publicKey} filterField="carrier" />;
      case 'hub':
        return <RenderShipmentCards walletFilter={publicKey} filterField="hub" />;
      case 'inspector':
        return <InspectorTabs />;
      default:
        return <p className="text-gray-500">Rol no reconocido.</p>;
    }
  }, [publicKey, role]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="flex items-center gap-4">
          {role === 'sender' && (
            <button
              onClick={openShipmentModal}
              className="px-4 py-2 rounded-lg text-white text-sm font-medium transition-all hover:opacity-90"
              style={{
                background: 'linear-gradient(to right, #6366f1, #8b5cf6)',
              }}
            >
              Crear Envio
            </button>
          )}
          <span className="text-sm text-gray-400">
            Rol: <span className="text-white font-medium">{roleLabel}</span>
          </span>
        </div>
      </div>
      {content}
      {role === 'sender' && <CreateShipmentModal />}
    </div>
  );
}
