import { formatTimestamp, getEnumKey, SHIPMENT_STATUS_LABELS } from '../../lib/formatters';
import { getExplorerUrl } from '../../lib/explorer';
import { EXPECTED_NETWORK } from '../../solana/constants';
import TiltCard from '../common/TiltCard';

interface TraceRecord {
  publicKey: { toBase58: () => string };
  account: {
    id: { toNumber: () => number };
    action: string;
    previousStatus: Record<string, unknown>;
    newStatus: Record<string, unknown>;
    timestamp: { toNumber: () => number };
    details: string;
    actor: { toBase58: () => string };
  };
}

interface ShipmentEventsProps {
  traceRecords: TraceRecord[];
}

export default function ShipmentEvents({ traceRecords }: ShipmentEventsProps) {
  if (traceRecords.length === 0) return null;

  return (
    <TiltCard className="bg-gray-900 border border-gray-800 rounded-lg p-4" glareColor="rgba(99,102,241,0.08)" tiltMax={6} scale={1.005}>
      <h3 className="text-sm font-semibold mb-3">Eventos ({traceRecords.length})</h3>
      <div className="space-y-2">
        {traceRecords.map((trace) => {
          const prevLabel = SHIPMENT_STATUS_LABELS[getEnumKey(trace.account.previousStatus)] ?? getEnumKey(trace.account.previousStatus);
          const newLabel = SHIPMENT_STATUS_LABELS[getEnumKey(trace.account.newStatus)] ?? getEnumKey(trace.account.newStatus);
          const accountUrl = getExplorerUrl(trace.publicKey.toBase58(), EXPECTED_NETWORK);

          return (
            <div key={trace.account.id.toNumber()} className="border border-gray-800 rounded p-3 text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-white font-medium">{trace.account.action}</span>
                <span className="text-gray-500">{formatTimestamp(trace.account.timestamp.toNumber())}</span>
              </div>
              <p className="text-gray-400">
                {prevLabel} &rarr; {newLabel}
              </p>
              {trace.account.details && (
                <p className="text-gray-500">{trace.account.details}</p>
              )}
              <a
                href={accountUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-400 hover:text-indigo-300"
              >
                Ver en Explorer &rarr;
              </a>
            </div>
          );
        })}
      </div>
    </TiltCard>
  );
}
