import StatusBadge from '../common/StatusBadge';
import TruncatedWallet from '../common/TruncatedWallet';
import TiltCard from '../common/TiltCard';
import { formatTimestamp, getEnumKey } from '../../lib/formatters';
import { isFinalStatus, getAvailableTransitions, canRoleChangeToStatus } from '../../lib/status-rules';

interface ShipmentDetailProps {
  shipment: {
    id: { toNumber: () => number };
    sender: { toBase58: () => string };
    recipient: { toBase58: () => string };
    carrier: { toBase58: () => string };
    hub: { toBase58: () => string };
    origin: string;
    destination: string;
    dateCreated: { toNumber: () => number };
    dateDelivered: { toNumber: () => number };
    lastUpdated: { toNumber: () => number };
    status: Record<string, unknown>;
    requiresColdChain: boolean;
    checkpointCount: number;
    incidentCount: number;
  };
  role: string | null;
  isAdmin: boolean;
  onOpenModal: (type: string) => void;
}

export default function ShipmentDetail({ shipment, role, isAdmin, onOpenModal }: ShipmentDetailProps) {
  const statusKey = getEnumKey(shipment.status);
  const isFinal = isFinalStatus(statusKey);
  const lastUpdated = shipment.lastUpdated.toNumber();
  const dateDelivered = shipment.dateDelivered.toNumber();

  const canChangeStatus = !isFinal && (isAdmin || (role && getAvailableTransitions(statusKey).some((s) => canRoleChangeToStatus(role, s))));
  const canCancel = !isFinal && statusKey !== 'deliveryAttempt' && (isAdmin || role === 'recipient');
  const canConfirm = statusKey === 'deliveryAttempt' && (isAdmin || role === 'carrier');
  const canReturn = !isFinal && statusKey !== 'deliveryAttempt' && (isAdmin || role === 'recipient');
  const canRecordCheckpoint = !isFinal && (isAdmin || role === 'carrier' || role === 'hub');
  const canReportIncident = !isFinal && (isAdmin || role === 'hub');


  return (
    <TiltCard
      className="bg-gray-900 border border-gray-800 rounded-lg p-4 space-y-4"
      glareColor="rgba(99,102,241,0.08)"
      tiltMax={6}
      scale={1.005}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Envio #{shipment.id.toNumber()}</h2>
        <StatusBadge status={shipment.status} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
        <div>
          <span className="text-gray-500">Remitente</span>
          <TruncatedWallet wallet={shipment.sender.toBase58()} />
        </div>
        <div>
          <span className="text-gray-500">Destinatario</span>
          <TruncatedWallet wallet={shipment.recipient.toBase58()} />
        </div>
        <div>
          <span className="text-gray-500">Transportista</span>
          <TruncatedWallet wallet={shipment.carrier.toBase58()} />
        </div>
        <div>
          <span className="text-gray-500">Hub logistico</span>
          <TruncatedWallet wallet={shipment.hub.toBase58()} />
        </div>
        <div>
          <span className="text-gray-500">Origen</span>
          <p className="text-white">{shipment.origin}</p>
        </div>
        <div>
          <span className="text-gray-500">Destino</span>
          <p className="text-white">{shipment.destination}</p>
        </div>
        <div>
          <span className="text-gray-500">Creado</span>
          <p className="text-white">{formatTimestamp(shipment.dateCreated.toNumber())}</p>
        </div>
        <div>
          <span className="text-gray-500">Ultima actualizacion</span>
          <p className="text-white">{lastUpdated > 0 ? formatTimestamp(lastUpdated) : '--'}</p>
        </div>
        {dateDelivered > 0 && (
          <div>
            <span className="text-gray-500">Entregado</span>
            <p className="text-white">{formatTimestamp(dateDelivered)}</p>
          </div>
        )}
        <div>
          <span className="text-gray-500">Cadena de frio</span>
          <p className="text-white">{shipment.requiresColdChain ? 'Si' : 'No'}</p>
        </div>
        <div>
          <span className="text-gray-500">Checkpoints / Incidentes</span>
          <p className="text-white">{Math.max(0, shipment.checkpointCount - 1)} / {Math.max(0, shipment.incidentCount - 1)}</p>
        </div>
      </div>

      {!isFinal && (
        <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-800">
          {canChangeStatus && (
            <button
              onClick={() => onOpenModal('changeStatus')}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-3 py-1.5 rounded"
            >
              Cambiar Estado
            </button>
          )}
          {canConfirm && (
            <button
              onClick={() => onOpenModal('confirm')}
              className="bg-green-600 hover:bg-green-700 text-white text-xs px-3 py-1.5 rounded"
            >
              Confirmar Entrega
            </button>
          )}
          {canCancel && (
            <button
              onClick={() => onOpenModal('cancel')}
              className="bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-1.5 rounded"
            >
              Cancelar
            </button>
          )}
          {canReturn && (
            <button
              onClick={() => onOpenModal('return')}
              className="bg-yellow-600 hover:bg-yellow-700 text-white text-xs px-3 py-1.5 rounded"
            >
              Retornar
            </button>
          )}
          {canRecordCheckpoint && (
            <button
              onClick={() => onOpenModal('checkpoint')}
              className="bg-purple-600 hover:bg-purple-700 text-white text-xs px-3 py-1.5 rounded"
            >
              Registrar Checkpoint
            </button>
          )}
          {canReportIncident && (
            <button
              onClick={() => onOpenModal('incident')}
              className="bg-orange-600 hover:bg-orange-700 text-white text-xs px-3 py-1.5 rounded"
            >
              Reportar Incidente
            </button>
          )}

        </div>
      )}
    </TiltCard>
  );
}
