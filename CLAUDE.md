# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

MobileCP (Mobile Context Protocol) is an open standard for AI agents to orchestrate mobile in-app advertising workflows. It provides standardized interfaces for programmatic communication between intelligent agents and mobile advertising platforms.

**Multi-Protocol Support:**
- **MCP** (Model Context Protocol) - Direct AI assistant integration via stdio or HTTP
- **A2A** (Agent2Agent Protocol) - Agent-to-agent workflows with task management

## Build and Development Commands

```bash
# Install dependencies
cd server && npm install

# Development (MCP stdio mode)
npm run dev

# Development (HTTP mode with MCP + A2A)
npm run dev:http

# Build for production
npm run build

# Run production (stdio)
npm start

# Run production (HTTP)
npm run start:http

# Linting
npm run lint

# Run tests
npm run test

# Run a single test file
npm run test -- src/path/to/test.test.ts

# Run tests in watch mode
npm run test -- --watch
```

Environment variables for HTTP server:
- `PORT` - Server port (default: 3000)
- `HOST` - Server host (default: localhost)

HTTP server runs at `http://localhost:3000` with endpoints:
- `GET /.well-known/agent.json` - A2A Agent Card discovery
- `POST /mcp` - MCP JSON-RPC endpoint
- `POST /a2a` - A2A JSON-RPC endpoint
- `POST /a2a/subscribe` - A2A task subscription (SSE)
- `GET /health` - Health check

## Architecture

### Server Structure (`server/src/`)

```
server/src/
├── index.ts           # MCP stdio server entry point
├── http-server.ts     # HTTP server (MCP + A2A endpoints)
├── protocols/         # Protocol handlers (business logic)
│   ├── inventory.ts   # App/placement management
│   ├── pricing.ts     # Rules, deals, blocklists, experiments
│   └── reporting.ts   # Metrics and analytics
├── a2a/               # A2A protocol implementation
│   ├── types.ts       # A2A type definitions
│   ├── agent-card.ts  # Agent Card generator
│   ├── task-manager.ts# Task lifecycle (SUBMITTED→WORKING→COMPLETED)
│   └── handlers.ts    # A2A JSON-RPC handlers
├── store/
│   └── memory.ts      # In-memory data store (reference implementation)
└── types/
    └── index.ts       # Shared TypeScript types
```

### Protocol Organization

MobileCP v1 implements three supply-side protocols:

1. **Inventory Protocol** - Apps, placements, network configs, SDK settings
2. **Pricing Protocol** - Floor rules, PMP deals, blocklists, A/B experiments
3. **Reporting Protocol** - Performance metrics and breakdowns

Each protocol handler in `server/src/protocols/` registers MCP tools and handles JSON-RPC calls.

### Key Patterns

- **MCP Server**: Uses `@modelcontextprotocol/sdk` with `Server` class and `StdioServerTransport`
- **Tool Registration**: Tools registered via `setRequestHandler(ListToolsRequestSchema, ...)` and `setRequestHandler(CallToolRequestSchema, ...)`
- **A2A Task States**: `SUBMITTED` → `WORKING` → `COMPLETED|FAILED|INPUT_REQUIRED`
- **JSON-RPC 2.0**: All communication uses JSON-RPC 2.0 message format

### Handler Pattern

Each protocol file exports two things:
- `handlers`: Object mapping tool names to async handler functions
- `tools`: Array of MCP tool definitions with JSON Schema input validation

```typescript
// Example from protocols/inventory.ts
export const inventoryHandlers = {
  "inventory/list_apps": async (params: ListAppsRequest) => {
    return store.listApps({ ... });
  },
};

export const inventoryTools = [
  { name: "inventory/list_apps", description: "...", inputSchema: { ... } },
];
```

Handlers are composed via spread in entry points:
```typescript
const allHandlers = { ...inventoryHandlers, ...pricingHandlers, ...reportingHandlers };
```

### Schemas and Examples

- `schemas/v1/` - JSON Schema definitions for all data structures
- `examples/` - Sample request/response payloads for each protocol task

## TypeScript Configuration

- Target: ES2022 with NodeNext modules
- Strict mode enabled
- Output: `dist/` directory
- Uses `.js` extensions in imports (required for ESM)

## Domain Context

Mobile in-app advertising terminology:
- **App**: Mobile application registered for monetization
- **Placement**: Location within app where ads display (BANNER, INTERSTITIAL, REWARDED, NATIVE)
- **Network**: Ad network/demand source (e.g., Meta, Vungle, InMobi)
- **Rule**: Pricing configuration with floor price and targeting
- **Deal**: Private marketplace agreement with specific buyers
- **Experiment**: A/B test comparing pricing configurations
