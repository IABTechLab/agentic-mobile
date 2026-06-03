# A2A Protocol Guide

Agentic Mobile supports both Model Context Protocol (MCP) and Agent2Agent Protocol (A2A) for maximum interoperability. This guide covers A2A integration.

## Overview

The A2A protocol enables agent-to-agent communication for complex workflows requiring:

- **Multi-agent collaboration**: Buy-side and sell-side agents negotiating deals
- **Long-running tasks**: Campaign optimizations, experiment analysis
- **Approval workflows**: Human-in-the-loop for budget changes
- **Cross-platform orchestration**: Agents from different vendors working together

## Protocol Comparison

| Feature | MCP | A2A |
|---------|-----|-----|
| **Use Case** | Direct AI assistant integration | Agent-to-agent workflows |
| **Transport** | stdio, HTTP | HTTP, SSE, WebSocket |
| **Discovery** | Tool listing | Agent Cards |
| **State** | Stateless tool calls | Task lifecycle |
| **Best For** | Single-agent operations | Multi-agent collaboration |

## Agent Card

Agentic Mobile servers expose an Agent Card at `/.well-known/agent.json`:

```json
{
  "name": "Agentic Mobile Server",
  "version": "1.0.0",
  "description": "Mobile in-app advertising management",
  "url": "https://your-server.com",
  "protocols": ["mcp", "a2a"],
  "capabilities": {
    "streaming": true,
    "pushNotifications": false
  },
  "skills": [
    {
      "id": "inventory/list_apps",
      "name": "List Apps",
      "description": "List all registered mobile apps",
      "inputSchema": {
        "type": "object",
        "properties": {
          "platform": { "type": "string", "enum": ["IOS", "ANDROID"] },
          "status": { "type": "string", "enum": ["ACTIVE", "PAUSED", "ARCHIVED"] }
        }
      },
      "examples": [
        { "platform": "IOS", "status": "ACTIVE" }
      ]
    },
    {
      "id": "pricing/create_experiment",
      "name": "Create A/B Experiment",
      "description": "Create a pricing experiment with variants",
      "inputSchema": { "$ref": "/schemas/v1/pricing/experiment.json" }
    }
  ],
  "authentication": {
    "schemes": ["bearer", "apiKey"]
  }
}
```

### Discovering Agents

```typescript
// Fetch agent capabilities
const response = await fetch('https://agentic-mobile.example.com/.well-known/agent.json');
const agentCard = await response.json();

// List available skills
console.log(agentCard.skills.map(s => s.id));
// ["inventory/list_apps", "inventory/get_app", "pricing/create_rule", ...]
```

## Task Lifecycle

A2A uses task-based communication with defined states:

```
┌──────────┐
│ SUBMITTED│
└────┬─────┘
     │
     ▼
┌──────────┐     ┌────────────────┐
│ WORKING  │────▶│ INPUT_REQUIRED │
└────┬─────┘     └───────┬────────┘
     │                   │
     ▼                   │
┌──────────┐◀────────────┘
│COMPLETED │
└──────────┘
     │
     ├──▶ FAILED
     ├──▶ CANCELLED
     └──▶ REJECTED
```

### Task States

| State | Description |
|-------|-------------|
| `SUBMITTED` | Task received and queued |
| `WORKING` | Processing in progress |
| `INPUT_REQUIRED` | Awaiting additional information |
| `COMPLETED` | Successfully finished (terminal) |
| `FAILED` | Error occurred (terminal) |
| `CANCELLED` | User cancelled (terminal) |
| `REJECTED` | Agent declined task (terminal) |

## A2A Endpoints

### Send Message (Create/Continue Task)

```http
POST /a2a/message
Content-Type: application/json

{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "message/send",
  "params": {
    "message": {
      "role": "user",
      "parts": [
        {
          "type": "text",
          "text": "List all active iOS apps"
        }
      ]
    }
  }
}
```

**Response:**

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "task": {
      "id": "task_abc123",
      "contextId": "ctx_xyz789",
      "status": {
        "state": "COMPLETED",
        "timestamp": "2025-11-28T10:00:00Z"
      },
      "artifacts": [
        {
          "type": "data",
          "mimeType": "application/json",
          "data": {
            "apps": [...],
            "total": 5
          }
        }
      ]
    }
  }
}
```

### Get Task Status

```http
POST /a2a/task
Content-Type: application/json

{
  "jsonrpc": "2.0",
  "id": "2",
  "method": "task/get",
  "params": {
    "taskId": "task_abc123"
  }
}
```

### Cancel Task

```http
POST /a2a/task
Content-Type: application/json

