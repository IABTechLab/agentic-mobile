#!/usr/bin/env node

/**
 * Agentic Mobile Reference Server
 *
 * A reference implementation of the Agentic Mobile protocol using MCP SDK.
 *
 * Usage:
 *   npx tsx src/index.ts
 *
 * Or connect via MCP client:
 *   {
 *     "mcpServers": {
 *       "agentic-mobile": {
 *         "command": "npx",
 *         "args": ["tsx", "path/to/server/src/index.ts"]
 *       }
 *     }
 *   }
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

import { inventoryHandlers, inventoryTools } from "./protocols/inventory.js";
import { pricingHandlers, pricingTools } from "./protocols/pricing.js";
import { reportingHandlers, reportingTools } from "./protocols/reporting.js";

// Combine all handlers
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const allHandlers: Record<string, (params: any) => Promise<unknown>> = {
  ...inventoryHandlers,
  ...pricingHandlers,
  ...reportingHandlers,
};

// Combine all tools
const allTools = [...inventoryTools, ...pricingTools, ...reportingTools];

// Create server instance
const server = new Server(
  {
    name: "agentic-mobile-server",
    version: "0.1.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools: allTools };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  const handler = allHandlers[name];
  if (!handler) {
    throw new Error(`Unknown tool: ${name}`);
  }

  try {
    const result = await handler(args);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({ error: message }),
        },
      ],
      isError: true,
    };
  }
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Agentic Mobile server running on stdio");
}

main().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
