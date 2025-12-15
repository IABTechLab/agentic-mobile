# Inventory Protocol

Manages mobile apps, ad placements, network configurations, and SDK settings.

## Tasks

| Task | Description |
|------|-------------|
| `inventory/list_apps` | List apps with filtering |
| `inventory/get_app` | Get app details |
| `inventory/update_app` | Update app configuration |
| `inventory/list_placements` | List placements |
| `inventory/update_placement` | Update placement |
| `inventory/get_sdk_config` | Get SDK initialization config |

---

## inventory/list_apps

List apps with optional filtering.

### Request

```typescript
interface ListAppsRequest {
  platform?: "IOS" | "ANDROID"
  status?: "ACTIVE" | "INACTIVE"
  limit?: number               // Default: 50, max: 100
  offset?: number              // Default: 0
}
```

### Response

```typescript
interface ListAppsResponse {
  apps: App[]
  total: number
  limit: number
  offset: number
}
```

### Example

```json
// Request
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "inventory/list_apps",
  "params": {
    "platform": "IOS",
    "status": "ACTIVE"
  }
}

// Response
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "apps": [
      {
        "id": "app_abc123",
        "app_key": "mcp_live_xyz789",
        "bundle_id": "com.example.game",
        "platform": "IOS",
        "name": "Example Game",
        "status": "ACTIVE",
        "networks": [
          {"adapter": "meta", "enabled": true},
          {"adapter": "vungle", "enabled": true},
          {"adapter": "inmobi", "enabled": true}
        ],
        "created_at": "2025-01-15T10:00:00Z",
        "updated_at": "2025-11-20T14:30:00Z"
      }
    ],
    "total": 1,
    "limit": 50,
    "offset": 0
  }
}
```

---

## inventory/get_app

Get details of a single app.

### Request

```typescript
interface GetAppRequest {
  id?: string                  // App ID
  app_key?: string             // Or SDK app key
}
```

### Response

```typescript
interface GetAppResponse {
  app: App
}
```

---

## inventory/update_app

Update app configuration.

### Request

```typescript
interface UpdateAppRequest {
  id: string
  name?: string
  status?: "ACTIVE" | "INACTIVE"
  networks?: NetworkConfig[]
}
```

### Response

```typescript
interface UpdateAppResponse {
  app: App
}
```

---

## inventory/list_placements

List placements for an app.

### Request

```typescript
interface ListPlacementsRequest {
  app_id: string
  type?: "BANNER" | "INTERSTITIAL" | "REWARDED" | "NATIVE"
  status?: "ACTIVE" | "INACTIVE"
}
```

### Response

```typescript
interface ListPlacementsResponse {
  placements: Placement[]
}
```

---

## inventory/update_placement

Update placement configuration.

### Request

```typescript
interface UpdatePlacementRequest {
  id: string
  name?: string
  timeout_ms?: number          // 100-10000
  status?: "ACTIVE" | "INACTIVE"
}
```

### Response

```typescript
interface UpdatePlacementResponse {
  placement: Placement
}
```

---

## inventory/get_sdk_config

Get SDK initialization configuration for an app.

### Request

```typescript
interface GetSDKConfigRequest {
  app_key: string
}
```

### Response

```typescript
interface GetSDKConfigResponse {
  config: SDKConfig
}
```

### Example

```json
// Request
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "inventory/get_sdk_config",
  "params": {
    "app_key": "mcp_live_xyz789"
  }
}

// Response
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "config": {
      "app_key": "mcp_live_xyz789",
      "auction_endpoint": "https://auction.example.com/v1",
      "placements": [
        {
          "id": "plc_123",
          "name": "rewarded_main",
          "type": "REWARDED",
          "timeout_ms": 5000
        }
      ],
      "networks": [
        {
          "adapter": "meta",
          "app_id": "123456789"
        },
        {
          "adapter": "vungle",
          "app_id": "vng_app_123"
        }
      ]
    }
  }
}
```

---

## Schemas

### App

```typescript
interface App {
  id: string
  app_key: string              // SDK initialization key
  bundle_id: string            // e.g., "com.example.app"
  platform: "IOS" | "ANDROID"
  name: string
  status: "ACTIVE" | "INACTIVE"
  networks: NetworkConfig[]
  created_at: string           // ISO 8601
  updated_at: string           // ISO 8601
}
```

### Placement

```typescript
interface Placement {
  id: string
  app_id: string
  name: string
  type: "BANNER" | "INTERSTITIAL" | "REWARDED" | "NATIVE"
  timeout_ms: number           // 100-10000
  status: "ACTIVE" | "INACTIVE"
  created_at: string
  updated_at: string
}
```

### NetworkConfig

```typescript
interface NetworkConfig {
  adapter: string              // e.g., "meta", "vungle", "inmobi"
  enabled: boolean
  network_app_id?: string      // External app ID
  network_placement_id?: string // External placement ID
}
```

### SDKConfig

```typescript
interface SDKConfig {
  app_key: string
  auction_endpoint: string
  placements: {
    id: string
    name: string
    type: string
    timeout_ms: number
  }[]
  networks: {
    adapter: string
    app_id: string
  }[]
}
```

---

## Supported Networks

| Adapter | Display Name |
|---------|--------------|
| `meta` | Meta Audience Network |
| `vungle` | Liftoff (Vungle) |
| `mintegral` | Mintegral |
| `pangle` | Pangle |
| `inmobi` | InMobi |
