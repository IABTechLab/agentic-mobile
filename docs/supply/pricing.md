# Pricing Protocol

Configures pricing rules, private marketplace deals, block lists, and A/B experiments.

## Tasks

| Task | Description |
|------|-------------|
| `pricing/list_rules` | List pricing rules |
| `pricing/get_rule` | Get rule details |
| `pricing/create_rule` | Create rule |
| `pricing/update_rule` | Update rule |
| `pricing/delete_rule` | Delete rule |
| `pricing/list_deals` | List PMP deals |
| `pricing/create_deal` | Create deal |
| `pricing/update_deal` | Update deal |
| `pricing/list_blocklists` | List block lists |
| `pricing/update_blocklist` | Create/update block list |
| `pricing/list_experiments` | List experiments |
| `pricing/create_experiment` | Create experiment |
| `pricing/get_experiment_results` | Get results |
| `pricing/stop_experiment` | Stop experiment |

---

## Rules

### pricing/list_rules

List pricing rules with optional filtering.

#### Request

```typescript
interface ListRulesRequest {
  placement_id?: string
  status?: "ACTIVE" | "PAUSED"
}
```

#### Response

```typescript
interface ListRulesResponse {
  rules: Rule[]
}
```

---

### pricing/create_rule

Create a new pricing rule.

#### Request

```typescript
interface CreateRuleRequest {
  name: string
  priority: number             // 1-10, higher = first
  placement_ids: string[]
  networks: string[]           // Adapters to call
  floor: number                // USD CPM
  targeting?: {
    countries?: string[]       // ISO 3166-1 alpha-3
    os?: ("IOS" | "ANDROID")[]
    os_version_min?: string
  }
  blocklist_id?: string
  deal_id?: string
}
```

#### Response

```typescript
interface CreateRuleResponse {
  rule: Rule
}
```

#### Example

```json
// Request
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "pricing/create_rule",
  "params": {
    "name": "US iOS Premium",
    "priority": 8,
    "placement_ids": ["plc_123", "plc_456"],
    "networks": ["meta", "vungle", "inmobi"],
    "floor": 5.0,
    "targeting": {
      "countries": ["USA"],
      "os": ["IOS"]
    }
  }
}

// Response
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "rule": {
      "id": "rule_abc123",
      "name": "US iOS Premium",
      "priority": 8,
      "placement_ids": ["plc_123", "plc_456"],
      "networks": ["meta", "vungle", "inmobi"],
      "floor": 5.0,
      "targeting": {
        "countries": ["USA"],
        "os": ["IOS"]
      },
      "status": "ACTIVE",
      "created_at": "2025-12-01T10:00:00Z",
      "updated_at": "2025-12-01T10:00:00Z"
    }
  }
}
```

---

### pricing/update_rule

Update an existing rule.

#### Request

```typescript
interface UpdateRuleRequest {
  id: string
  name?: string
  priority?: number
  placement_ids?: string[]
  networks?: string[]
  floor?: number
  targeting?: Targeting
  blocklist_id?: string | null
  deal_id?: string | null
  status?: "ACTIVE" | "PAUSED"
}
```

---

### pricing/delete_rule

Delete a rule.

#### Request

```typescript
interface DeleteRuleRequest {
  id: string
}
```

---

## Deals

### pricing/list_deals

List private marketplace deals.

#### Request

```typescript
interface ListDealsRequest {
  status?: "ACTIVE" | "PAUSED"
}
```

#### Response

```typescript
interface ListDealsResponse {
  deals: Deal[]
}
```

---

### pricing/create_deal

Create a PMP deal.

#### Request

```typescript
interface CreateDealRequest {
  name: string
  floor: number                // USD CPM
  buyers: string[]             // Allowed seat IDs
  start_date?: string          // ISO 8601
  end_date?: string            // ISO 8601
}
```

#### Response

```typescript
interface CreateDealResponse {
  deal: Deal
}
```

#### Example

```json
// Request
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "pricing/create_deal",
  "params": {
    "name": "Q1 Premium Package",
    "floor": 10.0,
    "buyers": ["seat_123", "seat_456"],
    "start_date": "2025-01-01T00:00:00Z",
    "end_date": "2025-03-31T23:59:59Z"
  }
}

// Response
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "deal": {
      "id": "deal_xyz789",
      "name": "Q1 Premium Package",
      "floor": 10.0,
      "buyers": ["seat_123", "seat_456"],
      "start_date": "2025-01-01T00:00:00Z",
      "end_date": "2025-03-31T23:59:59Z",
      "status": "ACTIVE",
      "created_at": "2025-12-01T10:00:00Z",
      "updated_at": "2025-12-01T10:00:00Z"
    }
  }
}
```

---

## Block Lists

### pricing/list_blocklists

List block lists.

#### Request

```typescript
interface ListBlocklistsRequest {
  type?: "CATEGORY" | "DOMAIN" | "APP"
}
```

#### Response

```typescript
interface ListBlocklistsResponse {
  blocklists: Blocklist[]
}
```

---

### pricing/update_blocklist

Create or update a block list.

#### Request

```typescript
interface UpdateBlocklistRequest {
  id?: string                  // Omit to create new
  name: string
  type: "CATEGORY" | "DOMAIN" | "APP"
  entries: string[]
}
```

#### Response

```typescript
interface UpdateBlocklistResponse {
  blocklist: Blocklist
}
```

#### Example

