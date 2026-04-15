import { useMutation, useQueryClient } from '@tanstack/react-query';
import Swal from 'sweetalert2';
import { registerProducts } from '../../actions/products';
import { queryKeys } from '../queries/queryKeys';

export function useRegisterProducts(onSuccess?: () => void) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: registerProducts,
    onSuccess: ({ count, message }) => {
      Swal.fire({
        icon: 'success',
        title: count === 1 ? 'Producto registrado' : 'Productos encolados',
        text: message,
        background: '#1f2937',
        color: '#f9fafb',
        confirmButtonColor: '#4f46e5',
      });
      queryClient.refetchQueries({ queryKey: queryKeys.products() });
      queryClient.refetchQueries({ queryKey: queryKeys.shipments() });
      onSuccess?.();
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
}
