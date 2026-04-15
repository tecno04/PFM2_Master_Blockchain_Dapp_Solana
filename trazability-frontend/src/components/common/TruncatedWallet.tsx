import { useState } from 'react';
import { truncateWallet } from '../../lib/formatters';

interface TruncatedWalletProps {
  wallet: string;
  chars?: number;
}

export default function TruncatedWallet({ wallet, chars = 4 }: TruncatedWalletProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(wallet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      onClick={handleCopy}
      title={wallet}
      className="font-mono text-xs text-gray-300 hover:text-white cursor-pointer"
    >
      {truncateWallet(wallet, chars)}
      {copied && <span className="ml-1 text-green-400 text-[10px]">copiado</span>}
    </button>
  );
}
