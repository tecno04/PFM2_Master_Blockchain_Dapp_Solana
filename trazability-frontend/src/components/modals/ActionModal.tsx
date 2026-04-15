import { type ReactNode } from 'react';
import { useSearchParams } from 'react-router';

interface ActionModalProps {
  title: string;
  children: ReactNode;
}

export default function ActionModal({ title, children }: ActionModalProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const isOpen = searchParams.get('openModal') === 'true';

  if (!isOpen) return null;

  const handleClose = () => {
    setSearchParams({});
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="bg-gray-900 border border-gray-700 rounded-lg w-full max-w-md mx-4 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-white text-xl leading-none"
          >
            &times;
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
