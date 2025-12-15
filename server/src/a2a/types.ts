/**
 * A2A Protocol Type Definitions
 */

// Task States
export type TaskState =
  | "SUBMITTED"
  | "WORKING"
  | "INPUT_REQUIRED"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLED"
  | "REJECTED";

// Task Status
export interface TaskStatus {
  state: TaskState;
  timestamp: string;
  message?: string;
}

// Message Parts
export type PartType = "text" | "data" | "file";

export interface TextPart {
  type: "text";
  text: string;
}

export interface DataPart {
  type: "data";
  mimeType?: string;
  data: unknown;
}

export interface FilePart {
  type: "file";
  mimeType?: string;
  uri: string;
}

export type Part = TextPart | DataPart | FilePart;

// Message
export interface Message {
  messageId: string;
  role: "user" | "agent";
  parts: Part[];
  timestamp?: string;
}

// Artifact
export interface Artifact {
  type: "text" | "data" | "file";
  mimeType?: string;
  text?: string;
  data?: unknown;
  uri?: string;
}

// Task
export interface Task {
  id: string;
  contextId?: string;
  status: TaskStatus;
  artifacts?: Artifact[];
  history?: Message[];
  metadata?: Record<string, unknown>;
}

// Skill
export interface Skill {
  id: string;
  name: string;
  description: string;
  inputSchema?: object;
  outputSchema?: object;
  examples?: object[];
  tags?: string[];
}

// Agent Card
export interface AgentCard {
  name: string;
  version: string;
  description?: string;
  url: string;
  protocols: ("mcp" | "a2a" | "rest")[];
  capabilities?: {
    streaming?: boolean;
    pushNotifications?: boolean;
  };
  skills: Skill[];
  authentication?: {
    schemes: ("bearer" | "apiKey" | "oauth2" | "none")[];
    oauth2?: {
      authorizationUrl?: string;
      tokenUrl?: string;
      scopes?: Record<string, string>;
    };
  };
}

// JSON-RPC Request/Response
export interface JsonRpcRequest {
  jsonrpc: "2.0";
  id: string | number;
  method: string;
  params?: unknown;
}

export interface JsonRpcResponse {
  jsonrpc: "2.0";
  id: string | number;
  result?: unknown;
  error?: JsonRpcError;
}

export interface JsonRpcError {
  code: number;
  message: string;
  data?: unknown;
}

// A2A Method Params
export interface SendMessageParams {
  message: Message;
  contextId?: string;
  taskId?: string;
}

export interface GetTaskParams {
  taskId: string;
}

export interface CancelTaskParams {
  taskId: string;
}

export interface SubscribeTaskParams {
  taskId: string;
}

// Error Codes
export const ErrorCodes = {
  PARSE_ERROR: -32700,
  INVALID_REQUEST: -32600,
  METHOD_NOT_FOUND: -32601,
  INVALID_PARAMS: -32602,
  INTERNAL_ERROR: -32603,
  TASK_NOT_FOUND: -32001,
  SKILL_NOT_FOUND: -32002,
  AUTH_REQUIRED: -32003,
} as const;
