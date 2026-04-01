import { NeuralDataFile, AuditLogEntry } from "./types";

// Persistent store backed by localStorage
// In production, this would be backed by on-chain state + Storacha/Filecoin

let files: NeuralDataFile[] = [];
let auditLog: AuditLogEntry[] = [];
let listeners: (() => void)[] = [];
let initialized = false;

// --- localStorage persistence ---

const STORAGE_KEY_FILES = "neurovault_files";
const STORAGE_KEY_AUDIT = "neurovault_audit";

function loadFromStorage() {
  if (initialized) return;
  if (typeof window === "undefined") return;
  initialized = true;

  try {
    const savedFiles = localStorage.getItem(STORAGE_KEY_FILES);
    if (savedFiles) files = JSON.parse(savedFiles);

    const savedAudit = localStorage.getItem(STORAGE_KEY_AUDIT);
    if (savedAudit) auditLog = JSON.parse(savedAudit);
  } catch {
    // Storage unavailable or corrupted, start fresh
  }
}

function saveToStorage() {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY_FILES, JSON.stringify(files));
    localStorage.setItem(STORAGE_KEY_AUDIT, JSON.stringify(auditLog));
  } catch {
    // Storage full or unavailable
  }
}

// --- Store API ---

function notify() {
  saveToStorage();
  listeners.forEach((fn) => fn());
}

export function subscribe(fn: () => void) {
  loadFromStorage();
  listeners.push(fn);
  return () => {
    listeners = listeners.filter((l) => l !== fn);
  };
}

export function getFiles(): NeuralDataFile[] {
  loadFromStorage();
  return [...files];
}

export function getFile(id: string): NeuralDataFile | undefined {
  loadFromStorage();
  return files.find((f) => f.id === id);
}

export function addFile(file: NeuralDataFile) {
  loadFromStorage();
  files = [file, ...files];
  addAuditEntry({
    id: crypto.randomUUID(),
    fileId: file.id,
    action: "upload",
    actor: "owner",
    timestamp: new Date().toISOString(),
    details: `Uploaded ${file.name} (${formatBytes(file.size)})`,
  });
  notify();
}

export function updateFile(id: string, updates: Partial<NeuralDataFile>) {
  loadFromStorage();
  files = files.map((f) => (f.id === id ? { ...f, ...updates } : f));
  notify();
}

export function getAuditLog(): AuditLogEntry[] {
  loadFromStorage();
  return [...auditLog];
}

export function addAuditEntry(entry: AuditLogEntry) {
  loadFromStorage();
  auditLog = [entry, ...auditLog];
  notify();
}

export function clearStore() {
  files = [];
  auditLog = [];
  initialized = false;
  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEY_FILES);
    localStorage.removeItem(STORAGE_KEY_AUDIT);
  }
  notify();
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}
