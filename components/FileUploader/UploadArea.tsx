import { useDropzone } from "react-dropzone";

interface UploadAreaProps {
  onDrop: (files: File[]) => void;
}

export default function UploadArea({ onDrop }: UploadAreaProps) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
  });

  return (
    <div
      {...getRootProps()}
      className={`upload-area ${isDragActive ? "drag-active" : ""}`}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center gap-4">
        <svg
          className="w-16 h-16 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
          />
        </svg>
        {isDragActive ? (
          <p className="text-lg text-primary-600 font-medium">
            Drop file di sini...
          </p>
        ) : (
          <>
            <p className="text-lg text-gray-600 font-medium">
              Drag & drop file atau klik untuk memilih
            </p>
          </>
        )}
      </div>
    </div>
  );
}

