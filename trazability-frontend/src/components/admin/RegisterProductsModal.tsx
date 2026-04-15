import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { useWallet } from '@solana/wallet-adapter-react';
import seedProducts from '../../../products/seed.json';
import type { ProductPayload } from '../../interfaces';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import Swal from 'sweetalert2';
import { RegisterMultiProducts, RegisterProductSingle } from '../../actions/products';
import { queryKeys } from '../../hooks/queries/queryKeys';

type SeedProduct = Omit<ProductPayload, 'adminWallet'>;

const products: SeedProduct[] = seedProducts;

export default function RegisterProductsModal() {
  const [searchParams, setSearchParams] = useSearchParams();
  const isOpen = searchParams.get('OpenModalAdmin') === 'true';
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const { publicKey } = useWallet();

  const handleClose = () => {
    const params = new URLSearchParams(searchParams);
    params.delete('OpenModalAdmin');
    setSearchParams(params);
    setSelected(new Set());
  };

  const queryClient = useQueryClient();

  const { mutate, isPending} = useMutation({
    mutationFn: RegisterProductSingle,
    onSuccess: () => {
      Swal.fire({
        icon: 'success',
        title: 'Producto registrado',
        text: 'El producto fue registrado correctamente.',
        background: '#1f2937',
        color: '#f9fafb',
        confirmButtonColor: '#4f46e5',
      });
      queryClient.refetchQueries({ queryKey: queryKeys.products() });
      queryClient.refetchQueries({ queryKey: queryKeys.shipments() });
      handleClose();
    },
    onError: (error) => {
      Swal.fire({
        icon: 'error',
        title: 'Error al registrar',
        text: error instanceof Error ? error.message : 'Error desconocido',
        background: '#1f2937',
        color: '#f9fafb',
        confirmButtonColor: '#4f46e5',
      });
    },
  });

  const { mutate: MultiMutate, isPending: MultiMutatePending } = useMutation({
    mutationFn: RegisterMultiProducts,
    onSuccess: () => {
      Swal.fire({
        icon: 'success',
        title: 'Productos Encolados',
        text: 'Los productos fueron encolados correctamente',
        background: '#1f2937',
        color: '#f9fafb',
        confirmButtonColor: '#4f46e5',
      });
      queryClient.refetchQueries({ queryKey: queryKeys.products() });
      queryClient.refetchQueries({ queryKey: queryKeys.shipments() });
      handleClose();
    },
    onError: (error) => {
      Swal.fire({
        icon: 'error',
        title: 'Error al encolar los productos',
        text: error instanceof Error ? error.message : 'Error desconocido',
        background: '#1f2937',
        color: '#f9fafb',
        confirmButtonColor: '#4f46e5',
      });
    }
  });

  if (!isOpen) return null;

  const toggleProduct = (productId: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === products.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(products.map((p) => p.productId)));
    }
  };

  const handleRegister = () => {
    
    if (selected.size === 0 || !publicKey) return;

    if(selected.size === 1){
      const selectedProducts = products.filter((p) => selected.has(p.productId));
      const product = {
        "productId": selectedProducts[0].productId,
        "name": selectedProducts[0].name,
        "price": selectedProducts[0].price,
        "description": selectedProducts[0].description,
        "quantity": selectedProducts[0].quantity,
        "sku": selectedProducts[0].sku,
        "purchaseDate": selectedProducts[0].purchaseDate,
        "isIot": selectedProducts[0].isIot,
        "wallet": selectedProducts[0].wallet,
        "adminWallet": publicKey.toBase58()
      };
      mutate(product);
    }else {
      const selectedProducts = products.filter((p) => selected.has(p.productId));
      const multi = {
        adminWallet: publicKey.toBase58(),
        products: selectedProducts
      }
      MultiMutate({
        adminWallet: multi.adminWallet,
        products: multi.products
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="bg-gray-900 border border-gray-700 rounded-lg w-full max-w-2xl mx-4 p-6 space-y-4 max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Registrar Productos</h3>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-white text-xl leading-none"
          >
            &times;
          </button>
        </div>

        <div className="flex items-center justify-between text-sm">
          <button
            onClick={toggleAll}
            className="text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            {selected.size === products.length ? 'Deseleccionar todos' : 'Seleccionar todos'}
          </button>
          <span className="text-gray-400">
            {selected.size} de {products.length} seleccionados
          </span>
        </div>

        <div className="overflow-y-auto flex-1 space-y-2 pr-1">
          {products.map((product) => (
            <label
              key={product.productId}
              className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                selected.has(product.productId)
                  ? 'border-indigo-500/50 bg-indigo-500/10'
                  : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
              }`}
            >
              <input
                type="checkbox"
                checked={selected.has(product.productId)}
                onChange={() => toggleProduct(product.productId)}
                className="accent-indigo-500 w-4 h-4 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm truncate">{product.name}</span>
                  {product.isIot && (
                    <span className="text-xs px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-400 shrink-0">
                      IoT
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-400 truncate">{product.description}</p>
              </div>
              <div className="text-right shrink-0">
                <div className="text-sm font-mono">${product.price.toLocaleString()}</div>
                <div className="text-xs text-gray-500">x{product.quantity}</div>
              </div>
            </label>
          ))}
        </div>

        <button
          onClick={handleRegister}
          disabled={selected.size === 0 || isPending || MultiMutatePending}
          className="w-full py-2.5 rounded-lg font-medium text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            background: selected.size > 0
              ? 'linear-gradient(to right, #ef4444cc, #eab308cc, #22c55ecc)'
              : '#374151',
          }}
        >
          {
            isPending ? "Registrando ..." : MultiMutatePending ? "Encolando ..." : "Registrar"
          }
        </button>
      </div>
    </div>
  );
}
