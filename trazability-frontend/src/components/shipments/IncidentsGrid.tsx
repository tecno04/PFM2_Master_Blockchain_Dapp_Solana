import { getEnumLabel, INCIDENT_TYPE_LABELS, formatTimestamp } from '../../lib/formatters';
import TruncatedWallet from '../common/TruncatedWallet';
import TiltCard from '../common/TiltCard';

interface IncidentAccount {
  account: {
    id: { toNumber: () => number };
    incidentType: Record<string, unknown>;
    description: string;
    timestamp: { toNumber: () => number };
    resolved: boolean;
    reporter: { toBase58: () => string };
  };
}

interface IncidentsGridProps {
  incidents: IncidentAccount[];
}

export default function IncidentsGrid({ incidents }: IncidentsGridProps) {
  if (incidents.length === 0) {
    return (
      <TiltCard className="bg-gray-900 border border-gray-800 rounded-lg p-4" glareColor="rgba(99,102,241,0.08)" tiltMax={6} scale={1.005}>
        <h3 className="text-sm font-semibold mb-2">Incidentes</h3>
        <p className="text-gray-500 text-xs">Sin incidentes registrados.</p>
      </TiltCard>
    );
  }

  return (
    <TiltCard className="bg-gray-900 border border-gray-800 rounded-lg p-4" glareColor="rgba(99,102,241,0.08)" tiltMax={6} scale={1.005}>
      <h3 className="text-sm font-semibold mb-3">Incidentes ({incidents.length})</h3>
      <div className="space-y-3">
        {incidents.map((inc) => (
          <div key={inc.account.id.toNumber()} className="border border-gray-800 rounded p-3 space-y-1 text-xs">
            <div className="flex items-center justify-between">
              <span className="bg-orange-900 text-orange-300 px-1.5 py-0.5 rounded">
                {getEnumLabel(inc.account.incidentType, INCIDENT_TYPE_LABELS)}
              </span>
              <span className={`px-1.5 py-0.5 rounded ${inc.account.resolved ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
                {inc.account.resolved ? 'Resuelto' : 'Pendiente'}
              </span>
            </div>
            <span className="text-gray-500">{formatTimestamp(inc.account.timestamp.toNumber())}</span>
            <p className="text-gray-300">{inc.account.description}</p>
            <div>
              <span className="text-gray-500">Reporter: </span>
              <TruncatedWallet wallet={inc.account.reporter.toBase58()} />
            </div>
          </div>
        ))}
      </div>
    </TiltCard>
  );
}
