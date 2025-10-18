import { formatBalance } from "./utils";
import { ethToUsd, formatUsd } from "@/lib/coingecko";

interface WalletSectionProps {
  walletAddress: string;
  balance: string;
  ethPrice: number;
  onConnect: () => void;
}

export default function WalletSection({
  walletAddress,
  balance,
  ethPrice,
  onConnect,
}: WalletSectionProps) {
  if (!walletAddress) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="text-center">
          <svg
            className="w-16 h-16 text-primary-600 mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
            />
          </svg>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            Connect Wallet
          </h3>
          <p className="text-gray-600 mb-4">
            Connect wallet Anda untuk mulai upload file
          </p>
          <button onClick={onConnect} className="btn-primary">
            Connect MetaMask
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-4 mb-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600">Wallet Address:</p>
          <p className="font-mono text-sm text-gray-800">
            {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-600">ETH Balance (Arbitrum):</p>
          <p className="font-semibold text-gray-800 font-mono text-sm">
            {formatBalance(balance)} ETH
          </p>
          {ethPrice > 0 && parseFloat(formatBalance(balance)) > 0 && (
            <p className="text-xs text-gray-500">
              ≈ {formatUsd(ethToUsd(parseFloat(formatBalance(balance)), ethPrice))}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

