import { useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useMarkAsRead } from '../../hooks/mutations/useMarkAsRead';
import { formatTimestamp } from '../../lib/formatters';
import type { AppNotification } from '../../actions/notifications';

interface NotificationDetailModalProps {
  notification: AppNotification;
  onClose: () => void;
}

export default function NotificationDetailModal({ notification, onClose }: NotificationDetailModalProps) {
  const { publicKey } = useWallet();
  const { mutate: markRead } = useMarkAsRead();

  useEffect(() => {
    if (!notification.status && publicKey) {
      markRead({ id: notification.id_notif, wallet: publicKey.toBase58() });
    }
  }, [markRead, notification, publicKey]);

  return (
    <div className="fixed inset-0 grid place-items-center z-200 items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-gray-900 border border-gray-700 rounded-xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-base font-semibold text-white pr-4">{notification.title}</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white transition-colors shrink-0"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <p className="text-sm text-gray-300 leading-relaxed mb-4">{notification.description}</p>

        <p className="text-xs text-gray-500">
          {formatTimestamp(new Date(notification.createdAt).getTime() / 1000)}
        </p>

        <button
          onClick={onClose}
          className="mt-5 w-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm py-2 rounded-lg font-medium transition-colors"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}
