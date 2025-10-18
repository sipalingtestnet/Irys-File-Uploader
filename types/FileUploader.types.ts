export interface UploadedFile {
  id: string;
  url: string;
  name: string;
  size: number;
  type: string;
  timestamp: number;
}

export interface FileUploaderState {
  walletAddress: string;
  balance: string;
  file: File | null;
  uploading: boolean;
  uploadedFile: UploadedFile | null;
  error: string;
  estimatedPrice: string;
  ethPrice: number;
  pricePerMB: string;
  pricePerGB: string;
}





