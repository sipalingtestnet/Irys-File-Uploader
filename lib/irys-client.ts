import { WebUploader } from "@irys/web-upload";
import { WebArbitrum } from "@irys/web-upload-ethereum";
import { EthersV6Adapter } from "@irys/web-upload-ethereum-ethers-v6";
import { ethers } from "ethers";

export interface UploadResponse {
  id: string;
  timestamp: number;
  url: string;
}

// Arbitrum One Network Configuration
const ARBITRUM_ONE = {
  chainId: "0xa4b1", // 42161 in hexf
  chainName: "Arbitrum One",
  nativeCurrency: {
    name: "Ether",
    symbol: "ETH",
    decimals: 18,
  },
  rpcUrls: ["https://arb1.arbitrum.io/rpc"],
  blockExplorerUrls: ["https://arbiscan.io"],
};

/**
 * Check dan switch ke Arbitrum One network jika diperlukan
 */
export async function ensureArbitrumNetwork() {
  if (typeof window.ethereum === "undefined") {
    throw new Error("Wallet tidak ditemukan");
  }

  try {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const network = await provider.getNetwork();

    // Check jika sudah di Arbitrum One (chainId: 42161)
    if (network.chainId !== 42161n) {
      console.log(`Current network: ${network.chainId}, switching to Arbitrum One...`);
      
      try {
        // Try to switch ke Arbitrum One
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: ARBITRUM_ONE.chainId }],
        });
      } catch (switchError: any) {
        // Error code 4902 berarti network belum ditambahkan
        if (switchError.code === 4902) {
          console.log("Adding Arbitrum One network...");
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [ARBITRUM_ONE],
          });
        } else {
          throw switchError;
        }
      }
    }

    return true;
  } catch (error: any) {
    console.error("Error ensuring Arbitrum network:", error);
    throw new Error(
      error?.message || "Gagal switch ke Arbitrum One. Silakan switch manual di MetaMask."
    );
  }
}

/**
 * Connect wallet menggunakan MetaMask atau wallet browser lainnya
 */
export async function connectWallet() {
  if (typeof window.ethereum === "undefined") {
    throw new Error(
      "Wallet tidak ditemukan. Silakan install MetaMask atau wallet lainnya."
    );
  }

  try {
    // Request account access
    const provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    
    // Ensure we're on Arbitrum One
    await ensureArbitrumNetwork();
    
    const signer = await provider.getSigner();
    const address = await signer.getAddress();
    const network = await provider.getNetwork();

    console.log(`Connected to wallet: ${address}`);
    console.log(`Network: ${network.name} (Chain ID: ${network.chainId})`);

    return { provider, signer, address };
  } catch (error: any) {
    console.error("Error connecting wallet:", error);
    throw new Error(error?.message || "Gagal connect ke wallet");
  }
}

/**
 * Get ETH balance di wallet Arbitrum One
 */
export async function getWalletBalance() {
  if (typeof window.ethereum === "undefined") {
    throw new Error("Wallet tidak ditemukan");
  }

  try {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const address = await signer.getAddress();
    
    // Get balance ETH di Arbitrum One
    const balance = await provider.getBalance(address);
    
    return balance;
  } catch (error: any) {
    console.error("Error getting wallet balance:", error);
    throw new Error(error?.message || "Gagal mendapatkan balance");
  }
}

/**
 * Membuat Irys uploader menggunakan wallet browser
 */
export async function getIrysUploader() {
  if (typeof window.ethereum === "undefined") {
    throw new Error(
      "Wallet tidak ditemukan. Silakan install MetaMask atau wallet lainnya."
    );
  }

  try {
    const provider = new ethers.BrowserProvider(window.ethereum);
    
    // Ensure we're on Arbitrum One
    await ensureArbitrumNetwork();
    
    // Connect ke Irys mainnet menggunakan Arbitrum One
    // WebArbitrum = menggunakan ETH di Arbitrum One, BUKAN ETH di Ethereum L1
    const irysUploader = await WebUploader(WebArbitrum).withAdapter(
      EthersV6Adapter(provider)
    );

    console.log(`Connected to Irys with address: ${irysUploader.address}`);
    console.log(`Using Arbitrum One network for payments`);

    return irysUploader;
  } catch (error: any) {
    console.error("Error connecting to Irys:", error);
    throw new Error(error?.message || "Gagal connect ke Irys");
  }
}

/**
 * Upload file ke Irys dari browser dengan auto-funding jika diperlukan
 */
