import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { useWallet } from '@solana/wallet-adapter-react';
import { useProducts } from '../../hooks/queries/useProducts';
import { useActors } from '../../hooks/queries/useActors';
import { useConfig } from '../../hooks/queries/useConfig';
import { useCreateShipment } from '../../hooks/mutations/useCreateShipment';
import { truncateWallet } from '../../lib/formatters';
import type { IdlAccounts, ProgramAccount } from '@coral-xyz/anchor';
import type { TrazabilitySol } from '../../solana/idl/trazability_sol';

type ProductAccount = ProgramAccount<IdlAccounts<TrazabilitySol>['product']>;
type ActorAccount = ProgramAccount<IdlAccounts<TrazabilitySol>['actor']>;

export default function CreateShipmentModal() {
  const [searchParams, setSearchParams] = useSearchParams();
  const isOpen = searchParams.get('OpenModalShipment') === 'true';
  const { publicKey } = useWallet();

  const { data: products = [] } = useProducts();
  const { data: actors = [] } = useActors({ status: 'approved' });
  const { data: config } = useConfig();
  const { mutate, isPending } = useCreateShipment();

  const [step, setStep] = useState(1);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [carrier, setCarrier] = useState('');
  const [hub, setHub] = useState('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [requiresColdChain, setRequiresColdChain] = useState(false);

  const handleClose = () => {
    const params = new URLSearchParams(searchParams);
    params.delete('OpenModalShipment');
    setSearchParams(params);
    resetForm();
  };

  const resetForm = () => {
    setStep(1);
    setSelectedProductId(null);
    setCarrier('');
    setHub('');
    setOrigin('');
    setDestination('');
    setRequiresColdChain(false);
  };

  if (!isOpen) return null;

  const availableProducts = products.filter((p: ProductAccount) => !p.account.isDelivered);

  const carriers = actors.filter((a: ActorAccount) => {
    if (!a.account?.role) return false;
    const roleKey = Object.keys(a.account.role)[0];
    return roleKey === 'carrier';
  });

  const hubs = actors.filter((a: ActorAccount) => {
    if (!a.account?.role) return false;
    const roleKey = Object.keys(a.account.role)[0];
    return roleKey === 'hub';
  });

  const selectedProduct = availableProducts.find(
    (p: ProductAccount) => p.account.id.toNumber() === selectedProductId
  );

  const recipientWallet = selectedProduct?.account.wallet.toBase58() ?? '';

  const senderActor = actors.find(
    (a: ActorAccount) => publicKey && a.account.wallet.toBase58() === publicKey.toBase58()
  );

  const recipientActor = actors.find(
    (a: ActorAccount) => a.account.wallet.toBase58() === recipientWallet
  );

  const selectedCarrierActor = carriers.find(
    (a: ActorAccount) => a.account.wallet.toBase58() === carrier
  );

  const selectedHubActor = hubs.find(
    (a: ActorAccount) => a.account.wallet.toBase58() === hub
  );

  const canGoToStep2 = selectedProductId !== null;
  const canGoToStep3 = carrier !== '' && hub !== '' && origin.trim() !== '' && destination.trim() !== '';

  const goToStep2 = () => {
    if (senderActor && origin === '') {
      setOrigin(senderActor.account.address);
    }
    if (recipientActor && destination === '') {
      setDestination(recipientActor.account.address);
    }
    setStep(2);
  };

  const handleSubmit = () => {
    if (!publicKey || !config || selectedProductId === null || !recipientWallet || !hub) return;

    const shipmentId = config.shipmentCount.toNumber();

    mutate({
      shipmentId,
      productId: selectedProductId,
      recipient: recipientWallet,
      carrier,
      hub,
      origin: origin.trim(),
      destination: destination.trim(),
      requiresColdChain,
    }, {
      onSettled: () => handleClose(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="bg-gray-900 border border-gray-700 rounded-lg w-full max-w-2xl mx-4 p-6 space-y-4 max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Crear Envio</h3>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-white text-xl leading-none"
          >
            &times;
          </button>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 text-sm">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-medium text-sm ${
                  step === s
                    ? 'bg-indigo-500 text-white'
                    : step > s
                      ? 'bg-green-500/20 text-green-400'
                      : 'bg-gray-700 text-gray-400'
                }`}
              >
                {step > s ? '\u2713' : s}
              </div>
              {s < 3 && (
                <div className={`w-12 h-0.5 ${step > s ? 'bg-green-500/40' : 'bg-gray-700'}`} />
              )}
            </div>
          ))}
          <span className="ml-2 text-gray-400">
            {step === 1 && 'Seleccionar producto'}
            {step === 2 && 'Configurar envio'}
            {step === 3 && 'Resumen'}
          </span>
        </div>

        {/* Step 1: Select product */}
        {step === 1 && (
          <div className="overflow-y-auto flex-1 space-y-2 pr-1">
            {availableProducts.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-4">No hay productos disponibles.</p>
            ) : (
              availableProducts.map((product: ProductAccount) => {
                const id = product.account.id.toNumber();
                return (
                  <label
                    key={id}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedProductId === id
                        ? 'border-indigo-500/50 bg-indigo-500/10'
                        : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
                    }`}
                  >
                    <input
                      type="radio"
                      name="product"
                      checked={selectedProductId === id}
                      onChange={() => setSelectedProductId(id)}
                      className="accent-indigo-500 w-4 h-4 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm truncate">{product.account.name}</span>
                        {product.account.isIot && (
                          <span className="text-xs px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-400 shrink-0">
                            IoT
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 truncate">{product.account.description}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-mono">${product.account.price.toNumber().toLocaleString()}</div>
                      <div className="text-xs text-gray-500">x{product.account.quantity}</div>
                    </div>
                  </label>
                );
              })
            )}
          </div>
        )}

        {/* Step 2: Carrier + Hub + Geo-location */}
        {step === 2 && (
          <div className="overflow-y-auto flex-1 space-y-4 pr-1">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Transportista</label>
              <select
                value={carrier}
                onChange={(e) => setCarrier(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white"
              >
                <option value="">Seleccionar transportista</option>
                {carriers.map((a: ActorAccount) => {
                  const wallet = a.account.wallet.toBase58();
                  return (
                    <option key={wallet} value={wallet}>
                      {a.account.firstName} {a.account.lastName} — {truncateWallet(wallet)}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Hub logistico</label>
              <select
                value={hub}
                onChange={(e) => setHub(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white"
              >
                <option value="">Seleccionar hub</option>
                {hubs.map((a: ActorAccount) => {
                  const wallet = a.account.wallet.toBase58();
                  return (
                    <option key={wallet} value={wallet}>
                      {a.account.firstName} {a.account.lastName} — {truncateWallet(wallet)}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Origen</label>
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="Ej: Buenos Aires, Argentina"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Destino</label>
              {!recipientActor && recipientWallet && (
                <p className="text-xs text-yellow-400 mb-1">
                  El destinatario no esta registrado. Ingrese la direccion manualmente.
                </p>
              )}
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Ej: Cordoba, Argentina"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500"
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={requiresColdChain}
                onChange={(e) => setRequiresColdChain(e.target.checked)}
                className="accent-indigo-500 w-4 h-4"
              />
              <span className="text-sm text-gray-300">Requiere cadena de frio</span>
            </label>
          </div>
        )}

        {/* Step 3: Summary */}
        {step === 3 && (
          <div className="overflow-y-auto flex-1 space-y-3 pr-1">
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 space-y-3">
              <h4 className="text-sm font-medium text-gray-300">Producto</h4>
              {selectedProduct && (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white text-sm font-medium">{selectedProduct.account.name}</p>
                    <p className="text-xs text-gray-400">{selectedProduct.account.description}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-mono">${selectedProduct.account.price.toNumber().toLocaleString()}</div>
                    <div className="text-xs text-gray-500">x{selectedProduct.account.quantity}</div>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 space-y-3">
              <h4 className="text-sm font-medium text-gray-300">Actores</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-500">Destinatario:</span>
                  {recipientActor ? (
                    <p className="text-white">
                      {recipientActor.account.firstName} {recipientActor.account.lastName}
                      <span className="text-gray-500 ml-1 text-xs font-mono">({truncateWallet(recipientWallet)})</span>
                    </p>
                  ) : (
                    <p className="text-white font-mono text-xs">{truncateWallet(recipientWallet, 8)}</p>
                  )}
                </div>
                <div>
                  <span className="text-gray-500">Transportista:</span>
                  {selectedCarrierActor ? (
                    <p className="text-white">
                      {selectedCarrierActor.account.firstName} {selectedCarrierActor.account.lastName}
                      <span className="text-gray-500 ml-1 text-xs font-mono">({truncateWallet(carrier)})</span>
                    </p>
                  ) : (
                    <p className="text-white font-mono text-xs">{truncateWallet(carrier, 8)}</p>
                  )}
                </div>
                <div>
                  <span className="text-gray-500">Hub logistico:</span>
                  {selectedHubActor ? (
                    <p className="text-white">
                      {selectedHubActor.account.firstName} {selectedHubActor.account.lastName}
                      <span className="text-gray-500 ml-1 text-xs font-mono">({truncateWallet(hub)})</span>
                    </p>
                  ) : (
                    <p className="text-white font-mono text-xs">{truncateWallet(hub, 8)}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 space-y-2">
              <h4 className="text-sm font-medium text-gray-300">Geo-ubicacion</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-gray-500">Origen:</span>
                  <p className="text-white">{origin}</p>
                </div>
                <div>
                  <span className="text-gray-500">Destino:</span>
                  <p className="text-white">{destination}</p>
                </div>
              </div>
              {requiresColdChain && (
                <span className="inline-block text-xs px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-400 mt-1">
                  Cadena de frio
                </span>
              )}
            </div>
          </div>
        )}

        {/* Navigation buttons */}
        <div className="flex gap-3">
          {step > 1 && (
            <button
              onClick={() => setStep(step - 1)}
              className="flex-1 py-2.5 rounded-lg font-medium text-white bg-gray-700 hover:bg-gray-600 transition-colors"
            >
              Atras
            </button>
          )}

          {step < 3 && (
            <button
              onClick={() => step === 1 ? goToStep2() : setStep(step + 1)}
              disabled={(step === 1 && !canGoToStep2) || (step === 2 && !canGoToStep3)}
              className="flex-1 py-2.5 rounded-lg font-medium text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                background: 'linear-gradient(to right, #6366f1, #8b5cf6)',
              }}
            >
              Siguiente
            </button>
          )}

          {step === 3 && (
            <button
              onClick={handleSubmit}
              disabled={isPending}
              className="flex-1 py-2.5 rounded-lg font-medium text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                background: isPending ? '#374151' : 'linear-gradient(to right, #ef4444cc, #eab308cc, #22c55ecc)',
              }}
            >
              {isPending ? 'Creando envio...' : 'Crear Envio'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
