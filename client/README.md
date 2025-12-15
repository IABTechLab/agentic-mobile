# @mobilecp/client (preview)

Lightweight client for MobileCP HTTP/MCP endpoints.

> **Note:** This package is not yet published to npm. Install from source for now.

## Install

```bash
# From the repository root
cd client && npm install && npm run build

# Optional: link for use in other local projects
npm link
```

## Usage

```typescript
// If using npm link
import { MobileCPClient } from "@mobilecp/client";
// Or use relative import to dist/index.js

const client = new MobileCPClient({ baseUrl: "http://localhost:3000" });

const tools = await client.listTools();
const result = await client.callTool({
  name: "inventory/list_apps",
  arguments: { platform: "IOS" },
});
```
