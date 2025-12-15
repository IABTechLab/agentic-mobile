# Campaigns Protocol

> **Status:** Planned for v2.0

Manages advertising campaigns, budgets, and targeting.

## Tasks

| Task | Description | Status |
|------|-------------|--------|
| `campaigns/list` | List campaigns | Planned |
| `campaigns/create` | Create campaign | Planned |
| `campaigns/update` | Update campaign | Planned |
| `campaigns/get_delivery` | Get delivery metrics | Planned |

---

## campaigns/list

List campaigns with optional filtering.

### Request (Draft)

```typescript
interface ListCampaignsRequest {
  advertiser_id?: string
  status?: "DRAFT" | "ACTIVE" | "PAUSED" | "COMPLETED"
  limit?: number
  offset?: number
}
```

### Response (Draft)

```typescript
interface ListCampaignsResponse {
  campaigns: Campaign[]
  total: number
}
```

---

## campaigns/create

Create a new campaign.

### Request (Draft)

```typescript
interface CreateCampaignRequest {
  name: string
  advertiser_id: string

  budget: {
    total: number              // Total budget
    daily?: number             // Daily cap
    currency: string           // ISO 4217
  }

  schedule: {
    start: string              // ISO 8601
    end: string                // ISO 8601
  }

  targeting: {
    apps?: string[]            // Target app IDs
    placements?: string[]      // Target placement IDs
    geos?: string[]            // Country codes
    os?: ("IOS" | "ANDROID")[]
  }

  bid_strategy: "CPM" | "CPA" | "CPI"
  bid_amount: number           // Bid price
}
```

### Response (Draft)

```typescript
interface CreateCampaignResponse {
  campaign: Campaign
}
```

---

## campaigns/update

Update campaign configuration.

### Request (Draft)

```typescript
interface UpdateCampaignRequest {
  id: string
  name?: string
  budget?: {
    total?: number
    daily?: number
  }
  schedule?: {
    start?: string
    end?: string
  }
  targeting?: Targeting
  bid_strategy?: "CPM" | "CPA" | "CPI"
  bid_amount?: number
  status?: "ACTIVE" | "PAUSED"
}
```

### Response (Draft)

```typescript
interface UpdateCampaignResponse {
  campaign: Campaign
}
```

---

## campaigns/get_delivery

Get delivery metrics for a campaign.

### Request (Draft)

```typescript
interface GetDeliveryRequest {
  campaign_id: string
  period?: {
    start: string
    end: string
  }
}
```

### Response (Draft)

```typescript
interface GetDeliveryResponse {
  campaign_id: string
  period: {
    start: string
    end: string
  }
  metrics: {
    impressions: number
    clicks: number
    conversions: number
    spend: number
    ctr: number                // Click-through rate
    cpm: number                // Cost per mille
    cpa?: number               // Cost per action
  }
  budget: {
    total: number
    spent: number
    remaining: number
  }
  pacing: {
    target_daily: number
    actual_daily: number
    status: "ON_TRACK" | "UNDER_PACING" | "OVER_PACING"
  }
}
```

---

## Schemas (Draft)

### Campaign

```typescript
interface Campaign {
  id: string
  name: string
  advertiser_id: string

  budget: {
    total: number
    daily?: number
    currency: string           // ISO 4217
    spent: number
    remaining: number
  }

  schedule: {
    start: string              // ISO 8601
    end: string
  }

  targeting: {
    apps?: string[]
    placements?: string[]
    geos?: string[]
    os?: ("IOS" | "ANDROID")[]
  }

  bid_strategy: "CPM" | "CPA" | "CPI"
  bid_amount: number

  status: "DRAFT" | "ACTIVE" | "PAUSED" | "COMPLETED"

  created_at: string
  updated_at: string
}
```

---

## Example Workflow (Draft)

```typescript
// 1. Create campaign
const campaign = await client.campaigns.create({
  name: "Holiday Promo 2025",
  advertiser_id: "adv_123",
  budget: {
    total: 50000,
    daily: 2000,
    currency: "USD"
  },
  schedule: {
    start: "2025-12-15T00:00:00Z",
    end: "2025-12-31T23:59:59Z"
  },
  targeting: {
    geos: ["USA", "CAN", "GBR"],
    os: ["IOS", "ANDROID"]
  },
  bid_strategy: "CPM",
  bid_amount: 8.0
});

// 2. Monitor delivery
const delivery = await client.campaigns.getDelivery({
  campaign_id: campaign.id
});

console.log(`Spent: $${delivery.budget.spent} of $${delivery.budget.total}`);
console.log(`Pacing: ${delivery.pacing.status}`);

// 3. Adjust if needed
if (delivery.pacing.status === "UNDER_PACING") {
  await client.campaigns.update({
    id: campaign.id,
    bid_amount: 10.0  // Increase bid
  });
}
```

---

## Notes

- This protocol is planned for v2.0
- Schemas are draft and subject to change
- Feedback welcome via GitHub issues
