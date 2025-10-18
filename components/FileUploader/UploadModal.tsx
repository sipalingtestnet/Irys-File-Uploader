import { useState } from "react";
import { UploadedFile } from "@/types/FileUploader.types";
import { formatFileSize, formatPriceEth, getPriceInUsd, copyToClipboard } from "./utils";

interface UploadModalProps {
  file: File | null;
  uploading: boolean;
  estimatedPrice: string;
  ethPrice: number;
  uploadedFile: UploadedFile | null;
  onUpload: () => void;
  onClose: () => void;
}

export default function UploadModal({
  file,
  uploading,
  estimatedPrice,
  ethPrice,
  uploadedFile,
  onUpload,
  onClose,
}: UploadModalProps) {
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Load image preview jika file adalah gambar
  if (file && file.type.startsWith("image/") && !imagePreview) {
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  }

  // Reset image preview ketika file berubah
  if (!file && imagePreview) {
    setImagePreview(null);
  }

  if (!file && !uploadedFile) return null;

  // Success Modal
  if (uploadedFile) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
        <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-green-100 rounded-full p-2">
                  <svg
                    className="w-8 h-8 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">
                    Upload Berhasil! 🎉
                  </h3>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 p-2"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="p-6 space-y-4">
            {/* File Info */}
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-500 mb-1">Nama File:</p>
              <p className="font-semibold text-gray-800 text-lg">
                {uploadedFile.name}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {formatFileSize(uploadedFile.size)}
              </p>
            </div>

            {/* Transaction ID */}
            <div>
              <p className="text-sm text-gray-600 mb-2 font-medium">
                Transaction ID:
              </p>
              <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                <p className="font-mono text-xs text-gray-700 break-all">
                  {uploadedFile.id}
                </p>
              </div>
            </div>

            {/* URL */}
            <div>
              <p className="text-sm text-gray-600 mb-2 font-medium">
                URL Akses:
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={uploadedFile.url}
                  readOnly
                  className="flex-1 font-mono text-xs text-gray-800 bg-gray-50 p-3 rounded-lg border border-gray-200 focus:outline-none"
                />
                <button
                  onClick={() => copyToClipboard(uploadedFile.url)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 rounded-lg transition-colors flex items-center gap-2"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                  Salin
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <a
                href={uploadedFile.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors text-center flex items-center justify-center gap-2"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  />
                </svg>
                Buka File
              </a>
              <button
                onClick={onClose}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                Upload Lagi
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Upload Preview Modal
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-bold text-gray-800">
              Upload File
            </h3>
            <button
              onClick={onClose}
              disabled={uploading}
              className="text-gray-400 hover:text-gray-600 p-2 disabled:opacity-50"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {/* Image Preview */}
          {imagePreview && (
            <div className="rounded-lg overflow-hidden border border-gray-200">
              <img
                src={imagePreview}
                alt={file?.name}
                className="w-full h-auto max-h-80 object-contain bg-gray-50"
              />
            </div>
          )}

          {/* File Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center gap-3">
              {!imagePreview && (
                <svg
                  className="w-10 h-10 text-primary-600 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 mb-1">Nama File:</p>
                <p className="font-semibold text-gray-800 text-lg truncate">
                  {file?.name}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {file && formatFileSize(file.size)}
                </p>
              </div>
            </div>
          </div>

          {/* Estimated Price */}
          {estimatedPrice && file && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
              {file.size < 100 * 1024 ? (
                // File GRATIS
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Biaya Upload:</p>
                      <p className="text-2xl font-bold text-green-600">
                        GRATIS
                      </p>
                    </div>
                    <div className="bg-green-100 text-green-700 px-4 py-2 rounded-full">
                      <span className="text-2xl">✨</span>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-green-200">
                    <div className="flex items-start gap-2">
                      <svg
                        className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0"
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
                      <p className="text-xs text-green-700">
                        File &lt; 100 KB gratis! MetaMask hanya popup 1x untuk signature upload.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                // File berbayar
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex-1">
                      <p className="text-xs text-gray-600 mb-1">Estimasi Biaya Upload:</p>
                      <div className="flex items-baseline gap-2">
                        <p className="text-xl font-bold text-blue-900 font-mono">
                          {formatPriceEth(estimatedPrice)} ETH
                        </p>
                        {ethPrice > 0 && getPriceInUsd(estimatedPrice, ethPrice) && (
                          <p className="text-lg font-semibold text-gray-600">
                            ≈ {getPriceInUsd(estimatedPrice, ethPrice)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-blue-200 space-y-2">
                    <div className="flex items-start gap-2">
                      <svg
                        className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                        />
                      </svg>
                      <p className="text-xs text-orange-700 font-semibold">
                        MetaMask akan popup 2x:
                      </p>
                    </div>
                    <div className="ml-6 space-y-1">
                      <p className="text-xs text-gray-600">
                        • <strong>Popup 1:</strong> Approve funding/top-up balance Irys
                      </p>
                      <p className="text-xs text-gray-600">
                        • <strong>Popup 2:</strong> Signature untuk upload file
                      </p>
                    </div>
                    <div className="flex items-start gap-2 mt-2 bg-red-50 p-2 rounded">
                      <svg
                        className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                      <p className="text-xs text-red-700">
                        <strong>Jangan reject!</strong> Approve kedua popup untuk upload berhasil.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Upload Button */}
          <button
            onClick={onUpload}
            disabled={uploading}
            className="btn-primary w-full"
          >
            {uploading ? (
              <span className="flex items-center justify-center gap-2">
                <svg
                  className="animate-spin h-5 w-5 text-white"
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
                Mengupload...
              </span>
            ) : (
              "Upload ke Irys"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

