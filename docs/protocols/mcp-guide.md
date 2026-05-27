# MCP Protocol Guide

Agentic Mobile is built on the Model Context Protocol (MCP) for direct AI assistant integration. This guide covers MCP setup and usage.

## Overview

MCP enables AI assistants like Claude to directly interact with Agentic Mobile servers through tool calls. This is ideal for:

- **Single-agent operations**: Direct tool invocation
- **Interactive workflows**: Human-in-the-loop with AI assistance
- **Development/testing**: Quick iteration on advertising configurations

## Protocol Comparison

| Feature | MCP | A2A |
|---------|-----|-----|
| **Use Case** | Direct AI assistant integration | Agent-to-agent workflows |
| **Transport** | stdio, HTTP | HTTP, SSE, WebSocket |
| **Discovery** | Tool listing | Agent Cards |
| **State** | Stateless tool calls | Task lifecycle |
| **Best For** | Single-agent operations | Multi-agent collaboration |

## Setup

### Claude Desktop Configuration

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "agentic-mobile": {
      "command": "npx",
      "args": ["tsx", "/path/to/agentic-mobile/server/src/index.ts"],
      "env": {
        "AGENTIC_MOBILE_API_KEY": "your-api-key"
      }
    }
  }
}
```

### HTTP Mode

For HTTP-based MCP access:

```json
{
  "mcpServers": {
    "agentic-mobile": {
      "url": "https://your-server.com/mcp",
      "headers": {
        "Authorization": "Bearer your-token"
      }
    }
  }
}
```

## Available Tools

### Inventory Protocol

| Tool | Description |
|------|-------------|
| `inventory/list_apps` | List registered mobile apps |
| `inventory/get_app` | Get app details by ID |
| `inventory/update_app` | Update app configuration |
| `inventory/list_placements` | List ad placements for an app |
| `inventory/update_placement` | Update placement settings |
| `inventory/get_sdk_config` | Get SDK initialization config |

### Pricing Protocol

| Tool | Description |
|------|-------------|
| `pricing/list_rules` | List floor price rules |
| `pricing/create_rule` | Create pricing rule |
| `pricing/update_rule` | Update rule |
| `pricing/delete_rule` | Delete rule |
| `pricing/list_deals` | List PMP deals |
| `pricing/create_deal` | Create deal |
| `pricing/update_deal` | Update deal |
| `pricing/delete_deal` | Delete deal |
| `pricing/list_blocklists` | List blocklists |
| `pricing/create_blocklist` | Create blocklist |
| `pricing/update_blocklist` | Update blocklist |
| `pricing/list_experiments` | List A/B experiments |
| `pricing/create_experiment` | Create experiment |
| `pricing/update_experiment` | Update experiment |

### Reporting Protocol

| Tool | Description |
|------|-------------|
| `reporting/summary` | Get aggregate metrics |
| `reporting/breakdown` | Get metrics by dimension |

## Usage Examples

### List Apps

```
User: Show me all active iOS apps

Claude: I'll list your active iOS apps.

[Calls inventory/list_apps with { platform: "IOS", status: "ACTIVE" }]

You have 3 active iOS apps:
1. Example Game (app_abc123) - 5 placements
2. Puzzle Master (app_def456) - 3 placements
3. Word Challenge (app_ghi789) - 4 placements
```

### Create Floor Price Rule

```
User: Set a $5 floor for US traffic on the main banner

Claude: I'll create a floor price rule for US traffic.

[Calls pricing/create_rule with:
{
  "name": "US Premium Floor",
  "placement_ids": ["pl_banner_main"],
  "floor": 5.0,
  "targeting": { "countries": ["US"] }
}]

Created rule "US Premium Floor" with $5.00 floor for US traffic.
```

### Create A/B Experiment

```
User: Test if a higher floor increases revenue on rewarded video

Claude: I'll set up an A/B test comparing floor prices.

[Calls pricing/create_experiment with:
{
  "name": "Rewarded Video Floor Test",
  "placement_ids": ["pl_rewarded"],
  "variants": [
    { "name": "control", "allocation": 0.5, "floor": 8.0 },
    { "name": "high_floor", "allocation": 0.5, "floor": 12.0 }
  ],
  "traffic_percent": 20,
  "start_date": "2025-12-01T00:00:00Z"
}]

Created experiment "Rewarded Video Floor Test":
- Control: $8.00 floor (50% of test traffic)
- High floor: $12.00 floor (50% of test traffic)
- 20% of total traffic in experiment
- Starts December 1, 2025
```

### Get Performance Report

```
User: How did our apps perform last week?

Claude: I'll get your performance summary for last week.

[Calls reporting/summary with:
{
  "start": "2025-11-21T00:00:00Z",
  "end": "2025-11-28T00:00:00Z"
}]

Last 7 days performance:
- Requests: 1,250,000
- Impressions: 1,062,500
- Revenue: $4,250.00
- Fill rate: 85%
- eCPM: $4.00

[Calls reporting/breakdown with dimension: "network"]

Revenue by network:
1. Meta: $2,025 (47.6%) - eCPM $4.50
2. Vungle: $1,360 (32.0%) - eCPM $4.00
3. InMobi: $865 (20.4%) - eCPM $3.18
```

## JSON-RPC Format

MCP uses JSON-RPC 2.0 over the configured transport.

### List Tools

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "tools/list",
  "params": {}
}
```

### Call Tool

```json
{
  "jsonrpc": "2.0",
  "id": "2",
  "method": "tools/call",
  "params": {
    "name": "inventory/list_apps",
    "arguments": {
      "platform": "IOS",
      "status": "ACTIVE"
    }
  }
}
```

### Response

```json
{
  "jsonrpc": "2.0",
  "id": "2",
  "result": {
    "content": [
      {
        "type": "text",
        "text": "{ \"apps\": [...], \"total\": 5 }"
      }
    ]
  }
}
```

## Error Handling

MCP errors follow JSON-RPC 2.0 format:

```json
{
  "jsonrpc": "2.0",
  "id": "2",
  "error": {
    "code": -32602,
    "message": "Invalid params: app_id is required"
  }
}
```

### Error Codes

| Code | Meaning |
|------|---------|
| -32700 | Parse error (invalid JSON) |
| -32600 | Invalid request |
| -32601 | Method not found |
| -32602 | Invalid params |
| -32603 | Internal error |

## Best Practices

1. **Use specific filters** to reduce response size
2. **Batch related operations** when possible
3. **Validate inputs** before making tool calls
4. **Handle errors gracefully** with user-friendly messages
5. **Cache static data** like app lists with reasonable TTL

## Next Steps

- [A2A Guide](./a2a-guide.md) - Agent-to-agent workflows
- [Inventory Protocol](../supply/inventory.md) - Detailed inventory operations
- [Pricing Protocol](../supply/pricing.md) - Rules, deals, experiments
- [Reporting Protocol](../supply/reporting.md) - Performance metrics
