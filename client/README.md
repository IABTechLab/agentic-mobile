# @mobilecp/client (preview)

Lightweight client for MobileCP HTTP/MCP endpoints.

## Install

```bash
npm install @mobilecp/client
```

## Usage

```typescript
import { MobileCPClient } from "@mobilecp/client";

const client = new MobileCPClient({ baseUrl: "http://localhost:3000" });

const tools = await client.listTools();
const result = await client.callTool({
  name: "inventory/list_apps",
  arguments: { platform: "IOS" },
});
```
