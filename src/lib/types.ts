export interface NeuralDataFile {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: string;
  cid?: string;
  encrypted: boolean;
  accessConditions: AccessCondition[];
  computationRequests: ComputationRequest[];
}

export interface AccessCondition {
  id: string;
  type: "wallet" | "time" | "role" | "custom";
  description: string;
  value: string;
  active: boolean;
}

export interface ComputationRequest {
  id: string;
  requestedBy: string;
  type: string;
  status: "pending" | "approved" | "computing" | "completed" | "rejected";
  result?: string;
  requestedAt: string;
  completedAt?: string;
}

export interface AuditLogEntry {
  id: string;
  fileId: string;
  action: "upload" | "access_granted" | "access_revoked" | "computation_requested" | "computation_completed";
  actor: string;
  timestamp: string;
  details: string;
}
