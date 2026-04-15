import TiltCard from '../common/TiltCard';
import { formatPrice, formatTimestamp } from '../../lib/formatters';

interface ShipmentProductInfoProps {
  product: {
    name: string;
    price: { toNumber: () => number };
    description: string;
    quantity: number;
    sku: number;
    purchaseDate: { toNumber: () => number };
    isIot: boolean;
    isDelivered: boolean;
  };
}

export default function ShipmentProductInfo({ product }: ShipmentProductInfoProps) {
  return (
    <TiltCard className="bg-gray-900 border border-gray-800 rounded-lg p-4 space-y-3" glareColor="rgba(99,102,241,0.08)" tiltMax={6} scale={1.005}>
      <h2 className="text-lg font-semibold">Producto</h2>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <span className="text-gray-500">Nombre</span>
          <p className="text-white">{product.name}</p>
        </div>
        <div>
          <span className="text-gray-500">Precio</span>
          <p className="text-white">{formatPrice(product.price.toNumber())}</p>
        </div>
        <div>
          <span className="text-gray-500">Cantidad</span>
          <p className="text-white">{product.quantity}</p>
        </div>
        <div>
          <span className="text-gray-500">SKU</span>
          <p className="text-white">{product.sku}</p>
        </div>
        <div>
          <span className="text-gray-500">Fecha de compra</span>
          <p className="text-white">{formatTimestamp(product.purchaseDate.toNumber())}</p>
        </div>
        <div className="flex items-center gap-2">
          {product.isIot && (
            <span className="bg-blue-900 text-blue-300 px-1.5 py-0.5 rounded text-xs">IoT</span>
          )}
          {product.isDelivered && (
            <span className="bg-green-900 text-green-300 px-1.5 py-0.5 rounded text-xs">Entregado</span>
          )}
        </div>
      </div>

      <div>
        <span className="text-gray-500 text-sm">Descripcion</span>
        <p className="text-gray-300 text-sm">{product.description}</p>
      </div>
    </TiltCard>
  );
}
