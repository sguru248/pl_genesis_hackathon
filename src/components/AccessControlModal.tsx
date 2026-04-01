"use client";

import { useState } from "react";
import { updateFile, addAuditEntry } from "@/lib/store";
import { NeuralDataFile, AccessCondition } from "@/lib/types";

const CONDITION_TEMPLATES = [
  {
    type: "wallet" as const,
    label: "Specific Wallet Address",
    description: "Only this wallet can access your data",
    placeholder: "0x...",
  },
  {
    type: "role" as const,
    label: "Verified Researcher",
    description: "Only verified research institutions",
    placeholder: "Institution name or ENS",
  },
  {
    type: "time" as const,
    label: "Time-Limited Access",
    description: "Access expires after a set period",
    placeholder: "30 days",
  },
  {
    type: "custom" as const,
    label: "Custom Condition",
    description: "Define your own access rule",
    placeholder: "e.g., Must stake 100 tokens",
  },
];

export default function AccessControlModal({
  file,
  onClose,
}: {
  file: NeuralDataFile;
  onClose: () => void;
}) {
  const [conditions, setConditions] = useState<AccessCondition[]>(file.accessConditions);
  const [selectedTemplate, setSelectedTemplate] = useState<number | null>(null);
  const [conditionValue, setConditionValue] = useState("");

  const addCondition = () => {
    if (selectedTemplate === null || !conditionValue.trim()) return;

    const template = CONDITION_TEMPLATES[selectedTemplate];
    const newCondition: AccessCondition = {
      id: crypto.randomUUID(),
      type: template.type,
      description: template.label,
      value: conditionValue,
      active: true,
    };

    const updated = [...conditions, newCondition];
    setConditions(updated);
    updateFile(file.id, { accessConditions: updated });

    addAuditEntry({
      id: crypto.randomUUID(),
      fileId: file.id,
      action: "access_granted",
      actor: "owner",
      timestamp: new Date().toISOString(),
      details: `Added condition: ${template.label} — ${conditionValue}`,
    });

    setConditionValue("");
    setSelectedTemplate(null);
  };

  const removeCondition = (id: string) => {
    const updated = conditions.filter((c) => c.id !== id);
    setConditions(updated);
    updateFile(file.id, { accessConditions: updated });

    addAuditEntry({
      id: crypto.randomUUID(),
      fileId: file.id,
      action: "access_revoked",
      actor: "owner",
      timestamp: new Date().toISOString(),
      details: `Removed access condition`,
    });
  };

  const toggleCondition = (id: string) => {
    const updated = conditions.map((c) =>
      c.id === id ? { ...c, active: !c.active } : c
    );
    setConditions(updated);
    updateFile(file.id, { accessConditions: updated });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-lg mx-4 bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b border-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">Access Control</h2>
              <p className="text-sm text-gray-400 mt-1">{file.name}</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-800 transition-colors"
            >
              <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Powered by Lit Protocol — decentralized condition-based encryption
          </p>
        </div>

        {/* Existing Conditions */}
        <div className="p-6 space-y-3 max-h-48 overflow-y-auto">
          {conditions.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">
              No access conditions set. Your data is private by default.
            </p>
          ) : (
            conditions.map((condition) => (
              <div
                key={condition.id}
                className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                  condition.active
                    ? "bg-purple-500/10 border-purple-500/20"
                    : "bg-gray-800/50 border-gray-700 opacity-60"
                }`}
              >
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggleCondition(condition.id)}
                    className={`w-8 h-5 rounded-full transition-colors relative ${
                      condition.active ? "bg-purple-500" : "bg-gray-600"
                    }`}
                  >
                    <div
                      className={`w-3.5 h-3.5 rounded-full bg-white absolute top-0.5 transition-transform ${
                        condition.active ? "translate-x-3.5" : "translate-x-0.5"
                      }`}
                    />
                  </button>
                  <div>
                    <p className="text-sm font-medium text-gray-200">{condition.description}</p>
                    <p className="text-xs text-gray-500 font-mono">{condition.value}</p>
                  </div>
                </div>
                <button
                  onClick={() => removeCondition(condition.id)}
                  className="p-1 rounded hover:bg-red-500/20 text-gray-500 hover:text-red-400 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>

        {/* Add New Condition */}
        <div className="p-6 border-t border-gray-800 space-y-4">
          <p className="text-sm font-medium text-gray-300">Add Access Condition</p>
          <div className="grid grid-cols-2 gap-2">
            {CONDITION_TEMPLATES.map((template, idx) => (
              <button
                key={template.type}
                onClick={() => setSelectedTemplate(idx)}
                className={`p-3 rounded-lg border text-left transition-colors ${
                  selectedTemplate === idx
                    ? "border-purple-500 bg-purple-500/10"
                    : "border-gray-700 hover:border-gray-600 bg-gray-800/50"
                }`}
              >
                <p className="text-sm font-medium text-gray-200">{template.label}</p>
                <p className="text-xs text-gray-500 mt-0.5">{template.description}</p>
              </button>
            ))}
          </div>

          {selectedTemplate !== null && (
            <div className="flex gap-2">
              <input
                type="text"
                value={conditionValue}
                onChange={(e) => setConditionValue(e.target.value)}
                placeholder={CONDITION_TEMPLATES[selectedTemplate].placeholder}
                className="flex-1 px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-sm text-gray-200 placeholder-gray-500 focus:border-purple-500 focus:outline-none"
              />
              <button
                onClick={addCondition}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-purple-600 hover:bg-purple-700 transition-colors"
              >
                Add
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 text-sm font-medium rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
