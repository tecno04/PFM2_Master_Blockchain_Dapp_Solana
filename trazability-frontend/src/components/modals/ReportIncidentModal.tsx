import { useState } from 'react';
import { useSearchParams } from 'react-router';
import ActionModal from './ActionModal';
import { useReportIncident } from '../../hooks/mutations/useReportIncident';
import { INCIDENT_TYPE_LABELS } from '../../lib/formatters';
import type { IncidentType } from '../../interfaces';

interface ReportIncidentModalProps {
  shipmentId: number;
  incidentId: number;
}

const INCIDENT_TYPES = Object.keys(INCIDENT_TYPE_LABELS);

export default function ReportIncidentModal({ shipmentId, incidentId }: ReportIncidentModalProps) {
  const [, setSearchParams] = useSearchParams();
  const { mutate, isPending, error } = useReportIncident();

  const [type, setType] = useState(INCIDENT_TYPES[0]);
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const typeObj = { [type]: {} } as unknown as IncidentType;
    mutate(
      { shipmentId, incidentId, incidentType: typeObj, description },
      { onSuccess: () => setSearchParams({}) },
    );
  };

  return (
    <ActionModal title="Reportar Incidente">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs text-gray-400 mb-1">Tipo</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white text-sm"
          >
            {INCIDENT_TYPES.map((t) => (
              <option key={t} value={t}>{INCIDENT_TYPE_LABELS[t]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Descripcion</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            maxLength={500}
            rows={3}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white text-sm"
          />
        </div>
        {error && <p className="text-red-400 text-sm">{error instanceof Error ? error.message : 'Error desconocido'}</p>}
        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-orange-600 hover:bg-orange-700 disabled:bg-gray-600 text-white py-2 rounded text-sm"
        >
          {isPending ? 'Procesando...' : 'Reportar Incidente'}
        </button>
      </form>
    </ActionModal>
  );
}
