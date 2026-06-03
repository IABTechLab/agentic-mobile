export interface ClientOptions {
  baseUrl?: string;
  apiKey?: string;
}

export interface ToolCallParams {
  name: string;
  arguments?: unknown;
}

export class AgenticMobileClient {
  private readonly baseUrl: string;
  private readonly apiKey?: string;

  constructor(options: ClientOptions = {}) {
    this.baseUrl = options.baseUrl ?? "http://localhost:3000";
    this.apiKey = options.apiKey;
  }

  async listTools() {
    return this.callMcp<{ tools: unknown[] }>({
      method: "tools/list",
    });
  }

  async callTool(params: ToolCallParams) {
    return this.callMcp({
      method: "tools/call",
      params,
    });
  }

  async getAgentCard() {
    const res = await fetch(`${this.baseUrl}/.well-known/agent.json`);
    if (!res.ok) {
      throw new Error(`Failed to fetch agent card (${res.status})`);
    }
    return res.json();
  }

  private async callMcp<T = unknown>(body: { method: string; params?: unknown }) {
    const res = await fetch(`${this.baseUrl}/mcp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(this.apiKey ? { "X-API-Key": this.apiKey } : {}),
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: Date.now().toString(),
        ...body,
      }),
    });

    if (!res.ok) {
      throw new Error(`MCP call failed (${res.status})`);
    }

    const json = await res.json();
    return json.result as T;
  }
}
