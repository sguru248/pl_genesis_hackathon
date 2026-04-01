"use client";

import { useEffect, useState } from "react";
import { getFiles, updateFile, addAuditEntry, subscribe, formatBytes } from "@/lib/store";
import { NeuralDataFile, ComputationRequest } from "@/lib/types";
import { FHE_COMPUTATIONS, encryptNeuralData, runFHEComputation, type FHEComputationResult } from "@/lib/zama-fhe";

const COMPUTATION_LIST = Object.entries(FHE_COMPUTATIONS).map(([id, comp]) => ({
  id,
  name: comp.name,
  description: comp.description,
}));

export default function ResearcherPage() {
  const [files, setFiles] = useState<NeuralDataFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [selectedComputation, setSelectedComputation] = useState<string | null>(null);
  const [computing, setComputing] = useState(false);
  const [computePhase, setComputePhase] = useState("");
  const [computeProgress, setComputeProgress] = useState(0);
  const [result, setResult] = useState<FHEComputationResult | null>(null);

  useEffect(() => {
    setFiles(getFiles());
    return subscribe(() => setFiles(getFiles()));
  }, []);

  const availableFiles = files.filter((f) => f.accessConditions.length > 0 || files.length > 0);

  const runComputation = async () => {
    if (!selectedFile || !selectedComputation) return;

    setComputing(true);
    setComputeProgress(0);
    setResult(null);

    const file = files.find((f) => f.id === selectedFile)!;

    // Generate synthetic EEG data for the demo (in production, loaded from Storacha)
    const sampleData = Array.from({ length: 256 * 8 }, () => Math.random() * 100 - 50);
    const encryptedData = await encryptNeuralData(sampleData, 8, 256);

    const fheResult = await runFHEComputation(
      encryptedData,
      selectedComputation as keyof typeof FHE_COMPUTATIONS,
      (phase, percent) => {
        setComputePhase(phase);
        setComputeProgress(percent);
      }
    );

    const request: ComputationRequest = {
      id: crypto.randomUUID(),
      requestedBy: "0xResearcher...abc",
      type: selectedComputation,
      status: "completed",
      result: JSON.stringify(fheResult.decryptedResult),
      requestedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
    };

    updateFile(selectedFile, {
      computationRequests: [...file.computationRequests, request],
    });

    addAuditEntry({
      id: crypto.randomUUID(),
      fileId: selectedFile,
      action: "computation_completed",
      actor: "researcher",
      timestamp: new Date().toISOString(),
      details: `FHE computation: ${FHE_COMPUTATIONS[selectedComputation as keyof typeof FHE_COMPUTATIONS].name} (${fheResult.computationTime}ms)`,
    });

    setResult(fheResult);
    setComputing(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Researcher Portal</h1>
        <p className="text-gray-400 mt-1">
          Run privacy-preserving computations on encrypted neural data using Zama FHE.
        </p>
      </div>

      {/* FHE Info Banner */}
      <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
        <div className="flex gap-3">
          <svg className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <div>
            <p className="text-sm font-medium text-cyan-300">Fully Homomorphic Encryption by Zama</p>
            <p className="text-xs text-cyan-400/70 mt-1">
              All computations use Zama TFHE. Analysis runs entirely on ciphertexts — you receive
              only aggregate results. The data owner&apos;s raw neural data is never decrypted during computation.
              128-bit security guarantee.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Select Data & Computation */}
        <div className="space-y-6">
          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-white">1. Select Dataset</h2>
            {availableFiles.length === 0 ? (
              <div className="p-6 rounded-xl bg-gray-900/50 border border-gray-800 text-center">
                <p className="text-gray-500 text-sm">No datasets available. Upload data first at <span className="text-purple-400 cursor-pointer hover:underline" onClick={() => window.location.href = "/"}>Upload</span>.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {availableFiles.map((file) => (
                  <button
                    key={file.id}
                    onClick={() => setSelectedFile(file.id)}
                    className={`w-full p-3 rounded-lg border text-left transition-colors ${
                      selectedFile === file.id
                        ? "border-cyan-500 bg-cyan-500/10"
                        : "border-gray-800 hover:border-gray-700 bg-gray-900/50"
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-sm font-medium text-gray-200">{file.name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{formatBytes(file.size)}</p>
                      </div>
                      {file.encrypted && (
                        <span className="px-2 py-0.5 text-xs rounded-full bg-green-500/10 text-green-400">Encrypted</span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-white">2. Select FHE Computation</h2>
            <div className="space-y-2">
              {COMPUTATION_LIST.map((comp) => (
                <button
                  key={comp.id}
                  onClick={() => setSelectedComputation(comp.id)}
                  className={`w-full p-3 rounded-lg border text-left transition-colors ${
                    selectedComputation === comp.id
                      ? "border-purple-500 bg-purple-500/10"
                      : "border-gray-800 hover:border-gray-700 bg-gray-900/50"
                  }`}
                >
                  <p className="text-sm font-medium text-gray-200">{comp.name}</p>
                  <p className="text-xs text-gray-500">{comp.description}</p>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={runComputation}
            disabled={!selectedFile || !selectedComputation || computing}
            className={`w-full py-3 rounded-xl font-medium text-sm transition-all ${
              !selectedFile || !selectedComputation || computing
                ? "bg-gray-800 text-gray-500 cursor-not-allowed"
                : "bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white"
            }`}
          >
            {computing ? "Running FHE Computation..." : "3. Run Privacy-Preserving Computation"}
          </button>
        </div>

        {/* Right: Results */}
        <div className="space-y-6">
          <h2 className="text-lg font-semibold text-white">Computation Results</h2>

          {computing && (
            <div className="p-6 rounded-xl bg-gray-900/50 border border-gray-800 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full border-2 border-purple-500 border-t-transparent animate-spin" />
                <div>
                  <p className="text-sm font-medium text-purple-400">{computePhase}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Raw neural data is never exposed</p>
                </div>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-purple-500 to-cyan-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${computeProgress}%` }}
                />
              </div>
            </div>
          )}

          {result && !computing && (
            <div className="space-y-4">
              <div className="p-6 rounded-xl bg-gray-900/50 border border-green-500/30 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <p className="text-sm font-medium text-green-400">FHE Computation Complete</p>
                  </div>
                  <span className="text-xs text-gray-500">{result.computationTime}ms</span>
                </div>

                {/* Results Table */}
                <div className="rounded-lg overflow-hidden border border-gray-700">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-800/50">
                      <tr>
                        <th className="text-left px-3 py-2 text-gray-400 font-medium">Metric</th>
                        <th className="text-right px-3 py-2 text-gray-400 font-medium">Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(result.decryptedResult).map(([key, val]) => (
                        <tr key={key} className="border-t border-gray-800">
                          <td className="px-3 py-2 text-gray-300">{key.replace(/_/g, " ")}</td>
                          <td className="px-3 py-2 text-right font-mono text-cyan-400">{String(val)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="p-3 rounded-lg bg-gray-800/30 border border-gray-700/50">
                  <div className="flex items-start gap-2">
                    <svg className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <p className="text-xs text-gray-500">{result.privacyGuarantee}</p>
                  </div>
                </div>

                <p className="text-xs text-gray-600 font-mono">
                  Encrypted result ID: {result.encryptedResult}
                </p>
              </div>
            </div>
          )}

          {!computing && !result && (
            <div className="p-12 rounded-xl bg-gray-900/50 border border-gray-800 text-center">
              <svg className="w-12 h-12 mx-auto text-gray-700 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <p className="text-gray-500 text-sm">Select a dataset and computation type to run FHE analysis.</p>
            </div>
          )}

          {/* History */}
          {files.some((f) => f.computationRequests.length > 0) && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-gray-400">Computation History</h3>
              {files
                .flatMap((f) => f.computationRequests.map((r) => ({ ...r, fileName: f.name })))
                .sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime())
                .map((req) => (
                  <div key={req.id} className="p-3 rounded-lg bg-gray-900/30 border border-gray-800/50">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-300">
                          {FHE_COMPUTATIONS[req.type as keyof typeof FHE_COMPUTATIONS]?.name || req.type}
                        </p>
                        <p className="text-xs text-gray-500">{req.fileName}</p>
                      </div>
                      <span className="px-2 py-1 text-xs rounded-full bg-green-500/10 text-green-400">{req.status}</span>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