export async function uploadFileToIrys(
  file: File
): Promise<UploadResponse> {
  let price: any = null;
  
  try {
    const irys = await getIrysUploader();

    // Get price untuk file ini
    price = await irys.getPrice(file.size);
    console.log(`Upload price: ${price.toString()} atomic units`);

    // Check balance - ALWAYS refresh balance before checking
    const balance = await irys.getLoadedBalance();
    console.log(`Current Irys balance: ${balance.toString()} atomic units`);

    // Convert ke BigInt untuk comparison yang akurat
    const priceBigInt = BigInt(price.toString());
    const balanceBigInt = BigInt(balance.toString());

    // Jika balance tidak cukup, fund dulu
    if (balanceBigInt < priceBigInt) {
      const amountToFund = priceBigInt - balanceBigInt;
      
      // Tambahkan 20% buffer untuk gas fee dan extra safety
      const fundAmount = (amountToFund * BigInt(120)) / BigInt(100);
      
      console.log(`⚠️ Insufficient balance!`);
      console.log(`  - Required: ${priceBigInt.toString()} atomic units (${ethers.formatEther(priceBigInt)} ETH)`);
      console.log(`  - Current: ${balanceBigInt.toString()} atomic units (${ethers.formatEther(balanceBigInt)} ETH)`);
      console.log(`  - Need to fund: ${fundAmount.toString()} atomic units (${ethers.formatEther(fundAmount)} ETH)`);
      
      try {
        const fundTx = await irys.fund(fundAmount);
        console.log("✅ Funding successful:", fundTx);
        
        // Verify balance after funding
        const newBalance = await irys.getLoadedBalance();
        const newBalanceBigInt = BigInt(newBalance.toString());
        console.log(`✅ New Irys balance after funding: ${newBalance.toString()} atomic units (${ethers.formatEther(newBalanceBigInt)} ETH)`);
      } catch (fundError: any) {
        console.error("Funding error:", fundError);
        
        // Check jika user reject signature
        if (fundError.code === "ACTION_REJECTED" || 
            fundError.code === 4001 || 
            fundError.message?.includes("user rejected") ||
            fundError.message?.includes("User denied")) {
          throw new Error(
            "❌ Upload dibatalkan. Anda harus approve signature di MetaMask untuk melanjutkan upload."
          );
        }
        
        throw new Error(
          `Gagal fund akun Irys. Pastikan Anda memiliki cukup ETH di wallet Arbitrum (minimal ${ethers.formatEther(fundAmount)} ETH). Error: ${fundError.message}`
        );
      }
    } else {
      console.log(`✅ Balance sufficient. Current: ${ethers.formatEther(balanceBigInt)} ETH, Required: ${ethers.formatEther(priceBigInt)} ETH`);
    }

    // Tag untuk Content-Type
    const tags = [{ name: "Content-Type", value: file.type }];

    // Upload file
    console.log("📤 Uploading file to Irys...");
    const receipt = await irys.uploadFile(file, { tags });

    console.log(`✅ Upload successful! ID: ${receipt.id}`);

    // Buat URL untuk mengakses file
    const url = `https://gateway.irys.xyz/${receipt.id}`;

    return {
      id: receipt.id,
      timestamp: receipt.timestamp,
      url,
    };
  } catch (error: any) {
    console.error("Error uploading to Irys:", error);
    
    // Check jika user reject signature untuk upload
    if (error.code === "ACTION_REJECTED" || 
        error.code === 4001 || 
        error.message?.includes("user rejected") ||
        error.message?.includes("User denied")) {
      throw new Error(
        "❌ Upload dibatalkan. Anda harus approve signature di MetaMask untuk melanjutkan upload."
      );
    }
    
    // Check jika balance tidak cukup (seharusnya tidak terjadi karena sudah di-fund)
    if (error.message?.includes("Not enough balance") || 
        error.message?.includes("402")) {
      let errorMsg = "Balance Irys tidak cukup untuk upload file ini.";
      if (price) {
        const neededEth = ethers.formatEther(price.toString());
        errorMsg = `Balance Irys tidak cukup. Diperlukan minimal ${neededEth} ETH di wallet Arbitrum Anda.`;
      }
      throw new Error(errorMsg);
    }
    
    throw new Error(error?.message || "Gagal upload file");
  }
}

/**
 * Cek balance akun Irys
 */
export async function getBalance() {
  try {
    const irys = await getIrysUploader();
    const balance = await irys.getLoadedBalance();

    return balance;
  } catch (error: any) {
    console.error("Error getting balance:", error);
    throw new Error(error?.message || "Gagal mendapatkan balance");
  }
}

/**
 * Fund akun Irys (untuk file > 100 KiB)
 */
export async function fundAccount(amountInEth: string) {
  try {
    const irys = await getIrysUploader();
    
    // Convert ETH to atomic units
    const amountAtomic = irys.utils.toAtomic(amountInEth);
    
    const fundTx = await irys.fund(amountAtomic);

    return fundTx;
  } catch (error: any) {
    console.error("Error funding account:", error);
    throw new Error(error?.message || "Gagal fund account");
  }
}

/**
 * Get price untuk upload file
 */
export async function getPrice(bytes: number) {
  try {
    const irys = await getIrysUploader();
    const price = await irys.getPrice(bytes);

    return price;
  } catch (error: any) {
    console.error("Error getting price:", error);
    throw new Error(error?.message || "Gagal mendapatkan price");
  }
}

