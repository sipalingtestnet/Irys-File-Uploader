import Head from "next/head";
import FileUploader from "@/components/FileUploader";

export default function Home() {
  return (
    <>
      <Head>
        <title>Irys File Uploader - Decentralized Storage</title>
        <meta
          name="description"
          content="Upload file ke Arweave menggunakan Irys dan Arbitrum One"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-4">
              <svg
                className="w-12 h-12 text-primary-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"
                />
              </svg>
              <h1 className="text-4xl font-bold text-gray-800">
                Irys File Uploader
              </h1>
            </div>
          </div>

          {/* Upload Component */}
          <FileUploader />
        </div>
      </main>
    </>
  );
}

