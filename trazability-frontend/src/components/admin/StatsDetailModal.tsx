import { useSearchParams } from 'react-router';
import { useProducts } from '../../hooks/queries/useProducts';
import { useShipments } from '../../hooks/queries/useShipments';
import { useActors } from '../../hooks/queries/useActors';
import { getEnumKey } from '../../lib/formatters';
import ProductsTable from './tables/ProductsTable';
import ShipmentsTable from './tables/ShipmentsTable';
import ActorsTable from './tables/ActorsTable';

type DetailType =
  | 'products'
  | 'shipments'
  | 'delivered'
  | 'cancelled'
  | 'sender'
  | 'carrier'
  | 'hub'
  | 'recipient'
  | 'inspector';

const DETAIL_TITLES: Record<DetailType, string> = {
  products: 'Productos Registrados',
  shipments: 'Envios Totales',
  delivered: 'Envios Entregados',
  cancelled: 'Envios Cancelados',
  sender: 'Remitentes',
  carrier: 'Transportistas',
  hub: 'Centrales de Distribucion',
  recipient: 'Destinatarios',
  inspector: 'Inspectores',
};

const ROLE_TYPES: DetailType[] = ['sender', 'carrier', 'hub', 'recipient', 'inspector'];

export default function StatsDetailModal() {
  const [searchParams, setSearchParams] = useSearchParams();
  const detailType = searchParams.get('statsDetail') as DetailType | null;

  const { data: products = [] } = useProducts();
  const { data: shipments = [] } = useShipments();
  const { data: actors = [] } = useActors();

  if (!detailType || !(detailType in DETAIL_TITLES)) return null;

  const handleClose = () => {
    const params = new URLSearchParams(searchParams);
    params.delete('statsDetail');
    setSearchParams(params);
  };

  const isRole = ROLE_TYPES.includes(detailType);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="bg-gray-900 border border-gray-700 rounded-lg w-full max-w-3xl mx-4 p-6 space-y-4 max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">{DETAIL_TITLES[detailType]}</h3>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-white text-xl leading-none"
          >
            &times;
          </button>
        </div>

        <div className="overflow-y-auto flex-1 pr-1">
          {detailType === 'products' && <ProductsTable products={products} />}
          {detailType === 'shipments' && <ShipmentsTable shipments={shipments} />}
          {detailType === 'delivered' && (
            <ShipmentsTable
              shipments={shipments.filter((s) => getEnumKey(s.account.status) === 'delivered')}
            />
          )}
          {detailType === 'cancelled' && (
            <ShipmentsTable
              shipments={shipments.filter((s) => getEnumKey(s.account.status) === 'cancelled')}
            />
          )}
          {isRole && (
            <ActorsTable
              actors={actors.filter((a) => getEnumKey(a.account.role) === detailType)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
