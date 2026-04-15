import { useState } from 'react';
import { useSearchParams } from 'react-router';
import ActionModal from './ActionModal';
import { useRecordGeoLocation } from '../../hooks/mutations/useRecordGeoLocation';
import { MOCK_LOCATIONS, MOCK_LOCATION_KEYS, toOnChainCoord } from '../../lib/mock-locations';

interface RecordGeoLocationModalProps {
  shipmentId: number;
}

export default function RecordGeoLocationModal({ shipmentId }: RecordGeoLocationModalProps) {
  const [, setSearchParams] = useSearchParams();
  const { mutate, isPending, error } = useRecordGeoLocation();
  const [selectedKey, setSelectedKey] = useState(MOCK_LOCATION_KEYS[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const location = MOCK_LOCATIONS[selectedKey];
    if (!location) return;

    mutate(
      {
        shipmentId,
        latitude: toOnChainCoord(location.lat),
        longitude: toOnChainCoord(location.lng),
      },
      { onSuccess: () => setSearchParams({}) },
    );
  };

  const preview = MOCK_LOCATIONS[selectedKey];

  return (
    <ActionModal title="Registrar Ubicacion">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs text-gray-400 mb-1">Ubicacion</label>
          <select
            value={selectedKey}
            onChange={(e) => setSelectedKey(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white text-sm"
          >
            {MOCK_LOCATION_KEYS.map((key) => (
              <option key={key} value={key}>
                {MOCK_LOCATIONS[key].label}
              </option>
            ))}
          </select>
        </div>
        {preview && (
          <p className="text-xs text-gray-500">
            Lat: {preview.lat.toFixed(4)}, Lng: {preview.lng.toFixed(4)}
          </p>
        )}
        {error && <p className="text-red-400 text-sm">{error instanceof Error ? error.message : 'Error desconocido'}</p>}
        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-gray-600 text-white py-2 rounded text-sm"
        >
          {isPending ? 'Procesando...' : 'Registrar Ubicacion'}
        </button>
      </form>
    </ActionModal>
  );
}
