"use client";

import { useEffect, useState } from "react";
import { getFiles, getAuditLog, subscribe, formatBytes } from "@/lib/store";
import { NeuralDataFile, AuditLogEntry } from "@/lib/types";
import AccessControlModal from "@/components/AccessControlModal";

export default function Dashboard() {
  const [files, setFiles] = useState<NeuralDataFile[]>([]);
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>([]);
  const [selectedFile, setSelectedFile] = useState<NeuralDataFile | null>(null);

  useEffect(() => {
    const refresh = () => {
      setFiles(getFiles());
      setAuditLog(getAuditLog());
    };
    refresh();
    return subscribe(refresh);
  }, []);

  const totalSize = files.reduce((sum, f) => sum + f.size, 0);
  const totalConditions = files.reduce((sum, f) => sum + f.accessConditions.length, 0);
  const totalComputations = files.reduce((sum, f) => sum + f.computationRequests.length, 0);

  const stats = [
    { label: "Neural Files", value: files.length, color: "purple" },
    { label: "Total Size", value: formatBytes(totalSize), color: "cyan" },
    { label: "Access Rules", value: totalConditions, color: "green" },
    { label: "Computations", value: totalComputations, color: "blue" },
  ];

  const actionIcons: Record<string, string> = {
    upload: "Upload",
    access_granted: "Access Granted",
    access_revoked: "Access Revoked",
    computation_requested: "Computation Req",
    computation_completed: "Computation Done",
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400 mt-1">Manage your neural data, access controls, and consent audit trail</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="p-4 rounded-xl bg-gray-900/50 border border-gray-800"
          >
            <p className="text-xs text-gray-500 uppercase tracking-wider">{stat.label}</p>
            <p className={`text-2xl font-bold mt-1 text-${stat.color}-400`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Data Files */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-white">Your Data Inventory</h2>
        {files.length === 0 ? (
          <div className="p-8 rounded-xl bg-gray-900/50 border border-gray-800 text-center">
            <p className="text-gray-500">No files uploaded yet. Go to <span className="text-purple-400 cursor-pointer hover:underline" onClick={() => window.location.href = "/"}>Upload</span> to get started.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {files.map((file) => (
              <div
                key={file.id}
                className="p-4 rounded-xl bg-gray-900/50 border border-gray-800 hover:border-gray-700 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                      <svg className="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-gray-200">{file.name}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-gray-500">{formatBytes(file.size)}</span>
                        {file.cid && (
                          <span className="text-xs text-gray-500 font-mono">
                            CID: {file.cid.slice(0, 16)}...
                          </span>
                        )}
                        <span className="text-xs text-gray-500">
                          {new Date(file.uploadedAt).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div className="text-right mr-3">
                      <p className="text-xs text-gray-500">{file.accessConditions.length} conditions</p>
                      <p className="text-xs text-gray-500">{file.computationRequests.length} computations</p>
                    </div>
                    <button
                      onClick={() => setSelectedFile(file)}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-purple-600 hover:bg-purple-700 transition-colors"
                    >
                      Manage
                    </button>
                  </div>
                </div>

                {file.accessConditions.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {file.accessConditions.map((c) => (
                      <span
                        key={c.id}
                        className={`px-2 py-1 text-xs rounded-md ${
                          c.active
                            ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                            : "bg-gray-800 text-gray-500 border border-gray-700"
                        }`}
                      >
                        {c.description}: {c.value}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Audit Trail */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-white">Consent Audit Trail</h2>
        {auditLog.length === 0 ? (
          <div className="p-8 rounded-xl bg-gray-900/50 border border-gray-800 text-center">
            <p className="text-gray-500">No activity recorded yet.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {auditLog.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center gap-3 p-3 rounded-lg bg-gray-900/30 border border-gray-800/50"
              >
                <div
                  className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    entry.action === "upload"
                      ? "bg-green-400"
                      : entry.action === "access_granted"
                      ? "bg-purple-400"
                      : entry.action === "access_revoked"
                      ? "bg-red-400"
                      : "bg-blue-400"
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-300 truncate">{entry.details}</p>
                </div>
                <span className="text-xs text-gray-600 flex-shrink-0">
                  {actionIcons[entry.action]}
                </span>
                <span className="text-xs text-gray-600 flex-shrink-0">
                  {new Date(entry.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedFile && (
        <AccessControlModal
          file={selectedFile}
          onClose={() => setSelectedFile(null)}
        />
      )}
    </div>
  );
}
