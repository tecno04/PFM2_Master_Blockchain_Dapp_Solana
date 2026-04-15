import { useMutation } from '@tanstack/react-query';
import { createNotification } from '../../actions/notifications';

export function useCreateNotification() {
  return useMutation({
    mutationFn: createNotification,
  });
}
