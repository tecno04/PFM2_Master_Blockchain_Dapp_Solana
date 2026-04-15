import type { ProgramAccount, IdlAccounts } from '@coral-xyz/anchor';
import type { TrazabilitySol } from '../../../solana/idl/trazability_sol';

type ProductAccount = IdlAccounts<TrazabilitySol>['product'];

interface ProductsTableProps {
  products: ProgramAccount<ProductAccount>[];
}

export default function ProductsTable({ products }: ProductsTableProps) {
  if (products.length === 0) {
    return <p className="text-gray-400 text-center py-8">No hay productos registrados.</p>;
  }

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left text-gray-400 border-b border-gray-700">
          <th className="pb-2 pr-3">ID</th>
          <th className="pb-2 pr-3">Nombre</th>
          <th className="pb-2 pr-3">Precio</th>
          <th className="pb-2 pr-3">Cant.</th>
          <th className="pb-2 pr-3">SKU</th>
          <th className="pb-2 pr-3">IoT</th>
          <th className="pb-2">Entregado</th>
        </tr>
      </thead>
      <tbody>
        {products.map((p) => (
          <tr key={p.publicKey.toBase58()} className="border-b border-gray-800 hover:bg-gray-800/50">
            <td className="py-2 pr-3 font-mono">{p.account.id.toNumber()}</td>
            <td className="py-2 pr-3">{p.account.name}</td>
            <td className="py-2 pr-3 font-mono">${p.account.price.toNumber().toLocaleString()}</td>
            <td className="py-2 pr-3 text-center">{p.account.quantity}</td>
            <td className="py-2 pr-3 font-mono">{p.account.sku}</td>
            <td className="py-2 pr-3">
              <span className={`text-xs px-1.5 py-0.5 rounded ${p.account.isIot ? 'bg-cyan-500/20 text-cyan-400' : 'bg-gray-700 text-gray-400'}`}>
                {p.account.isIot ? 'Si' : 'No'}
              </span>
            </td>
            <td className="py-2">
              <span className={`text-xs px-1.5 py-0.5 rounded ${p.account.isDelivered ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                {p.account.isDelivered ? 'Si' : 'No'}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