```json
// Request - Create new blocklist
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "pricing/update_blocklist",
  "params": {
    "name": "Gambling & Adult",
    "type": "CATEGORY",
    "entries": ["IAB25", "IAB25-1", "IAB25-2", "IAB25-3"]
  }
}

// Response
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "blocklist": {
      "id": "bl_abc123",
      "name": "Gambling & Adult",
      "type": "CATEGORY",
      "entries": ["IAB25", "IAB25-1", "IAB25-2", "IAB25-3"],
      "created_at": "2025-12-01T10:00:00Z",
      "updated_at": "2025-12-01T10:00:00Z"
    }
  }
}
```

---

## Experiments

### pricing/list_experiments

List A/B experiments.

#### Request

```typescript
interface ListExperimentsRequest {
  status?: "DRAFT" | "RUNNING" | "COMPLETED"
}
```

#### Response

```typescript
interface ListExperimentsResponse {
  experiments: Experiment[]
}
```

---

### pricing/create_experiment

Create a new experiment.

#### Request

```typescript
interface CreateExperimentRequest {
  name: string
  placement_ids: string[]
  variants: {
    name: string               // "control", "variant_a", etc.
    allocation: number         // 0-1, must sum to 1
    floor?: number             // Override floor
    networks?: string[]        // Override networks
  }[]
  traffic_percent: number      // 0-100
  start_date: string           // ISO 8601
  end_date?: string            // ISO 8601
}
```

#### Response

```typescript
interface CreateExperimentResponse {
  experiment: Experiment
}
```

#### Example

```json
// Request
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "pricing/create_experiment",
  "params": {
    "name": "Floor Price Test",
    "placement_ids": ["plc_123"],
    "variants": [
      {"name": "control", "allocation": 0.5},
      {"name": "high_floor", "allocation": 0.5, "floor": 8.0}
    ],
    "traffic_percent": 20,
    "start_date": "2025-12-01T00:00:00Z"
  }
}

// Response
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "experiment": {
      "id": "exp_abc123",
      "name": "Floor Price Test",
      "placement_ids": ["plc_123"],
      "variants": [
        {"name": "control", "allocation": 0.5},
        {"name": "high_floor", "allocation": 0.5, "floor": 8.0}
      ],
      "traffic_percent": 20,
      "start_date": "2025-12-01T00:00:00Z",
      "status": "RUNNING",
      "created_at": "2025-12-01T10:00:00Z",
      "updated_at": "2025-12-01T10:00:00Z"
    }
  }
}
```

---

### pricing/get_experiment_results

Get experiment results with statistical analysis.

#### Request

```typescript
interface GetExperimentResultsRequest {
  experiment_id: string
}
```

#### Response

```typescript
interface GetExperimentResultsResponse {
  results: ExperimentResults
}
```

#### Example

```json
// Request
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "pricing/get_experiment_results",
  "params": {
    "experiment_id": "exp_abc123"
  }
}

// Response
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "results": {
      "experiment_id": "exp_abc123",
      "period": {
        "start": "2025-12-01T00:00:00Z",
        "end": "2025-12-07T23:59:59Z"
      },
      "variants": [
        {
          "name": "control",
          "impressions": 45000,
          "revenue": 315.0,
          "ecpm": 7.0
        },
        {
          "name": "high_floor",
          "impressions": 38000,
          "revenue": 342.0,
          "ecpm": 9.0,
          "lift_vs_control": 8.6,
          "confidence": 0.94
        }
      ],
      "winner": "high_floor"
    }
  }
}
```

---

### pricing/stop_experiment

Stop a running experiment.

#### Request

```typescript
interface StopExperimentRequest {
  experiment_id: string
}
```

#### Response

```typescript
interface StopExperimentResponse {
  experiment: Experiment
}
```

---

## Schemas

### Rule

```typescript
interface Rule {
  id: string
  name: string
  priority: number             // 1-10
  placement_ids: string[]
  networks: string[]
  floor: number                // USD CPM
  targeting?: {
    countries?: string[]
    os?: ("IOS" | "ANDROID")[]
    os_version_min?: string
  }
  blocklist_id?: string
  deal_id?: string
  status: "ACTIVE" | "PAUSED"
  created_at: string
  updated_at: string
}
```

### Deal

```typescript
interface Deal {
  id: string
  name: string
  floor: number                // USD CPM
  buyers: string[]
  start_date?: string
  end_date?: string
  status: "ACTIVE" | "PAUSED"
  created_at: string
  updated_at: string
}
```

### Blocklist

```typescript
interface Blocklist {
  id: string
  name: string
  type: "CATEGORY" | "DOMAIN" | "APP"
  entries: string[]
  created_at: string
  updated_at: string
}
```

### Experiment

```typescript
interface Experiment {
  id: string
  name: string
  placement_ids: string[]
  variants: {
    name: string
    allocation: number
    floor?: number
    networks?: string[]
  }[]
  traffic_percent: number
  start_date: string
  end_date?: string
  status: "DRAFT" | "RUNNING" | "COMPLETED"
  created_at: string
  updated_at: string
}
```

### ExperimentResults

```typescript
interface ExperimentResults {
  experiment_id: string
  period: {
    start: string
    end: string
  }
  variants: {
    name: string
    impressions: number
    revenue: number
    ecpm: number
    lift_vs_control?: number   // Percentage
    confidence?: number        // 0-1
  }[]
  winner?: string
}
```
