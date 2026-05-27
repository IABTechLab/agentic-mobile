#!/usr/bin/env node

/**
 * Agentic Mobile HTTP Server
 *
 * Serves both MCP and A2A protocols over HTTP.
 *
 * Endpoints:
 * - GET  /.well-known/agent.json  - A2A Agent Card discovery
 * - POST /mcp                      - MCP JSON-RPC endpoint
 * - POST /a2a                      - A2A JSON-RPC endpoint
 * - POST /a2a/subscribe            - A2A task subscription (SSE)
 *
 * Usage:
 *   PORT=3000 npx tsx src/http-server.ts
 */

import { existsSync, readFileSync } from "node:fs";
import { type IncomingMessage, type ServerResponse, createServer } from "node:http";
import path from "node:path";
import {
  type JsonRpcRequest,
  enrichAgentCard,
  generateAgentCard,
  handleA2ARequest,
  subscribeToTask,
} from "./a2a/index.js";
import { inventoryHandlers, inventoryTools } from "./protocols/inventory.js";
import { pricingHandlers, pricingTools } from "./protocols/pricing.js";
import { reportingHandlers, reportingTools } from "./protocols/reporting.js";

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "localhost";
const registryCandidates = [
  path.resolve(process.cwd(), "registry/agents.json"),
  path.resolve(process.cwd(), "../registry/agents.json"),
];
const registryPath =
  registryCandidates.find((candidate) => existsSync(candidate)) ?? registryCandidates[0];

// Combined handlers for MCP
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mcpHandlers: Record<string, (params: any) => Promise<unknown>> = {
  ...inventoryHandlers,
  ...pricingHandlers,
  ...reportingHandlers,
};

const mcpTools = [...inventoryTools, ...pricingTools, ...reportingTools];

const MAX_BODY_SIZE = 1024 * 1024; // 1 MB

/**
 * Parse JSON body from request
 */
async function parseBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let body = "";
    let size = 0;
    req.on("data", (chunk: Buffer | string) => {
      size += typeof chunk === "string" ? Buffer.byteLength(chunk) : chunk.length;
      if (size > MAX_BODY_SIZE) {
        req.destroy();
        reject(new Error("Request body too large"));
        return;
      }
      body += chunk;
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

/**
 * Send JSON response
 */
function sendJson(res: ServerResponse, data: unknown, status = 200): void {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
  });
  res.end(JSON.stringify(data, null, 2));
}

/**
 * Handle MCP JSON-RPC request
 */
async function handleMcpRequest(req: JsonRpcRequest): Promise<unknown> {
  const { method, params } = req;

  // Handle tool listing
  if (method === "tools/list") {
    return { tools: mcpTools };
  }

  // Handle tool calls
  if (method === "tools/call") {
    const { name, arguments: args } = params as {
      name: string;
      arguments: unknown;
    };
    const handler = mcpHandlers[name];
    if (!handler) {
      throw new Error(`Unknown tool: ${name}`);
    }
    const result = await handler(args);
    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
    };
  }

  throw new Error(`Unknown method: ${method}`);
}

/**
 * Request handler
 */
async function handleRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const url = new URL(req.url || "/", `http://${req.headers.host}`);
  const baseUrl = `http://${HOST}:${PORT}`;

  // CORS preflight
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization, X-API-Key",
    });
    res.end();
    return;
  }

  try {
    // Agent Card discovery
    if (url.pathname === "/.well-known/agent.json" && req.method === "GET") {
      const card = enrichAgentCard(generateAgentCard(baseUrl));
      sendJson(res, card);
      return;
    }

    // Agent registry
    if (url.pathname === "/registry") {
      if (!registryPath) {
        sendJson(res, { error: "Registry not configured" }, 404);
        return;
      }

      if (req.method === "GET") {
        const payload = JSON.parse(readFileSync(registryPath, "utf-8"));
        sendJson(res, payload);
        return;
      }

      if (req.method === "POST") {
        const body = (await parseBody(req)) as unknown;
        if (!body || typeof body !== "object") {
          sendJson(res, { error: "Invalid registry payload" }, 400);
          return;
        }
        // Persist registry update
        const fs = await import("node:fs/promises");
        await fs.writeFile(registryPath, JSON.stringify(body, null, 2), "utf-8");
        sendJson(res, { ok: true });
        return;
      }
    }

    // MCP endpoint
    if (url.pathname === "/mcp" && req.method === "POST") {
      const body = (await parseBody(req)) as JsonRpcRequest;
      try {
        const result = await handleMcpRequest(body);
        sendJson(res, { jsonrpc: "2.0", id: body.id, result });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        sendJson(res, {
          jsonrpc: "2.0",
          id: body.id,
          error: { code: -32603, message },
        });
      }
      return;
    }

    // A2A endpoint
    if (url.pathname === "/a2a" && req.method === "POST") {
      const body = (await parseBody(req)) as JsonRpcRequest;
      const response = await handleA2ARequest(body, baseUrl);
      sendJson(res, response);
      return;
    }

    // A2A subscription (SSE)
    if (url.pathname === "/a2a/subscribe" && req.method === "POST") {
      const body = (await parseBody(req)) as { taskId: string };

      try {
        const { unsubscribe, events } = subscribeToTask(body.taskId);

        res.writeHead(200, {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
          "Access-Control-Allow-Origin": "*",
        });

        req.on("close", () => {
          unsubscribe();
        });

        for await (const task of events) {
          res.write(`data: ${JSON.stringify(task)}\n\n`);
        }

        res.end();
      } catch (error) {
        const err = error as { code?: number; message?: string };
        sendJson(res, { error: err.message || "Subscription failed" }, 400);
      }
      return;
    }

    // Health check
    if (url.pathname === "/health" && req.method === "GET") {
      sendJson(res, { status: "ok", protocols: ["mcp", "a2a"] });
      return;
    }

    // Not found
    sendJson(res, { error: "Not found" }, 404);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    sendJson(res, { error: message }, 500);
  }
}

// Start server
const server = createServer(handleRequest);

server.listen(PORT, () => {
  console.log(`Agentic Mobile server running at http://${HOST}:${PORT}`);
  console.log(`  Agent Card: http://${HOST}:${PORT}/.well-known/agent.json`);
  console.log(`  MCP endpoint: http://${HOST}:${PORT}/mcp`);
  console.log(`  A2A endpoint: http://${HOST}:${PORT}/a2a`);
  console.log(`  Health: http://${HOST}:${PORT}/health`);
});
