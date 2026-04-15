import StatusBadge from '../common/StatusBadge';
import TiltCard from '../common/TiltCard';
import { formatTimestamp } from '../../lib/formatters';

interface TraceRecord {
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

interface ShipmentTimelineProps {
  traceRecords: TraceRecord[];
  productName: string;
}

export default function ShipmentTimeline({ traceRecords, productName }: ShipmentTimelineProps) {
  if (traceRecords.length === 0) {
    return (
      <TiltCard className="bg-gray-900 border border-gray-800 rounded-lg p-4" glareColor="rgba(99,102,241,0.08)" tiltMax={6} scale={1.005}>
        <h2 className="text-lg font-semibold mb-3">Historial</h2>
        <p className="text-gray-500 text-sm">Sin registros de historial.</p>
      </TiltCard>
    );
  }

  return (
    <TiltCard className="bg-gray-900 border border-gray-800 rounded-lg p-4" glareColor="rgba(99,102,241,0.08)" tiltMax={6} scale={1.005}>
      <h2 className="text-lg font-semibold mb-4">Historial</h2>
      <div className="max-h-[500px] overflow-y-auto space-y-0 pr-2">
        {traceRecords.map((trace, index) => (
          <div key={trace.account.id.toNumber()} className="relative pl-6 pb-6 last:pb-0">
            {index < traceRecords.length - 1 && (
              <div className="absolute left-[9px] top-3 bottom-0 w-px bg-gray-700" />
            )}
            <div className="absolute left-0 top-1 w-[18px] h-[18px] rounded-full bg-indigo-600 border-2 border-gray-900" />

            <div className="space-y-1">
              <p className="text-xs text-gray-500">
                {formatTimestamp(trace.account.timestamp.toNumber())}
              </p>
              <p className="text-sm text-white font-medium">{productName}</p>
              <div className="flex items-center gap-2">
                <StatusBadge status={trace.account.previousStatus} />
                <span className="text-gray-500 text-xs">&rarr;</span>
                <StatusBadge status={trace.account.newStatus} />
              </div>
              {trace.account.details && (
                <p className="text-xs text-gray-400 mt-1">{trace.account.details}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </TiltCard>
  );
}
