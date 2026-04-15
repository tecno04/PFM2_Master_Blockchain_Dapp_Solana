import { useSearchParams } from 'react-router';
import { useActors } from '../../hooks/queries/useActors';
import { useShipments } from '../../hooks/queries/useShipments';
import { useProducts } from '../../hooks/queries/useProducts';
import { getEnumKey } from '../../lib/formatters';

export default function StatsCards() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: actors = [] } = useActors();
  const { data: shipments = [] } = useShipments();
  const { data: products = [] } = useProducts();

  const actorsByRole = actors.reduce<Record<string, number>>((acc, a) => {
    const role = getEnumKey(a.account.role);
    acc[role] = (acc[role] ?? 0) + 1;
    return acc;
  }, {});

  const delivered = shipments.filter((s) => getEnumKey(s.account.status) === 'delivered').length;
  const cancelled = shipments.filter((s) => getEnumKey(s.account.status) === 'cancelled').length;

  const stats = [
    { label: 'Envios Totales', value: shipments.length, detail: 'shipments' },
    { label: 'Entregados', value: delivered, detail: 'delivered' },
    { label: 'Cancelados', value: cancelled, detail: 'cancelled' },
    { label: 'Productos', value: products.length, detail: 'products' },
    { label: 'Remitentes', value: actorsByRole['sender'] ?? 0, detail: 'sender' },
    { label: 'Transportistas', value: actorsByRole['carrier'] ?? 0, detail: 'carrier' },
    { label: 'Centrales', value: actorsByRole['hub'] ?? 0, detail: 'hub' },
    { label: 'Destinatarios', value: actorsByRole['recipient'] ?? 0, detail: 'recipient' },
    { label: 'Inspectores', value: actorsByRole['inspector'] ?? 0, detail: 'inspector' },
  ];

  const openDetail = (detail: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('statsDetail', detail);
    setSearchParams(params);
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {stats.map((s) => (
        <button
          key={s.label}
          onClick={() => openDetail(s.detail)}
          className="bg-gray-900 border border-gray-800 rounded-lg p-4 text-center hover:border-gray-600 hover:bg-gray-800/50 transition-colors cursor-pointer"
        >
          <p className="text-2xl font-bold text-white">{s.value}</p>
          <p className="text-xs text-gray-400 mt-1">{s.label}</p>
        </button>
      ))}
    </div>
  );
}
