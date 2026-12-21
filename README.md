# Agentic Mobile

An open standard for AI agents to orchestrate mobile in-app advertising workflows.

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)
[![Spec Version](https://img.shields.io/badge/spec-v1.0.0--draft-orange.svg)](docs/specification.md)

## Overview

Agentic Mobile enables AI agents to discover, configure, and optimize mobile advertising supply and demand. Built for the agentic era, it provides standardized interfaces for programmatic communication between intelligent agents and mobile advertising platforms.

**Multi-Protocol Support:**
- **MCP** (Model Context Protocol) - Direct AI assistant integration via stdio or HTTP
- **A2A** (Agent2Agent Protocol) - Agent-to-agent workflows with task management
- **REST API** - Traditional integrations (planned)

### Why Agentic Mobile?

Mobile in-app advertising has unique requirements:

- **SDK-based environments** with initialization and configuration needs
- **Real-time auction dynamics** with sub-200ms latency requirements
- **Platform-specific privacy** (ATT, Privacy Sandbox, SKAdNetwork)
- **Complex mediation** across multiple ad networks
- **Gradual rollouts** tied to app release cycles

Agentic Mobile addresses these with a protocol designed specifically for mobile.

## Protocol Structure

```
┌──────────────────────────────────────────────────────────────┐
│                       Agentic Mobile v1                            │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  ACCESS METHODS                                              │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐             │
│  │    MCP     │  │    A2A     │  │    REST    │             │
│  │  (stdio)   │  │   (HTTP)   │  │  (planned) │             │
│  └────────────┘  └────────────┘  └────────────┘             │
│                                                              │
│  SUPPLY SIDE (v1)                                            │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐             │
│  │ Inventory  │  │  Pricing   │  │ Reporting  │             │
│  │            │  │            │  │            │             │
│  │ • Apps     │  │ • Rules    │  │ • Summary  │             │
│  │ • Places   │  │ • Deals    │  │ • Breakdown│             │
│  │ • Networks │  │ • Tests    │  │            │             │
│  │ • Config   │  │ • Lists    │  │            │             │
│  └────────────┘  └────────────┘  └────────────┘             │
│                                                              │
│  DEMAND SIDE (v2 - Planned)                                  │
│  ┌────────────┐  ┌────────────┐                             │
│  │  Campaigns │  │  Creative  │                             │
│  └────────────┘  └────────────┘                             │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

## Supply Side Protocols (v1)

### Inventory Protocol

Manage mobile apps, ad placements, network configurations, and SDK settings.

| Task | Description |
|------|-------------|
| `inventory/list_apps` | List apps with filtering |
| `inventory/get_app` | Get app details |
| `inventory/create_app` | Create new app |
| `inventory/update_app` | Update app configuration |
| `inventory/list_placements` | List ad placements |
| `inventory/create_placement` | Create new placement |
| `inventory/update_placement` | Update placement configuration |
| `inventory/get_sdk_config` | Get SDK initialization config |

### Pricing Protocol

Configure pricing rules, private deals, block lists, and run A/B experiments.

| Task | Description |
|------|-------------|
| `pricing/list_rules` | List pricing rules |
| `pricing/create_rule` | Create pricing rule |
| `pricing/update_rule` | Update pricing rule |
| `pricing/list_deals` | List PMP deals |
| `pricing/create_deal` | Create private deal |
| `pricing/list_blocklists` | List block lists |
| `pricing/update_blocklist` | Update block list |
| `pricing/list_experiments` | List A/B experiments |
| `pricing/create_experiment` | Create experiment |
| `pricing/get_experiment_results` | Get experiment results |

### Reporting Protocol

Access performance metrics and analytics.

| Task | Description |
|------|-------------|
| `reporting/summary` | Aggregate metrics for period |
| `reporting/breakdown` | Metrics by dimension |

## Demand Side Protocols (v2 - Planned)

### Campaigns Protocol

Manage advertising campaigns, budgets, and targeting.

| Task | Description |
|------|-------------|
| `campaigns/list` | List campaigns |
| `campaigns/create` | Create campaign |
| `campaigns/update` | Update campaign |
| `campaigns/get_delivery` | Get delivery metrics |

### Creative Protocol

Manage creative assets and formats.

| Task | Description |
|------|-------------|
| `creative/list` | List creatives |
| `creative/upload` | Upload creative asset |
| `creative/preview` | Generate preview |
| `creative/list_formats` | List supported formats |

## Quick Start

### MCP Integration (Claude Desktop)

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "agentic-mobile": {
      "command": "npx",
      "args": ["tsx", "path/to/agentic-mobile/server/src/index.ts"]
    }
  }
}
```

### A2A Integration (Agent Discovery)

Discover agent capabilities via Agent Card:

```bash
curl https://your-server.com/.well-known/agent.json
```

### Client Installation

```bash
# Clone the repository and build the client
cd client && npm install && npm run build

# Or link for local development
cd client && npm install && npm run build && npm link
```

### Example: List Apps

```typescript
// If using npm link or local path
import { AgenticMobileClient } from '@agentic-mobile/client';
// Or use relative import: import { AgenticMobileClient } from './path/to/client/dist/index.js';

const client = new AgenticMobileClient({
  baseUrl: 'http://localhost:3000',
});

// List all active iOS apps
const result = await client.callTool({
  name: 'inventory/list_apps',
  arguments: { platform: 'IOS', status: 'ACTIVE' }
});
```

### Example: Create Pricing Rule

```typescript
// Create a rule for US iOS users with $5 floor
const result = await client.callTool({
  name: 'pricing/create_rule',
  arguments: {
    name: 'US iOS Premium',
    placement_ids: ['plc_123', 'plc_456'],
    networks: ['meta', 'vungle', 'inmobi'],
    floor: 5.0,
    targeting: {
      countries: ['USA'],
      os: ['IOS']
    },
    priority: 8
  }
});
```

### Example: Run A/B Experiment

```typescript
// Test higher floor price
const result = await client.callTool({
  name: 'pricing/create_experiment',
  arguments: {
    name: 'Floor Price Test',
    placement_ids: ['plc_123'],
    variants: [
      { name: 'control', allocation: 0.5 },
      { name: 'high_floor', allocation: 0.5, floor: 8.0 }
    ],
    traffic_percent: 20,
    start_date: '2025-12-01'
  }
});
```

## Documentation

- [Full Specification](docs/specification.md)
- **Access Methods**
  - [MCP Guide](docs/protocols/mcp-guide.md) - AI assistant integration
  - [A2A Guide](docs/protocols/a2a-guide.md) - Agent-to-agent workflows
- **Supply Side**
  - [Inventory Protocol](docs/supply/inventory.md)
  - [Pricing Protocol](docs/supply/pricing.md)
  - [Reporting Protocol](docs/supply/reporting.md)
- **Demand Side** (v2)
  - [Campaigns Protocol](docs/demand/campaigns.md)
  - [Creative Protocol](docs/demand/creative.md)

## Schemas

JSON Schema definitions for all data structures:

- [schemas/v1/inventory/](schemas/v1/inventory/) - App, Placement, NetworkConfig
- [schemas/v1/common/](schemas/v1/common/) - Shared enums (Platform, Format, Status)
- [schemas/v1/targeting/](schemas/v1/targeting/) - Targeting criteria
- [schemas/v1/creative/](schemas/v1/creative/) - Creative assets
- [schemas/v1/measurement/](schemas/v1/measurement/) - Metrics definitions

## Examples

Sample request/response payloads:

- [examples/](examples/)

## Reference Implementation

A TypeScript reference implementation is available:

- [server/](server/)

## Relationship to Other Protocols

| Protocol | Relationship |
|----------|--------------|
| [MCP](https://modelcontextprotocol.io) | Foundation - Agentic Mobile implements MCP tool primitives |
| [A2A](https://a2a-protocol.org) | Foundation - Agentic Mobile supports A2A task-based workflows |
| [OpenRTB](https://iabtechlab.com/standards/openrtb/) | Integration - Agentic Mobile orchestrates OpenRTB auctions |

## Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

### Working Group

Agentic Mobile is developed by the Agentic Mobile Working Group under IAB Tech Lab. To participate:

1. Open an issue or pull request on this repository
2. Join the discussion in GitHub Discussions (coming soon)

## License

This specification is licensed under [Apache License 2.0](LICENSE).

## Acknowledgments

Developed with contributions from:

- IAB Tech Lab Agentic Mobile Working Group
- Model Context Protocol community
- Industry reviewers and implementers

**Disclaimer**

THE STANDARDS, THE SPECIFICATIONS, THE MEASUREMENT GUIDELINES, AND ANY OTHER MATERIALS OR SERVICES PROVIDED TO OR USED BY YOU HEREUNDER (THE "PRODUCTS AND SERVICES") ARE PROVIDED "AS IS" AND "AS AVAILABLE," AND IAB TECHNOLOGY LABORATORY, INC. ("TECH LAB") MAKES NO WARRANTY WITH RESPECT TO THE SAME AND HEREBY DISCLAIMS ANY AND ALL EXPRESS, IMPLIED, OR STATUTORY WARRANTIES, INCLUDING, WITHOUT LIMITATION, ANY WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AVAILABILITY, ERROR-FREE OR UNINTERRUPTED OPERATION, AND ANY WARRANTIES ARISING FROM A COURSE OF DEALING, COURSE OF PERFORMANCE, OR USAGE OF TRADE. TO THE EXTENT THAT TECH LAB MAY NOT AS A MATTER OF APPLICABLE LAW DISCLAIM ANY IMPLIED WARRANTY, THE SCOPE AND DURATION OF SUCH WARRANTY WILL BE THE MINIMUM PERMITTED UNDER SUCH LAW. THE PRODUCTS AND SERVICES DO NOT CONSTITUTE BUSINESS OR LEGAL ADVICE. TECH LAB DOES NOT WARRANT THAT THE PRODUCTS AND SERVICES PROVIDED TO OR USED BY YOU HEREUNDER SHALL CAUSE YOU AND/OR YOUR PRODUCTS OR SERVICES TO BE IN COMPLIANCE WITH ANY APPLICABLE LAWS, REGULATIONS, OR SELF-REGULATORY FRAMEWORKS, AND YOU ARE SOLELY RESPONSIBLE FOR COMPLIANCE WITH THE SAME, INCLUDING, BUT NOT LIMITED TO, DATA PROTECTION LAWS, SUCH AS THE PERSONAL INFORMATION PROTECTION AND ELECTRONIC DOCUMENTS ACT (CANADA), THE DATA PROTECTION DIRECTIVE (EU), THE E-PRIVACY DIRECTIVE (EU), THE GENERAL DATA PROTECTION REGULATION (EU), AND THE E-PRIVACY REGULATION (EU) AS AND WHEN THEY BECOME EFFECTIVE
