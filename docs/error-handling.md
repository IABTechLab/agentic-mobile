# Error Handling Patterns

Agentic Mobile responses should prefer discriminated unions to make error parsing reliable for agents.

- **Success envelope**: `{ "ok": true, "data": { ... } }`
- **Error envelope**: `{ "ok": false, "error": { "code": "NOT_FOUND", "message": "Placement not found", "details": { ... } } }`
- **Validation errors**: include `field` paths in `details` to aid retries.
- **Transport errors**: MCP JSON-RPC errors still wrap the same `error` shape in the payload.

Guidelines:
- Use stable `code` strings; avoid free-form messages for branching.
- When rejecting discriminated unions, prefer `"type"` or `"kind"` keys with explicit values.
- Keep error payloads small; include only actionable context (IDs, allowed values).
