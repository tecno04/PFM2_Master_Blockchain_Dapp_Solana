import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { PublicKey } from '@solana/web3.js';
import { useActor } from '../../hooks/queries/useActor';
import StatusBadge from '../common/StatusBadge';
import TruncatedWallet from '../common/TruncatedWallet';
import TiltCard from '../common/TiltCard';
import { formatTimestamp } from '../../lib/formatters';

interface ShipmentCardProps {
  shipment: {
    id: { toNumber: () => number };
    recipient: { toBase58: () => string };
    sender: { toBase58: () => string };
    dateCreated: { toNumber: () => number };
    lastUpdated: { toNumber: () => number };
    status: Record<string, unknown>;
    requiresColdChain: boolean;
    checkpointCount: number;
    incidentCount: number;
  };
}

export default function ShipmentCard({ shipment }: ShipmentCardProps) {

  const navigate = useNavigate();

  const recipientPubkey = useMemo(
    () => new PublicKey(shipment.recipient.toBase58()),
    [shipment.recipient],
  );

  const { data: recipientActor } = useActor(recipientPubkey);

  //const statusKey = getEnumKey(shipment.status);
  const lastUpdated = shipment.lastUpdated.toNumber();

  return (
    <TiltCard
      className="bg-gray-900 border border-gray-800 rounded-lg p-4 flex flex-col gap-3"
      glareColor="rgba(99,102,241,0.12)"
      tiltMax={10}
    >
      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-linear-to-r from-indigo-500/60 via-purple-500/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500">Envio #{shipment.id.toNumber()}</span>
        <StatusBadge status={shipment.status} />
      </div>

      <div className="space-y-1">
        <p className="text-xs text-gray-400">Destinatario</p>
        {recipientActor ? (
          <p className="text-sm text-white">
            {recipientActor.firstName} {recipientActor.lastName}
          </p>
        ) : (
          <TruncatedWallet wallet={shipment.recipient.toBase58()} />
        )}
        {recipientActor && (
          <p className="text-xs text-gray-500">{recipientActor.address}</p>
        )}
        <TruncatedWallet wallet={shipment.recipient.toBase58()} />
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <span className="text-gray-500">Creado</span>
          <p className="text-gray-300">{formatTimestamp(shipment.dateCreated.toNumber())}</p>
        </div>
        <div>
          <span className="text-gray-500">Actualizado</span>
          <p className="text-gray-300">{lastUpdated > 0 ? formatTimestamp(lastUpdated) : '--'}</p>
        </div>
      </div>

      <div className="flex items-center gap-3 text-xs">
        {shipment.requiresColdChain && (
          <span className="bg-cyan-900 text-cyan-300 px-1.5 py-0.5 rounded" title="Requiere cadena de frio">
            Frio
          </span>
        )}
        {shipment.checkpointCount > 1 && (
          <span className="text-gray-400">
            {shipment.checkpointCount - 1} checkpoint{(shipment.checkpointCount - 1) > 1 ? 's' : ''}
          </span>
        )}
        {shipment.incidentCount > 1 && (
          <span className="text-red-400">
            {shipment.incidentCount - 1} incidente{(shipment.incidentCount - 1) > 1 ? 's' : ''}
          </span>
        )}
      </div>

      <button
        onClick={() => navigate(`/dashboard/shipment/${shipment.id.toNumber()}`)}
        className="w-full mt-auto bg-indigo-600 hover:bg-indigo-700 text-white text-xs py-2 rounded font-medium transition-colors"
      >
        Ver Detalle
      </button>
    </TiltCard>
  );
}
