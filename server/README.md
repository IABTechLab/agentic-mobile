# Agentic Mobile Reference Server

A reference implementation of the Agentic Mobile protocol server supporting both MCP and A2A protocols.

## Overview

This server demonstrates how to implement Agentic Mobile protocols:

- **Inventory Protocol**: App and placement management
- **Pricing Protocol**: Rules, deals, blocklists, experiments
- **Reporting Protocol**: Performance metrics and breakdowns

**Access Methods:**

| Protocol | Mode | Endpoint |
|----------|------|----------|
| MCP | stdio | `npm run dev` |
| MCP | HTTP | `POST /mcp` |
| A2A | HTTP | `POST /a2a` |
| A2A | Discovery | `GET /.well-known/agent.json` |

## Quick Start

### MCP Mode (stdio)

For Claude Desktop or MCP-compatible clients:

```bash
npm install
npm run dev
```

### HTTP Mode (MCP + A2A)

For HTTP-based access with both protocols:

```bash
npm install
npm run dev:http
```

Server runs at `http://localhost:3000`:

- `GET /.well-known/agent.json` - Agent Card (A2A discovery)
- `POST /mcp` - MCP JSON-RPC endpoint
- `POST /a2a` - A2A JSON-RPC endpoint
- `POST /a2a/subscribe` - A2A task subscription (SSE)
- `GET /health` - Health check

### Production

```bash
npm run build
npm start       # MCP stdio mode
npm start:http  # HTTP mode
```

### Postgres Mode

```bash
export AGENTIC_MOBILE_STORE=postgres
export DATABASE_URL=postgresql://agentic_mobile:agentic_mobile@localhost:5432/agentic_mobile
npm run db:migrate
npm run db:seed
npm run dev:http
```

> Prefer `docker-compose up` from the repo root to boot Postgres + the server together.

## Architecture

```
src/
├── index.ts           # MCP stdio server entry point
├── http-server.ts     # HTTP server (MCP + A2A)
├── protocols/
│   ├── inventory.ts   # Inventory protocol handlers
│   ├── pricing.ts     # Pricing protocol handlers
│   └── reporting.ts   # Reporting protocol handlers
├── a2a/
│   ├── index.ts       # A2A module exports
│   ├── types.ts       # A2A type definitions
│   ├── agent-card.ts  # Agent Card generator
│   ├── task-manager.ts# Task lifecycle management
│   └── handlers.ts    # A2A JSON-RPC handlers
├── store/
│   ├── index.ts       # Store selector (memory or Postgres)
│   ├── memory.ts      # In-memory data store (demo)
│   └── postgres.ts    # Postgres-backed store
└── types/
    └── index.ts       # TypeScript type definitions
```

## OpenAPI

`openapi.yaml` describes the HTTP surface aligned with MCP tool names (`/mcp`, `/a2a`, `/a2a/subscribe`, `/health`, agent card).

## Implementing Your Own Server

1. **Implement protocol handlers**: Each protocol defines a set of JSON-RPC methods
2. **Connect to your data store**: Replace the in-memory store with your database
3. **Add authentication**: Implement your auth middleware

```typescript
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const server = new Server({
  name: "my-agentic-mobile-server",
  version: "1.0.0",
}, {
  capabilities: {
    tools: {},
  },
});

// Register inventory tools
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "inventory/list_apps",
      description: "List all registered apps",
      inputSchema: { /* ... */ },
    },
    // ... more tools
  ],
}));

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case "inventory/list_apps":
      return handleListApps(args);
    // ... more handlers
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
```

## A2A Integration

### Agent Card Discovery

```bash
curl http://localhost:3000/.well-known/agent.json
```

Returns available skills and capabilities for agent-to-agent discovery.

### A2A Task Invocation

```bash
curl -X POST http://localhost:3000/a2a \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": "1",
    "method": "message/send",
    "params": {
      "message": {
        "role": "user",
        "parts": [{
          "type": "data",
          "data": {
            "skill": "inventory/list_apps",
            "input": { "platform": "IOS" }
          }
        }]
      }
    }
  }'
```

### Task Lifecycle

A2A tasks progress through states:
- `SUBMITTED` → `WORKING` → `COMPLETED`
- or `SUBMITTED` → `WORKING` → `FAILED`
- or `SUBMITTED` → `WORKING` → `INPUT_REQUIRED` (awaiting input)

## Protocol Methods

### Inventory Protocol
- `inventory/list_apps` - List registered apps
- `inventory/get_app` - Get app details
- `inventory/update_app` - Update app configuration
- `inventory/list_placements` - List ad placements
- `inventory/update_placement` - Update placement settings
- `inventory/get_sdk_config` - Get SDK initialization config

### Pricing Protocol
- `pricing/list_rules` - List pricing rules
- `pricing/create_rule` - Create floor price rule
- `pricing/update_rule` - Update rule
- `pricing/delete_rule` - Delete rule
- `pricing/list_deals` - List PMP deals
- `pricing/create_deal` - Create deal
- `pricing/update_deal` - Update deal
- `pricing/delete_deal` - Delete deal
- `pricing/list_blocklists` - List blocklists
- `pricing/create_blocklist` - Create blocklist
- `pricing/update_blocklist` - Update blocklist
- `pricing/list_experiments` - List A/B experiments
- `pricing/create_experiment` - Create experiment
- `pricing/update_experiment` - Update experiment

### Reporting Protocol
- `reporting/summary` - Get aggregate metrics
- `reporting/breakdown` - Get metrics by dimension

## License

Apache 2.0
