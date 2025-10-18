import { ethers } from "ethers";
import { ethToUsd, formatUsd } from "@/lib/coingecko";

// Format file size
export const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
};

// Convert dari atomic units (wei) ke ETH dengan format yang mudah dibaca
export const formatBalance = (balance: string) => {
  if (!balance || balance === "0") return "0.00000000";
  
  try {
    // Convert dari wei ke ETH menggunakan ethers
    const balanceInEth = ethers.formatEther(balance);
    const balanceNum = parseFloat(balanceInEth);
    
    if (balanceNum === 0) return "0.00000000";
    
    // Tampilkan 8 desimal untuk precision
    // Hilangkan trailing zeros
    const formatted = balanceNum.toFixed(8);
    
    // Jika terlalu kecil, tampilkan dalam satoshi-like format
    if (balanceNum < 0.00000001) {
      return "< 0.00000001";
    }
    
    return formatted;
  } catch (error) {
    console.error("Error formatting balance:", error);
    return "0.00000000";
  }
};

// Format price dari atomic units ke ETH
export const formatPriceEth = (price: string) => {
  if (!price || price === "0") return null;
  
  try {
    const priceInEth = ethers.formatEther(price);
    const priceNum = parseFloat(priceInEth);
    
    if (priceNum === 0) return null;
    
    // Format dengan 8 desimal, hilangkan trailing zeros
    let formatted = priceNum.toFixed(8).replace(/\.?0+$/, "");
    
    return formatted;
  } catch (error) {
    console.error("Error formatting price:", error);
    return null;
  }
};

// Get price dalam USD
export const getPriceInUsd = (price: string, ethPrice: number) => {
  const ethAmount = formatPriceEth(price);
  if (!ethAmount || !ethPrice) return null;
  
  const usdAmount = ethToUsd(parseFloat(ethAmount), ethPrice);
  return formatUsd(usdAmount);
};

// Copy to clipboard
export const copyToClipboard = (text: string) => {
  navigator.clipboard.writeText(text);
  alert("URL berhasil disalin!");
};





