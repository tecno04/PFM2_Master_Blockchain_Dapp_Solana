import { useState } from 'react';
import ActorList from './ActorList';
import ActorShipments from './ActorShipments';

const TABS = [
  { label: 'Transportistas', role: 'carrier' },
  { label: 'Centrales de Distribucion', role: 'hub' },
  { label: 'Remitentes', role: 'sender' },
] as const;

export default function InspectorTabs() {
  const [activeTab, setActiveTab] = useState(0);
  const [selectedActor, setSelectedActor] = useState<{ wallet: string; role: string } | null>(null);

  const handleSelectActor = (wallet: string) => {
    setSelectedActor({ wallet, role: TABS[activeTab].role });
  };

  const handleTabChange = (index: number) => {
    setActiveTab(index);
    setSelectedActor(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 border-b border-gray-800 pb-2">
        {TABS.map((tab, i) => (
          <button
            key={tab.role}
            onClick={() => handleTabChange(i)}
            className={`px-3 py-1.5 text-sm rounded-t font-medium transition-colors ${
              activeTab === i
                ? 'bg-gray-800 text-white'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <ActorList role={TABS[activeTab].role} onSelectActor={handleSelectActor} />

      {selectedActor && (
        <div className="mt-6 border-t border-gray-800 pt-4">
          <button
            onClick={() => setSelectedActor(null)}
            className="text-gray-400 hover:text-white text-xs mb-3"
          >
            &larr; Volver a la lista
          </button>
          <ActorShipments actorWallet={selectedActor.wallet} actorRole={selectedActor.role} />
        </div>
      )}
    </div>
  );
}
