import { useEffect, useState } from "react";
import { getPrice } from "@/lib/irys-client";
import { getEthPrice } from "@/lib/coingecko";
import { formatPriceEth, getPriceInUsd } from "./utils";

export default function PricingTable() {
  const [ethPrice, setEthPrice] = useState<number>(0);
  const [pricePerMB, setPricePerMB] = useState<string>("");
  const [pricePerGB, setPricePerGB] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPricing = async () => {
      try {
        setLoading(true);
        
        // Fetch ETH price
        const price = await getEthPrice();
        setEthPrice(price);
        
        // 1 MB = 1024 * 1024 bytes
        const priceMB = await getPrice(1024 * 1024);
        setPricePerMB(priceMB.toString());
        
        // 1 GB = 1024 * 1024 * 1024 bytes
        const priceGB = await getPrice(1024 * 1024 * 1024);
        setPricePerGB(priceGB.toString());
      } catch (err) {
        console.error("Error fetching pricing:", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchPricing();
    
    // Update setiap 1 menit
    const interval = setInterval(fetchPricing, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <svg
          className="w-6 h-6 text-primary-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
          />
        </svg>
        <h3 className="text-lg font-bold text-gray-800">
          📊 Realtime Upload Pricing
        </h3>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <svg
            className="animate-spin h-8 w-8 text-primary-600"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-3 text-left text-sm text-gray-600 font-semibold rounded-tl-lg">
                    Size
                  </th>
                  <th className="px-4 py-3 text-right text-sm text-gray-600 font-semibold">
                    Price (ETH)
                  </th>
                  <th className="px-4 py-3 text-right text-sm text-gray-600 font-semibold rounded-tr-lg">
                    Price (USD)
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-100">
                  <td className="px-4 py-3 text-gray-700 font-medium">1 MB</td>
                  <td className="px-4 py-3 text-right font-mono text-gray-800">
                    {formatPriceEth(pricePerMB) || "0"} ETH
                  </td>
                  <td className="px-4 py-3 text-right text-gray-600">
                    {getPriceInUsd(pricePerMB, ethPrice) || "$0.00"}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 text-gray-700 font-semibold">1 GB</td>
                  <td className="px-4 py-3 text-right font-mono text-gray-800 font-semibold">
                    {formatPriceEth(pricePerGB) || "0"} ETH
                  </td>
                  <td className="px-4 py-3 text-right text-gray-600 font-semibold">
                    {getPriceInUsd(pricePerGB, ethPrice) || "$0.00"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex items-start gap-2">
            <svg
              className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-xs text-gray-500 italic">
              Harga diupdate otomatis setiap menit berdasarkan network Arbitrum One
            </p>
          </div>
        </>
      )}
    </div>
  );
}




