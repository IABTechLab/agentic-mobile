# Agentic Mobile

## Project Overview

Agentic Mobile is an open standard designed for AI agents to orchestrate mobile in-app advertising workflows. It enables programmatic communication between intelligent agents and mobile advertising platforms, supporting tasks like discovering inventory, configuring pricing rules, and analyzing performance.

**Key Features:**
*   **Multi-Protocol Support:**
    *   **MCP (Model Context Protocol):** For direct AI assistant integration via stdio or HTTP.
    *   **A2A (Agent2Agent Protocol):** For agent-to-agent workflows with task management.
    *   **REST API:** Planned for traditional integrations.
*   **Domain Focus:** Mobile in-app advertising (SDK environments, real-time auctions, privacy constraints).

## Architecture

The project consists of a reference server implementation and documentation/schemas for the protocol.

### Protocol Layers
*   **Supply Side (v1):**
    *   **Inventory Protocol:** Manage apps, placements, and network configurations.
    *   **Pricing Protocol:** Configure rules, deals, blocklists, and experiments.
    *   **Reporting Protocol:** Access performance metrics.
*   **Demand Side (v2 - Planned):** Campaigns and Creative management.

### Server Implementation (`server/`)
The reference server is built with Node.js and TypeScript.

*   **Entry Points:**
    *   `server/src/index.ts`: MCP stdio server.
    *   `server/src/http-server.ts`: HTTP server (MCP + A2A endpoints).
*   **Core Logic:**
    *   `server/src/protocols/`: Implementation of Inventory, Pricing, and Reporting logic.
    *   `server/src/a2a/`: Agent2Agent protocol implementation (Agent Card, Task Manager).
    *   `server/src/store/`: In-memory data store (reference implementation).

## Getting Started

### Prerequisites
*   Node.js >= 18.0.0
*   npm

### Installation
```bash
cd server
npm install
```

### Running the Server

**Development Mode:**
*   **MCP Stdio:** `npm run dev` (Runs `tsx watch src/index.ts`)
*   **HTTP Server:** `npm run dev:http` (Runs `tsx watch src/http-server.ts`)

**Production Mode:**
*   **Build:** `npm run build`
*   **Start Stdio:** `npm start`
*   **Start HTTP:** `npm run start:http`

The HTTP server defaults to `http://localhost:3000`.

## Development Workflow

### Testing
*   **Run all tests:** `npm run test` (Uses Vitest)
*   **Run specific test:** `npm run test -- src/path/to/test.test.ts`
*   **Watch mode:** `npm run test -- --watch`

### Linting
*   **Check code:** `npm run lint` (Uses Biome)

### Key Files & Directories

*   `server/`: Reference server source code.
*   `docs/`: Detailed protocol specifications and guides.
    *   `docs/specification.md`: Main spec.
    *   `docs/protocols/`: Guides for MCP and A2A.
    *   `docs/supply/`: Specifics for supply-side protocols.
*   `schemas/v1/`: JSON Schema definitions.
*   `examples/`: Sample JSON payloads.
*   `CLAUDE.md`: Quick reference for AI assistants (contains useful commands and context).

## Key Concepts

*   **App:** A mobile application registered for monetization.
*   **Placement:** A specific ad slot within an app (e.g., Banner, Interstitial, Rewarded).
*   **Rule:** A pricing configuration defining floor prices and targeting criteria.
*   **Deal:** A private marketplace agreement between buyers and sellers.
*   **Experiment:** An A/B test for comparing different pricing strategies.

## Integration

### MCP Integration
Configure your MCP client (e.g., Claude Desktop) to run the server via stdio:
```json
{
  "mcpServers": {
    "agentic-mobile": {
      "command": "npx",
      "args": ["tsx", "/path/to/agentic-mobile/server/src/index.ts"]
    }
  }
}
```

### A2A Integration
The HTTP server exposes A2A endpoints:
*   `GET /.well-known/agent.json`: Agent discovery.
*   `POST /a2a`: JSON-RPC endpoint for tasks.
*   `POST /a2a/subscribe`: SSE for task updates.
