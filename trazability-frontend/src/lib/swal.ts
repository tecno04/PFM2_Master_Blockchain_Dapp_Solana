import Swal from 'sweetalert2';
import { getExplorerUrl } from './explorer';
import { EXPECTED_NETWORK } from '../solana/constants';

export const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
});

export function showSuccessSwal(txSignature: string) {
  const explorerUrl = getExplorerUrl(txSignature, EXPECTED_NETWORK);
  Swal.fire({
    icon: 'success',
    title: 'Transaccion confirmada',
    html: `<a href="${explorerUrl}" target="_blank" style="color: #6366f1;">Ver en Explorer</a>`,
    background: '#1f2937',
    color: '#f9fafb',
    confirmButtonColor: '#4f46e5',
  });
}

export function showErrorSwal(error: unknown) {
  const message = parseAnchorError(error);
  Swal.fire({
    icon: 'error',
    title: 'Error en la transaccion',
    text: message,
    background: '#1f2937',
    color: '#f9fafb',
    confirmButtonColor: '#4f46e5',
  });
}

function parseAnchorError(error: unknown): string {
  if (error instanceof Error) {
    const match = error.message.match(/Error Code: (\w+)/);
    if (match) return match[1];

    const msgMatch = error.message.match(/Error Message: (.+)/);
    if (msgMatch) return msgMatch[1];

    return error.message;
  }
  return 'Error desconocido';
}