{
  "jsonrpc": "2.0",
  "id": "3",
  "method": "task/cancel",
  "params": {
    "taskId": "task_abc123"
  }
}
```

### Subscribe to Task (Streaming)

```http
POST /a2a/subscribe
Content-Type: application/json

{
  "jsonrpc": "2.0",
  "id": "4",
  "method": "task/subscribe",
  "params": {
    "taskId": "task_abc123"
  }
}
```

Returns Server-Sent Events (SSE) stream with task updates.

## Skill Invocation

Skills can be invoked directly by ID:

```http
POST /a2a/message
Content-Type: application/json

{
  "jsonrpc": "2.0",
  "id": "5",
  "method": "message/send",
  "params": {
    "message": {
      "role": "user",
      "parts": [
        {
          "type": "data",
          "mimeType": "application/json",
          "data": {
            "skill": "pricing/create_experiment",
            "input": {
              "name": "Floor Test Q4",
              "placement_ids": ["pl_abc123"],
              "variants": [
                { "name": "control", "allocation": 0.5, "floor": 3.0 },
                { "name": "high_floor", "allocation": 0.5, "floor": 6.0 }
              ],
              "traffic_percent": 20,
              "start_date": "2025-12-01T00:00:00Z"
            }
          }
        }
      ]
    }
  }
}
```

## Multi-Agent Workflows

### Example: Demand-Side Agent Requesting Inventory

```typescript
// DSP Agent discovers SSP capabilities
const sspCard = await fetch('https://ssp.example.com/.well-known/agent.json')
  .then(r => r.json());

// Create a negotiation task
const task = await a2aClient.sendMessage({
  contextId: 'deal_negotiation_001',
  message: {
    role: 'user',
    parts: [{
      type: 'data',
      mimeType: 'application/json',
      data: {
        skill: 'pricing/create_deal',
        input: {
          name: 'Holiday Campaign',
          deal_id: 'PMP-DSP-2025-001',
          placement_ids: ['pl_abc123'],
          buyer: 'ExampleDSP',
          floor: 8.5,
          type: 'PREFERRED',
          start_date: '2025-12-01T00:00:00Z',
          end_date: '2025-12-31T23:59:59Z'
        }
      }
    }]
  }
});

// Handle approval workflow
if (task.status.state === 'INPUT_REQUIRED') {
  // Human approval needed on SSP side
  await waitForApproval(task.id);
}
```

### Example: Experiment Orchestration

```typescript
// Create experiment
const createTask = await a2aClient.sendMessage({
  message: {
    role: 'user',
    parts: [{
      type: 'data',
      data: {
        skill: 'pricing/create_experiment',
        input: { /* experiment config */ }
      }
    }]
  }
});

// Subscribe to experiment results
const subscription = a2aClient.subscribe(createTask.task.id);

subscription.on('update', (event) => {
  if (event.status.state === 'COMPLETED') {
    const results = event.artifacts[0].data;
    // Analyze experiment results
  }
});
```

## Authentication

A2A requests require authentication via the `Authorization` header:

```http
Authorization: Bearer <token>
```

Or API key:

```http
X-API-Key: <api_key>
```

## Error Handling

A2A errors follow JSON-RPC 2.0 format:

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "error": {
    "code": -32001,
    "message": "Task not found",
    "data": {
      "taskId": "task_invalid"
    }
  }
}
```

### Error Codes

| Code | Name | Description |
|------|------|-------------|
| -32700 | Parse Error | Invalid JSON |
| -32600 | Invalid Request | Invalid JSON-RPC |
| -32601 | Method Not Found | Unknown method |
| -32602 | Invalid Params | Invalid parameters |
| -32603 | Internal Error | Server error |
| -32001 | Task Not Found | Task ID doesn't exist |
| -32002 | Skill Not Found | Unknown skill ID |
| -32003 | Auth Required | Authentication needed |

## Best Practices

1. **Use context IDs** to group related tasks
2. **Subscribe to long-running tasks** instead of polling
3. **Handle INPUT_REQUIRED** states for approval workflows
4. **Cache Agent Cards** with reasonable TTL (5 minutes)
5. **Implement exponential backoff** for retries

## Next Steps

- [MCP Guide](./mcp-guide.md) - Direct AI assistant integration
- [Inventory Protocol](../supply/inventory.md) - App and placement management
- [Pricing Protocol](../supply/pricing.md) - Rules, deals, experiments
