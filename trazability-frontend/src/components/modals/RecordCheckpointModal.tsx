import { useState } from 'react';
import { useSearchParams } from 'react-router';
import ActionModal from './ActionModal';
import { useRecordCheckpoint } from '../../hooks/mutations/useRecordCheckpoint';
import { CHECKPOINT_TYPE_LABELS } from '../../lib/formatters';
import type { CheckpointType } from '../../interfaces';

interface RecordCheckpointModalProps {
  shipmentId: number;
  checkpointId: number;
}

const CHECKPOINT_TYPES = Object.keys(CHECKPOINT_TYPE_LABELS);

export default function RecordCheckpointModal({ shipmentId, checkpointId }: RecordCheckpointModalProps) {
  const [, setSearchParams] = useSearchParams();
  const { mutate, isPending, error } = useRecordCheckpoint();

  const [location, setLocation] = useState('');
  const [type, setType] = useState(CHECKPOINT_TYPES[0]);
  const [metadata, setMetadata] = useState('');
  const [temperature, setTemperature] = useState(0);
  const [humidity, setHumidity] = useState(50);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const typeObj = { [type]: {} } as unknown as CheckpointType;
    mutate(
      { shipmentId, checkpointId, location, checkpointType: typeObj, metadata, temperature, humidity },
      { onSuccess: () => setSearchParams({}) },
    );
  };

  return (
    <ActionModal title="Registrar Checkpoint">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs text-gray-400 mb-1">Ubicacion</label>
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
            maxLength={100}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Tipo</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white text-sm"
          >
            {CHECKPOINT_TYPES.map((t) => (
              <option key={t} value={t}>{CHECKPOINT_TYPE_LABELS[t]}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Temp (x10)</label>
            <input
              type="number"
              value={temperature}
              onChange={(e) => setTemperature(Number(e.target.value))}
              className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Humedad %</label>
            <input
              type="number"
              value={humidity}
              min={0}
              max={100}
              onChange={(e) => setHumidity(Number(e.target.value))}
              className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Metadata</label>
          <textarea
            value={metadata}
            onChange={(e) => setMetadata(e.target.value)}
            maxLength={500}
            rows={2}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white text-sm"
          />
        </div>
        {error && <p className="text-red-400 text-sm">{error instanceof Error ? error.message : 'Error desconocido'}</p>}
        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white py-2 rounded text-sm"
        >
          {isPending ? 'Procesando...' : 'Registrar Checkpoint'}
        </button>
      </form>
    </ActionModal>
  );
}
