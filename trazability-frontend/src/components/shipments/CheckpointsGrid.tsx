import { getEnumLabel, CHECKPOINT_TYPE_LABELS, formatTimestamp } from '../../lib/formatters';
import TruncatedWallet from '../common/TruncatedWallet';
import TiltCard from '../common/TiltCard';

interface CheckpointAccount {
  account: {
    id: { toNumber: () => number };
    checkpointType: Record<string, unknown>;
    location: string;
    timestamp: { toNumber: () => number };
    metadata: string;
    temperature: number;
    humidity: number;
    actor: { toBase58: () => string };
  };
}

interface CheckpointsGridProps {
  checkpoints: CheckpointAccount[];
}

export default function CheckpointsGrid({ checkpoints }: CheckpointsGridProps) {
  if (checkpoints.length === 0) {
    return (
      <TiltCard className="bg-gray-900 border border-gray-800 rounded-lg p-4" glareColor="rgba(99,102,241,0.08)" tiltMax={6} scale={1.005}>
        <h3 className="text-sm font-semibold mb-2">Checkpoints</h3>
        <p className="text-gray-500 text-xs">Sin checkpoints registrados.</p>
      </TiltCard>
    );
  }

  return (
    <TiltCard className="bg-gray-900 border border-gray-800 rounded-lg p-4" glareColor="rgba(99,102,241,0.08)" tiltMax={6} scale={1.005}>
      <h3 className="text-sm font-semibold mb-3">Checkpoints ({checkpoints.length})</h3>
      <div className="space-y-3">
        {checkpoints.map((cp) => (
          <div key={cp.account.id.toNumber()} className="border border-gray-800 rounded p-3 space-y-1 text-xs">
            <div className="flex items-center justify-between">
              <span className="bg-purple-900 text-purple-300 px-1.5 py-0.5 rounded">
                {getEnumLabel(cp.account.checkpointType, CHECKPOINT_TYPE_LABELS)}
              </span>
              <span className="text-gray-500">{formatTimestamp(cp.account.timestamp.toNumber())}</span>
            </div>
            <p className="text-gray-300">{cp.account.location}</p>
            <div className="flex gap-3 text-gray-400">
              <span>Temp: {(cp.account.temperature / 10).toFixed(1)}C</span>
              <span>Humedad: {cp.account.humidity}%</span>
            </div>
            {cp.account.metadata && (
              <p className="text-gray-500">{cp.account.metadata}</p>
            )}
            <div>
              <span className="text-gray-500">Actor: </span>
              <TruncatedWallet wallet={cp.account.actor.toBase58()} />
            </div>
          </div>
        ))}
      </div>
    </TiltCard>
  );
}
