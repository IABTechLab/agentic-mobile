# Agentic Mobile Specification

**Version:** 1.0.0-draft
**Status:** Draft for Public Comment
**Last Updated:** December 2025

---

## Abstract

The Agentic Mobile is an open standard that enables AI agents to discover, configure, and optimize mobile in-app advertising workflows. Agentic Mobile provides both Model Context Protocol (MCP) and Agent2Agent Protocol (A2A) access methods for maximum interoperability.

- **MCP integration** enables direct tool calls from AI assistants like Claude
- **A2A support** facilitates complex workflows requiring multi-agent collaboration

Version 1.0 focuses on Supply-Side Platform (SSP) operations with a defined extension path for Demand-Side Platform (DSP) integration in version 2.0.

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Conformance](#2-conformance)
3. [Terminology](#3-terminology)
4. [Architecture](#4-architecture)
5. [Protocol Access Methods](#5-protocol-access-methods)
   - 5.1 [MCP Integration](#51-mcp-integration)
   - 5.2 [A2A Integration](#52-a2a-integration)
6. [Protocol Fundamentals](#6-protocol-fundamentals)
7. [Supply Side Protocols](#7-supply-side-protocols)
   - 7.1 [Inventory Protocol](#71-inventory-protocol)
   - 7.2 [Pricing Protocol](#72-pricing-protocol)
   - 7.3 [Reporting Protocol](#73-reporting-protocol)
8. [Demand Side Protocols (v2)](#8-demand-side-protocols-v2)
   - 8.1 [Campaigns Protocol](#81-campaigns-protocol)
   - 8.2 [Creative Protocol](#82-creative-protocol)
9. [Security & Privacy](#9-security--privacy)
10. [References](#10-references)

---

## 1. Introduction

### 1.1 Background

The advertising technology industry is transforming with AI agents capable of autonomous decision-making. While OpenRTB standardizes real-time bidding, there is no equivalent standard for AI agent communication in mobile advertising contexts.

Mobile in-app advertising presents unique requirements:

- SDK-based environments with initialization and configuration needs
- Real-time auction dynamics with sub-200ms latency requirements
- Platform-specific privacy frameworks (ATT, Privacy Sandbox, SKAdNetwork)
- Complex mediation across multiple ad networks
- Gradual rollouts tied to app release cycles

Agentic Mobile addresses these with a protocol designed specifically for mobile.

### 1.2 Scope

**Version 1.0 (Supply Side):**
- Inventory management (apps, placements, networks)
- Pricing configuration (rules, deals, block lists)
- A/B experimentation
- Performance reporting

**Version 2.0 (Demand Side - Planned):**
- Campaign management
- Creative management

---

## 2. Conformance

The key words "MUST", "MUST NOT", "REQUIRED", "SHALL", "SHALL NOT", "SHOULD", "SHOULD NOT", "RECOMMENDED", "MAY", and "OPTIONAL" are interpreted as described in RFC 2119.

A conforming implementation:

1. MUST implement Protocol Fundamentals (Section 5)
2. MUST implement at least one protocol from Section 6
3. MUST support JSON-RPC 2.0 message format
4. MUST implement authentication as specified in Section 8

---

## 3. Terminology

| Term | Definition |
|------|------------|
| **Agent** | An AI system capable of autonomous decision-making |
| **App** | A mobile application registered for monetization |
| **Placement** | A location within an app where ads can be displayed |
| **Network** | An ad network or demand source (e.g., Meta, Vungle, InMobi) |
| **Rule** | A pricing configuration with targeting and network selection |
| **Deal** | A private marketplace agreement with specific buyers |
| **Experiment** | An A/B test comparing pricing configurations |

---

## 4. Architecture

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
│  └────────────┘  └────────────┘  └────────────┘             │
│                                                              │
│  DEMAND SIDE (v2)                                            │
│  ┌────────────┐  ┌────────────┐                             │
│  │  Campaigns │  │  Creative  │                             │
│  └────────────┘  └────────────┘                             │
│                                                              │
└──────────────────────────────────────────────────────────────┘
                           │
                           ▼
              ┌─────────────────────────┐
              │       OpenRTB 2.x       │
              │   Auction Execution     │
              └─────────────────────────┘
```

---

## 5. Protocol Access Methods

Agentic Mobile supports multiple access methods for different use cases.

### 5.1 MCP Integration

Model Context Protocol (MCP) enables direct integration with AI assistants.

**Transport:** stdio (local) or HTTP

**Discovery:**
```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "tools/list"
}
```

**Tool Call:**
```json
{
  "jsonrpc": "2.0",
  "id": "2",
  "method": "tools/call",
  "params": {
    "name": "inventory/list_apps",
    "arguments": { "platform": "IOS" }
  }
}
```

See [MCP Guide](protocols/mcp-guide.md) for detailed documentation.

### 5.2 A2A Integration

Agent2Agent Protocol (A2A) enables agent-to-agent communication for complex workflows.

**Agent Card Discovery:**

Servers MUST expose an Agent Card at `/.well-known/agent.json`:

```json
{
  "name": "Agentic Mobile Server",
  "version": "1.0.0",
  "url": "https://server.example.com",
  "protocols": ["mcp", "a2a"],
  "capabilities": {
    "streaming": true,
    "pushNotifications": false
  },
  "skills": [
    {
      "id": "inventory/list_apps",
      "name": "List Apps",
      "description": "List registered mobile apps"
    }
  ],
  "authentication": {
    "schemes": ["bearer", "apiKey"]
  }
}
```

**Task Lifecycle:**

| State | Description |
|-------|-------------|
| `SUBMITTED` | Task received and queued |
| `WORKING` | Processing in progress |
| `INPUT_REQUIRED` | Awaiting additional input |
| `COMPLETED` | Successfully finished (terminal) |
| `FAILED` | Error occurred (terminal) |
| `CANCELLED` | User cancelled (terminal) |

**Task Creation:**
```json
{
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
}
```

See [A2A Guide](protocols/a2a-guide.md) for detailed documentation.

---

## 6. Protocol Fundamentals

### 6.1 Transport

| Transport | Requirement |
|-----------|-------------|
| HTTPS | REQUIRED |
| WebSocket | OPTIONAL |

All implementations MUST support HTTPS with TLS 1.2 or higher.

### 6.2 Message Format

Agentic Mobile uses JSON-RPC 2.0.

**Request:**
```json
{
  "jsonrpc": "2.0",
  "id": "req-123",
  "method": "inventory/list_apps",
  "params": {
    "platform": "IOS",
    "status": "ACTIVE"
  }
}
```

**Success Response:**
```json
{
  "jsonrpc": "2.0",
  "id": "req-123",
  "result": {
    "apps": [...]
  }
}
```

**Error Response:**
```json
{
  "jsonrpc": "2.0",
  "id": "req-123",
  "error": {
    "code": 2001,
    "message": "Entity not found"
  }
}
```

### 6.3 Error Codes

| Code | Message | Description |
|------|---------|-------------|
| -32700 | Parse error | Invalid JSON |
| -32600 | Invalid request | Invalid request object |
| -32601 | Method not found | Method does not exist |
| -32602 | Invalid params | Invalid parameters |
| 1001 | Authentication failed | Invalid credentials |
| 1002 | Authorization failed | Insufficient permissions |
| 2001 | Entity not found | Resource does not exist |
| 2002 | Validation failed | Input validation failed |

### 6.4 Common Types

```typescript
type Platform = "IOS" | "ANDROID"

type PlacementType = "BANNER" | "INTERSTITIAL" | "REWARDED" | "NATIVE"

type Status = "ACTIVE" | "INACTIVE" | "PAUSED"

// All monetary values in USD
type Currency = number

// ISO 8601 format
type Timestamp = string
```

---

## 7. Supply Side Protocols

### 7.1 Inventory Protocol

Manages apps, placements, network configurations, and SDK settings.

#### Tasks

| Task | Description |
|------|-------------|
| `inventory/list_apps` | List apps with filtering |
| `inventory/get_app` | Get app details |
| `inventory/create_app` | Create app (supports RTB fields: storeurl, cat, publisher) |
| `inventory/update_app` | Update app configuration |
| `inventory/get_placement` | Get placement by ID including all RTB configuration |
| `inventory/list_placements` | List placements |
| `inventory/create_placement` | Create placement (supports RTB fields: rtb_config, banner_sizes, video_config) |
| `inventory/update_placement` | Update placement configuration |
| `inventory/get_sdk_config` | Get SDK initialization config |
| `inventory/update_banner_config` | Set OpenRTB 2.6 banner sizes/attributes for BANNER placements |
| `inventory/update_video_config` | Set OpenRTB 2.6 video attributes for INTERSTITIAL/REWARDED/APP_OPEN placements |
| `inventory/update_placement_rtb` | Set impression-level RTB fields (displaymanager, secure, bidfloorcur) |
| `inventory/update_app_rtb` | Set app-level RTB fields (storeurl, IAB categories, publisher) |

#### Schemas

**App**
```typescript
interface App {
  id: string
  app_key: string              // SDK initialization key
  bundle_id: string            // e.g., "com.example.app"
  platform: Platform
  name: string
  status: Status
  networks: NetworkConfig[]
  created_at: Timestamp
  updated_at: Timestamp
}
```

**Placement**
```typescript
interface Placement {
  id: string
  app_id: string
  name: string
  type: PlacementType
  timeout_ms: number           // 100-10000
  status: Status
  created_at: Timestamp
  updated_at: Timestamp
}
```

**NetworkConfig**
```typescript
interface NetworkConfig {
  adapter: string              // e.g., "meta", "vungle", "inmobi"
  enabled: boolean
  network_app_id?: string
  network_placement_id?: string
}
```

**SDKConfig**
```typescript
interface SDKConfig {
  app_key: string
  placements: PlacementConfig[]
  networks: NetworkInitConfig[]
  auction_endpoint: string
}
```

---

### 7.2 Pricing Protocol

Configures pricing rules, deals, block lists, and experiments.

#### Tasks

| Task | Description |
|------|-------------|
| `pricing/list_rules` | List pricing rules |
| `pricing/create_rule` | Create rule (supports private_auction, extended geo targeting) |
| `pricing/update_rule` | Update rule |
| `pricing/delete_rule` | Delete rule |
| `pricing/list_deals` | List PMP deals |
| `pricing/create_deal` | Create deal (supports rtb_config: auction type, wadomain, guaranteed) |
| `pricing/update_deal` | Update deal |
| `pricing/delete_deal` | Delete deal |
| `pricing/update_deal_rtb` | Set OpenRTB 2.6 deal auction semantics (auction type, wadomain, guaranteed flag) |
| `pricing/list_blocklists` | List block lists |
| `pricing/create_blocklist` | Create block list |
| `pricing/update_blocklist` | Update block list |
| `pricing/list_experiments` | List experiments |
| `pricing/create_experiment` | Create experiment |
| `pricing/update_experiment` | Update experiment |

#### Schemas

**Rule**
```typescript
interface Rule {
  id: string
  name: string
  priority: number             // 1-10, higher = first

  // Scope
  placement_ids: string[]

  // Networks to call
  networks: string[]

  // Price floor (USD CPM)
  floor: Currency

  // Targeting
  targeting?: {
    countries?: string[]       // ISO 3166-1 alpha-3
    os?: Platform[]
    os_version_min?: string
  }

  // Restrictions
  blocklist_id?: string
  deal_id?: string

  status: Status
  created_at: Timestamp
  updated_at: Timestamp
}
```

**Deal**
```typescript
interface Deal {
  id: string
  name: string
  floor: Currency              // USD CPM
  buyers: string[]             // Allowed seat IDs
  start_date?: Timestamp
  end_date?: Timestamp
  status: Status
  created_at: Timestamp
  updated_at: Timestamp
}
```

**Blocklist**
```typescript
interface Blocklist {
  id: string
  name: string
  type: "CATEGORY" | "DOMAIN" | "APP"
  entries: string[]
  created_at: Timestamp
  updated_at: Timestamp
}
```

**Experiment**
```typescript
interface Experiment {
  id: string
  name: string
  placement_ids: string[]

  variants: ExperimentVariant[]

  traffic_percent: number      // 0-100
  start_date: Timestamp
  end_date?: Timestamp
  status: "DRAFT" | "RUNNING" | "COMPLETED"

  created_at: Timestamp
  updated_at: Timestamp
}

interface ExperimentVariant {
  name: string                 // "control", "variant_a"
  allocation: number           // 0-1
  floor?: Currency             // Override floor
  networks?: string[]          // Override networks
}
```

**ExperimentResults**
```typescript
interface ExperimentResults {
  experiment_id: string
  period: {
    start: Timestamp
    end: Timestamp
  }
  variants: {
    name: string
    impressions: number
    revenue: Currency
    ecpm: Currency
    lift_vs_control?: number   // Percentage
    confidence?: number        // 0-1
  }[]
  winner?: string
}
```

---

### 7.3 Reporting Protocol

Provides performance metrics and analytics.

#### Tasks

| Task | Description |
|------|-------------|
| `reporting/summary` | Aggregate metrics |
| `reporting/breakdown` | Metrics by dimension |

#### Schemas

**ReportRequest**
```typescript
interface ReportRequest {
  period: {
    start: Timestamp
    end: Timestamp
  }
  app_ids?: string[]
  placement_ids?: string[]
}
```

**Summary**
```typescript
interface Summary {
  period: {
    start: Timestamp
    end: Timestamp
  }
  requests: number
  impressions: number
  revenue: Currency            // USD
  fill_rate: number            // 0-1
  ecpm: Currency               // USD
}
```

**BreakdownRequest**
```typescript
interface BreakdownRequest extends ReportRequest {
  dimension: "app" | "placement" | "network" | "country" | "day"
}
```

**Breakdown**
```typescript
interface Breakdown {
  dimension: string
  period: {
    start: Timestamp
    end: Timestamp
  }
  rows: {
    key: string                // ID or code
    label?: string             // Human readable
    requests: number
    impressions: number
    revenue: Currency
    fill_rate: number
    ecpm: Currency
  }[]
}
```

---

### 7.4 OpenRTB 2.6 Schema Objects

Agentic Mobile provides OpenRTB 2.6 compatible schemas in `schemas/v1/rtb/` for interoperability with the RTB ecosystem.

#### Schema Categories

| Category | Schemas | Purpose |
|----------|---------|---------|
| **Configurable** | banner, video, native | Agents configure these via dedicated MCP tools |
| **Reference** | device, geo, regs, pmp | Document bid-request structure; not directly stored |

#### Enum Boundary

Agentic Mobile domain fields use string enums and booleans (e.g., `status: "ACTIVE"`, `private_auction: true`). OpenRTB fields within `rtb_config` and `schemas/v1/rtb/` use OpenRTB integer conventions (`secure: 1`, `skip: 0`).

#### Format-Specific Tools

- **BANNER placements**: Use `inventory/update_banner_config` to set banner sizes and creative attributes
- **INTERSTITIAL/REWARDED/APP_OPEN placements**: Use `inventory/update_video_config` to set video duration, protocols, skip behavior
- **All placements**: Use `inventory/update_placement_rtb` for impression-level fields (displaymanager, secure, bidfloorcur)

Format validation is enforced at the handler level — attempting to set banner config on a REWARDED placement returns an actionable error suggesting the correct tool.

---

## 8. Demand Side Protocols (v2)

> **Status:** Planned for version 2.0

### 8.1 Campaigns Protocol

Manages advertising campaigns, budgets, and targeting.

#### Tasks (Planned)

| Task | Description |
|------|-------------|
| `campaigns/list` | List campaigns |
| `campaigns/create` | Create campaign |
| `campaigns/update` | Update campaign |
| `campaigns/get_delivery` | Get delivery metrics |

#### Schema (Draft)

```typescript
interface Campaign {
  id: string
  name: string
  advertiser_id: string

  budget: {
    total: Currency
    daily?: Currency
    currency: string           // ISO 4217
  }

  schedule: {
    start: Timestamp
    end: Timestamp
  }

  targeting: {
    apps?: string[]
    placements?: string[]
    geos?: string[]
    os?: Platform[]
  }

  bid_strategy: "CPM" | "CPA" | "CPI"
  bid_amount: Currency

  status: "DRAFT" | "ACTIVE" | "PAUSED" | "COMPLETED"
}
```

---

### 8.2 Creative Protocol

Manages creative assets and formats.

#### Tasks (Planned)

| Task | Description |
|------|-------------|
| `creative/list` | List creatives |
| `creative/upload` | Upload asset |
| `creative/preview` | Generate preview |
| `creative/list_formats` | List formats |

#### Schema (Draft)

```typescript
interface Creative {
  id: string
  campaign_id: string
  name: string
  type: "IMAGE" | "VIDEO" | "HTML" | "NATIVE"
  format: string               // "320x50", "300x250"
  asset_url: string
  status: "PENDING" | "APPROVED" | "REJECTED"
}

interface CreativeFormat {
  id: string
  name: string
  width: number
  height: number
  types: string[]              // Supported asset types
  placement_types: PlacementType[]
}
```

---

## 9. Security & Privacy

### 9.1 Authentication

All requests MUST be authenticated using one of:

- **API Key**: `Authorization: Bearer <api_key>`
- **OAuth 2.0**: `Authorization: Bearer <access_token>`

### 9.2 Authorization

Implementations MUST enforce:

- Account-level isolation
- Role-based access control
- Resource-level permissions

### 9.3 Privacy

Implementations MUST support:

```typescript
interface PrivacySignals {
  tcf_string?: string          // IAB TCF 2.0
  us_privacy?: string          // IAB US Privacy
  gpp_string?: string          // IAB GPP
  coppa?: boolean
}
```

Platform-specific:

```typescript
interface IOSPrivacy {
  att_status: "NOT_DETERMINED" | "RESTRICTED" | "DENIED" | "AUTHORIZED"
  skadn_enabled: boolean
}

interface AndroidPrivacy {
  gaid_enabled: boolean
  privacy_sandbox_enabled: boolean
}
```

---

## 10. References

### Normative

- [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119) - Key words
- [JSON-RPC 2.0](https://www.jsonrpc.org/specification)
- [ISO 8601](https://www.iso.org/iso-8601-date-and-time-format.html) - Timestamps
- [ISO 3166-1](https://www.iso.org/iso-3166-country-codes.html) - Country codes

### Informative

- [Model Context Protocol](https://modelcontextprotocol.io)
- [Agent2Agent Protocol](https://a2a-protocol.org)
- [OpenRTB 2.6](https://iabtechlab.com/standards/openrtb/)
- [IAB Content Taxonomy](https://iabtechlab.com/standards/content-taxonomy/)
- [SKAdNetwork](https://developer.apple.com/documentation/storekit/skadnetwork)
- [Privacy Sandbox](https://developer.android.com/design-for-safety/privacy-sandbox)

---

## Appendix A: Task Summary

| Protocol | Task | v1 | v2 |
|----------|------|----|----|
| Inventory | `list_apps` | ✓ | |
| Inventory | `get_app` | ✓ | |
| Inventory | `update_app` | ✓ | |
| Inventory | `list_placements` | ✓ | |
| Inventory | `update_placement` | ✓ | |
| Inventory | `get_sdk_config` | ✓ | |
| Pricing | `list_rules` | ✓ | |
| Pricing | `create_rule` | ✓ | |
| Pricing | `update_rule` | ✓ | |
| Pricing | `delete_rule` | ✓ | |
| Pricing | `list_deals` | ✓ | |
| Pricing | `create_deal` | ✓ | |
| Pricing | `update_deal` | ✓ | |
| Pricing | `list_blocklists` | ✓ | |
| Pricing | `update_blocklist` | ✓ | |
| Pricing | `list_experiments` | ✓ | |
| Pricing | `create_experiment` | ✓ | |
| Pricing | `get_experiment_results` | ✓ | |
| Pricing | `stop_experiment` | ✓ | |
| Reporting | `summary` | ✓ | |
| Reporting | `breakdown` | ✓ | |
| Campaigns | `list` | | ✓ |
| Campaigns | `create` | | ✓ |
| Campaigns | `update` | | ✓ |
| Campaigns | `get_delivery` | | ✓ |
| Creative | `list` | | ✓ |
| Creative | `upload` | | ✓ |
| Creative | `preview` | | ✓ |
| Creative | `list_formats` | | ✓ |

---

## Copyright

Copyright 2025 IAB Technology Laboratory, Inc.

Licensed under the Apache License, Version 2.0.
