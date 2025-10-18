import { useState, useCallback, useEffect } from "react";
import {
  connectWallet,
  uploadFileToIrys,
  getWalletBalance,
  getPrice,
} from "@/lib/irys-client";
import { getEthPrice } from "@/lib/coingecko";
import { UploadedFile } from "@/types/FileUploader.types";
import PricingTable from "./PricingTable";
import WalletSection from "./WalletSection";
import UploadArea from "./UploadArea";
import UploadModal from "./UploadModal";

export default function FileUploader() {
  const [walletAddress, setWalletAddress] = useState<string>("");
  const [balance, setBalance] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const [error, setError] = useState<string>("");
  const [estimatedPrice, setEstimatedPrice] = useState<string>("");
  const [ethPrice, setEthPrice] = useState<number>(0);

  // Fetch ETH price saat component mount
  useEffect(() => {
    const fetchEthPrice = async () => {
      const price = await getEthPrice();
      setEthPrice(price);
    };
    fetchEthPrice();
    
    // Update setiap 1 menit
    const interval = setInterval(fetchEthPrice, 60000);
    return () => clearInterval(interval);
  }, []);

  // Connect wallet
  const handleConnectWallet = async () => {
    try {
      setError("");
      const { address } = await connectWallet();
      setWalletAddress(address);

      // Get wallet balance (ETH di Arbitrum One)
      const bal = await getWalletBalance();
      setBalance(bal.toString());
    } catch (err: any) {
      setError(err.message || "Gagal connect wallet");
    }
  };

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        const selectedFile = acceptedFiles[0];
        setFile(selectedFile);
        setError("");
        setUploadedFile(null);

        // Get estimated price
        if (walletAddress) {
          try {
            const price = await getPrice(selectedFile.size);
            setEstimatedPrice(price.toString());
          } catch (err) {
            console.error("Error getting price:", err);
          }
        }
      }
    },
    [walletAddress]
  );

  const handleUpload = async () => {
    if (!file) return;

    if (!walletAddress) {
      setError("Silakan connect wallet terlebih dahulu");
      return;
    }

    setUploading(true);
    setError("");

    try {
      const result = await uploadFileToIrys(file);

      setUploadedFile({
        id: result.id,
        url: result.url,
        name: file.name,
        size: file.size,
        type: file.type,
        timestamp: result.timestamp,
      });
      setFile(null);
      setEstimatedPrice("");

      // Update wallet balance
      const bal = await getWalletBalance();
      setBalance(bal.toString());
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan saat upload");
    } finally {
      setUploading(false);
    }
  };

  const handleCloseModal = () => {
    setFile(null);
    setEstimatedPrice("");
    setUploadedFile(null);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
<WalletSection
        walletAddress={walletAddress}
        balance={balance}
        ethPrice={ethPrice}
        onConnect={handleConnectWallet}
      />

      {walletAddress && <UploadArea onDrop={onDrop} />}

      {/* Error Message */}
      {error && (
        <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <svg
              className="w-5 h-5 text-red-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-red-700">{error}</p>
          </div>
        </div>
      )}

      <UploadModal
        file={file}
        uploading={uploading}
        estimatedPrice={estimatedPrice}
        ethPrice={ethPrice}
        uploadedFile={uploadedFile}
        onUpload={handleUpload}
        onClose={handleCloseModal}
      />

      <br></br>


      <PricingTable />
      
      
    </div>
  );
}

