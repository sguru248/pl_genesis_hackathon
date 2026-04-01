"use client";

import { useState, useCallback } from "react";
import { addFile } from "@/lib/store";
import { NeuralDataFile } from "@/lib/types";
import { uploadToStoracha } from "@/lib/storacha";
import { encryptWithLit } from "@/lib/lit-protocol";

const ACCEPTED_EXTENSIONS = [".edf", ".bdf", ".csv", ".eeg", ".set", ".fif"];

export default function FileUpload({ onUploadComplete }: { onUploadComplete?: () => void }) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadPhase, setUploadPhase] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [lastUploaded, setLastUploaded] = useState<{ name: string; cid: string; provider: string } | null>(null);

  const isValidFile = (file: File) => {
    const ext = "." + file.name.split(".").pop()?.toLowerCase();
    return ACCEPTED_EXTENSIONS.includes(ext);
  };

  const handleUpload = useCallback(
    async (file: File) => {
      setUploading(true);
      setUploadProgress(0);

      try {
        // Step 1: Encrypt with Lit Protocol
        setUploadPhase("Encrypting via Lit Protocol...");
        setUploadProgress(10);
        const fileBuffer = await file.arrayBuffer();
        const encrypted = await encryptWithLit(fileBuffer, []);
        setUploadProgress(30);

        // Step 2: Upload encrypted data to Storacha/Filecoin
        const encryptedBlob = new File(
          [encrypted.encryptedData],
          file.name + ".encrypted",
          { type: "application/octet-stream" }
        );

        const result = await uploadToStoracha(encryptedBlob, (phase, percent) => {
          setUploadPhase(phase);
          setUploadProgress(30 + percent * 0.6);
        });

        // Step 3: Create record
        setUploadPhase("Recording on-chain...");
        setUploadProgress(95);

        const neuralFile: NeuralDataFile = {
          id: crypto.randomUUID(),
          name: file.name,
          size: file.size,
          type: file.type || "application/octet-stream",
          uploadedAt: new Date().toISOString(),
          cid: result.cid,
          encrypted: true,
          accessConditions: [],
          computationRequests: [],
        };

        addFile(neuralFile);
        setUploadProgress(100);
        setUploadPhase("Complete!");
        setLastUploaded({ name: file.name, cid: result.cid, provider: result.provider });
        onUploadComplete?.();
      } catch (err) {
        console.error("Upload failed:", err);
        setUploadPhase("Upload failed — please try again");
      } finally {
        setTimeout(() => {
          setUploading(false);
          setUploadProgress(0);
        }, 500);
      }
    },
    [onUploadComplete]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const droppedFiles = Array.from(e.dataTransfer.files);
      const validFile = droppedFiles.find(isValidFile);
      if (validFile) {
        handleUpload(validFile);
      }
    },
    [handleUpload]
  );

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    const validFile = selectedFiles.find(isValidFile);
    if (validFile) {
      handleUpload(validFile);
    }
  };

  return (
    <div className="w-full">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-xl p-12 text-center transition-all cursor-pointer
          ${isDragging ? "border-purple-500 bg-purple-500/10" : "border-gray-700 hover:border-gray-500 bg-gray-900/50"}
          ${uploading ? "pointer-events-none opacity-70" : ""}
        `}
      >
        <input
          type="file"
          accept={ACCEPTED_EXTENSIONS.join(",")}
          onChange={handleFileSelect}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={uploading}
        />

        {uploading ? (
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full border-4 border-purple-500 border-t-transparent animate-spin" />
            <p className="text-lg font-medium text-purple-400">{uploadPhase}</p>
            <div className="w-64 mx-auto bg-gray-800 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-purple-500 to-cyan-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className="text-sm text-gray-500">{Math.round(uploadProgress)}%</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-gray-800 flex items-center justify-center">
              <svg className="w-8 h-8 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <div>
              <p className="text-lg font-medium text-gray-200">Drop your neural data files here</p>
              <p className="text-sm text-gray-500 mt-1">or click to browse</p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {ACCEPTED_EXTENSIONS.map((ext) => (
                <span key={ext} className="px-2 py-1 text-xs rounded-md bg-gray-800 text-gray-400">{ext}</span>
              ))}
            </div>
            <div className="flex justify-center gap-4 text-xs text-gray-600">
              <span>Encrypted via Lit Protocol</span>
              <span>Stored on Storacha</span>
              <span>Archived on Filecoin</span>
            </div>
          </div>
        )}
      </div>

      {lastUploaded && !uploading && (
        <div className="mt-4 p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-sm">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span><strong>{lastUploaded.name}</strong> encrypted &amp; stored</span>
          </div>
          <p className="ml-7 text-xs text-green-500/70 font-mono mt-1">
            CID: {lastUploaded.cid.slice(0, 24)}... ({lastUploaded.provider})
          </p>
        </div>
      )}
    </div>
  );
}
