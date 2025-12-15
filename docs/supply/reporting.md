# Reporting Protocol

Provides performance metrics and analytics.

## Tasks

| Task | Description |
|------|-------------|
| `reporting/summary` | Aggregate metrics for period |
| `reporting/breakdown` | Metrics by dimension |

---

## reporting/summary

Get aggregate metrics for a time period.

### Request

```typescript
interface SummaryRequest {
  period: {
    start: string              // ISO 8601 date
    end: string                // ISO 8601 date
  }
  app_ids?: string[]           // Filter by apps
  placement_ids?: string[]     // Filter by placements
}
```

### Response

```typescript
interface SummaryResponse {
  summary: Summary
}
```

### Example

```json
// Request
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "reporting/summary",
  "params": {
    "period": {
      "start": "2025-11-01",
      "end": "2025-11-30"
    }
  }
}

// Response
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "summary": {
      "period": {
        "start": "2025-11-01T00:00:00Z",
        "end": "2025-11-30T23:59:59Z"
      },
      "requests": 12500000,
      "impressions": 8750000,
      "revenue": 122500.0,
      "fill_rate": 0.70,
      "ecpm": 14.0
    }
  }
}
```

---

## reporting/breakdown

Get metrics broken down by a dimension.

### Request

```typescript
interface BreakdownRequest {
  period: {
    start: string
    end: string
  }
  dimension: "app" | "placement" | "network" | "country" | "day"
  app_ids?: string[]
  placement_ids?: string[]
  limit?: number               // Default: 50, max: 100
}
```

### Response

```typescript
interface BreakdownResponse {
  breakdown: Breakdown
}
```

### Example - By Network

```json
// Request
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "reporting/breakdown",
  "params": {
    "period": {
      "start": "2025-11-01",
      "end": "2025-11-30"
    },
    "dimension": "network"
  }
}

// Response
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "breakdown": {
      "dimension": "network",
      "period": {
        "start": "2025-11-01T00:00:00Z",
        "end": "2025-11-30T23:59:59Z"
      },
      "rows": [
        {
          "key": "meta",
          "label": "Meta Audience Network",
          "requests": 5000000,
          "impressions": 3800000,
          "revenue": 57000.0,
          "fill_rate": 0.76,
          "ecpm": 15.0
        },
        {
          "key": "vungle",
          "label": "Liftoff (Vungle)",
          "requests": 4500000,
          "impressions": 3150000,
          "revenue": 44100.0,
          "fill_rate": 0.70,
          "ecpm": 14.0
        },
        {
          "key": "inmobi",
          "label": "InMobi",
          "requests": 3000000,
          "impressions": 1800000,
          "revenue": 21400.0,
          "fill_rate": 0.60,
          "ecpm": 11.89
        }
      ]
    }
  }
}
```

### Example - By Country

```json
// Request
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "reporting/breakdown",
  "params": {
    "period": {
      "start": "2025-11-01",
      "end": "2025-11-30"
    },
    "dimension": "country",
    "limit": 5
  }
}

// Response
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "breakdown": {
      "dimension": "country",
      "period": {
        "start": "2025-11-01T00:00:00Z",
        "end": "2025-11-30T23:59:59Z"
      },
      "rows": [
        {
          "key": "USA",
          "label": "United States",
          "requests": 4200000,
          "impressions": 3360000,
          "revenue": 67200.0,
          "fill_rate": 0.80,
          "ecpm": 20.0
        },
        {
          "key": "GBR",
          "label": "United Kingdom",
          "requests": 1800000,
          "impressions": 1350000,
          "revenue": 20250.0,
          "fill_rate": 0.75,
          "ecpm": 15.0
        },
        {
          "key": "DEU",
          "label": "Germany",
          "requests": 1500000,
          "impressions": 1050000,
          "revenue": 13650.0,
          "fill_rate": 0.70,
          "ecpm": 13.0
        },
        {
          "key": "JPN",
          "label": "Japan",
          "requests": 1200000,
          "impressions": 840000,
          "revenue": 10920.0,
          "fill_rate": 0.70,
          "ecpm": 13.0
        },
        {
          "key": "CAN",
          "label": "Canada",
          "requests": 800000,
          "impressions": 560000,
          "revenue": 6720.0,
          "fill_rate": 0.70,
          "ecpm": 12.0
        }
      ]
    }
  }
}
```

### Example - By Day

```json
// Request
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "reporting/breakdown",
  "params": {
    "period": {
      "start": "2025-11-25",
      "end": "2025-11-30"
    },
    "dimension": "day"
  }
}

// Response
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "breakdown": {
      "dimension": "day",
      "period": {
        "start": "2025-11-25T00:00:00Z",
        "end": "2025-11-30T23:59:59Z"
      },
      "rows": [
        {
          "key": "2025-11-25",
          "requests": 420000,
          "impressions": 294000,
          "revenue": 4116.0,
          "fill_rate": 0.70,
          "ecpm": 14.0
        },
        {
          "key": "2025-11-26",
          "requests": 435000,
          "impressions": 308000,
          "revenue": 4312.0,
          "fill_rate": 0.71,
          "ecpm": 14.0
        },
        {
          "key": "2025-11-27",
          "requests": 450000,
          "impressions": 324000,
          "revenue": 4536.0,
          "fill_rate": 0.72,
          "ecpm": 14.0
        },
        {
          "key": "2025-11-28",
          "requests": 480000,
          "impressions": 360000,
          "revenue": 5400.0,
          "fill_rate": 0.75,
          "ecpm": 15.0
        },
        {
          "key": "2025-11-29",
          "requests": 510000,
          "impressions": 382500,
          "revenue": 5737.5,
          "fill_rate": 0.75,
          "ecpm": 15.0
        },
        {
          "key": "2025-11-30",
          "requests": 495000,
          "impressions": 366300,
          "revenue": 5494.5,
          "fill_rate": 0.74,
          "ecpm": 15.0
        }
      ]
    }
  }
}
```

---

## Schemas

### Summary

```typescript
interface Summary {
  period: {
    start: string              // ISO 8601
    end: string
  }
  requests: number
  impressions: number
  revenue: number              // USD
  fill_rate: number            // 0-1
  ecpm: number                 // USD
}
```

### Breakdown

```typescript
interface Breakdown {
  dimension: "app" | "placement" | "network" | "country" | "day"
  period: {
    start: string
    end: string
  }
  rows: {
    key: string                // ID, code, or date
    label?: string             // Human readable name
    requests: number
    impressions: number
    revenue: number            // USD
    fill_rate: number          // 0-1
    ecpm: number               // USD
  }[]
}
```

---

## Metrics Definitions

| Metric | Definition |
|--------|------------|
| `requests` | Total ad requests received |
| `impressions` | Ads successfully displayed |
| `revenue` | Total revenue in USD |
| `fill_rate` | `impressions / requests` |
| `ecpm` | `(revenue / impressions) * 1000` |

---

## Notes

- All timestamps are in UTC
- Revenue is in USD
- Country codes follow ISO 3166-1 alpha-3
- Results are sorted by revenue descending by default
