import { useMemo } from 'react';
import { PublicKey } from '@solana/web3.js';
import { useShipments } from '../../hooks/queries/useShipments';
import ShipmentCard from './ShipmentCard';
import LoadingSpinner from '../common/LoadingSpinner';
import EmptyState from '../common/EmptyState';
import ErrorFallback from '../common/ErrorFallback';

interface RenderShipmentCardsProps {
  walletFilter: PublicKey;
  filterField: 'sender' | 'recipient' | 'carrier' | 'hub';
}

export default function RenderShipmentCards({ walletFilter, filterField }: RenderShipmentCardsProps) {

  const { data: shipments, isLoading, isError } = useShipments();

  const filtered = useMemo(() => {
    if (!shipments) return [];
    return shipments.filter((s) => {
      const fieldValue = s.account[filterField] as PublicKey;
      return fieldValue.equals(walletFilter);
    });
  }, [shipments, walletFilter, filterField]);

  if (isLoading) return <LoadingSpinner />;
  if (isError) return <ErrorFallback />;
  if (filtered.length === 0) return <EmptyState message="No hay envios registrados." />;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {filtered.map((s) => (
        <ShipmentCard key={s.publicKey.toBase58()} shipment={s.account} />
      ))}
    </div>
  );
}
