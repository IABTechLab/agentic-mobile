# Schema Versioning

Agentic Mobile schemas are versioned under `schemas/{version}` and indexed in `schemas/index.json`.

## Compatibility Table

| Release | Schema Version | Notes |
|---------|----------------|-------|
| v0.1.0  | v1             | Initial release: inventory, pricing, reporting, A2A |
| v0.1.1+ | v1             | Adds creative, targeting, measurement schemas and enum registry |

Guidelines:
- Backward-compatible changes (new optional fields, new enum values) keep the same schema version but update `$id` descriptions and changelog.
- Breaking changes (required fields, removed properties, renamed enums) require a new schema version folder and index entry.
- Always update `schemas/index.json` and add fixtures/examples when schemas change.
