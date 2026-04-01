"use client";

import { useEffect, useState } from "react";
import { getFiles, subscribe, formatBytes } from "@/lib/store";
import { NeuralDataFile } from "@/lib/types";
import AccessControlModal from "./AccessControlModal";

export default function FileList() {
  const [files, setFiles] = useState<NeuralDataFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<NeuralDataFile | null>(null);

  useEffect(() => {
    setFiles(getFiles());
    return subscribe(() => setFiles(getFiles()));
  }, []);

  if (files.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p className="text-lg">No neural data uploaded yet</p>
        <p className="text-sm mt-1">Upload your first EEG file to get started</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {files.map((file) => (
          <div
            key={file.id}
            className="p-4 rounded-xl bg-gray-900/50 border border-gray-800 hover:border-gray-700 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                  <svg className="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-gray-200">{file.name}</p>
                  <p className="text-xs text-gray-500">
                    {formatBytes(file.size)} · Uploaded {new Date(file.uploadedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {file.encrypted && (
                  <span className="px-2 py-1 text-xs rounded-full bg-green-500/10 text-green-400 border border-green-500/20">
                    Encrypted
                  </span>
                )}
                {file.cid && (
                  <span className="px-2 py-1 text-xs rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 font-mono">
                    {file.cid.slice(0, 12)}...
                  </span>
                )}
                <span className="px-2 py-1 text-xs rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  {file.accessConditions.length} conditions
                </span>
                <button
                  onClick={() => setSelectedFile(file)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg bg-purple-600 hover:bg-purple-700 transition-colors"
                >
                  Manage Access
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedFile && (
        <AccessControlModal
          file={selectedFile}
          onClose={() => setSelectedFile(null)}
        />
      )}
    </>
  );
}
