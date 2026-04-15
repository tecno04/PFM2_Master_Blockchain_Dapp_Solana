import { useRef, useEffect, useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useNotifications } from '../../hooks/queries/useNotifications';
import { useMarkAllAsRead } from '../../hooks/mutations/useMarkAllAsRead';
import NotificationDetailModal from './NotificationDetailModal';
import type { AppNotification } from '../../actions/notifications';
import { formatTimestamp } from '../../lib/formatters';

export default function NotificationsDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState<AppNotification | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const { publicKey } = useWallet();
  const { data: notifications = [] } = useNotifications();
  const { mutate: markAllRead } = useMarkAllAsRead();

  const unread = notifications.filter((n) => !n.status);
  const unreadCount = unread.length;

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleMarkAllRead = () => {
    if (publicKey) markAllRead(publicKey.toBase58());
  };

  return (
    <>
      <div ref={ref} className="relative">
        {/* Bell button */}
        <button
          onClick={() => setIsOpen((v) => !v)}
          className="relative p-2 rounded-md text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
          aria-label="Notificaciones"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
          </svg>
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        {/* Dropdown */}
        {isOpen && (
          <div className="absolute right-0 mt-2 w-80 bg-gray-900 border border-gray-700 rounded-lg shadow-xl z-50 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
              <span className="text-sm font-semibold text-white">
                Notificaciones {unreadCount > 0 && <span className="text-indigo-400">({unreadCount})</span>}
              </span>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  Marcar todas leidas
                </button>
              )}
            </div>

            {/* List — solo no leídas */}
            <div className="max-h-80 overflow-y-auto divide-y divide-gray-800">
              {unread.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <svg className="w-8 h-8 text-gray-600 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
                  </svg>
                  <p className="text-gray-500 text-xs">Sin notificaciones nuevas</p>
                </div>
              ) : (
                unread.map((n) => (
                  <button
                    key={n.id_notif}
                    onClick={() => { setSelected(n); setIsOpen(false); }}
                    className="w-full text-left px-4 py-3 hover:bg-gray-800 transition-colors bg-indigo-950/30"
                  >
                    <div className="flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-400 flex-shrink-0" />
                      <div>
                        <p className="text-xs font-medium text-white">{n.title}</p>
                        <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">{n.description}</p>
                        <p className="text-[10px] text-gray-600 mt-1">
                          {formatTimestamp(new Date(n.createdAt).getTime() / 1000)}
                        </p>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal de detalle */}
      {selected && (
        <NotificationDetailModal
          notification={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}
