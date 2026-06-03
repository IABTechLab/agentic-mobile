# Agentic Mobile Implementation Checklist

Ordered backlog grouped by topic, blending ADCP parity items with Agentic Mobile-specific differentiators.

## Schemas (do first)
- [ ] Add schema versioning notes and compat table per release.
- [ ] Create `schemas/index.json` registry referencing all protocol versions.
- [ ] Introduce enum schemas for status values and ad formats.
- [ ] Add creative-asset, targeting, and measurement schemas with fixtures/examples.
- [ ] Include privacy fields for mobile (ATT status, Privacy Sandbox, SKAdNetwork conversion values).
- [ ] Wire automated schema/example validation in CI (fails on drift).

## Infrastructure
- [ ] Add Postgres-backed storage option with migration + seed scripts.
- [ ] Provide Dockerfile and docker-compose for local Postgres + server.
- [ ] Publish an npm client SDK (`@agentic-mobile/client`) with versioning strategy.
- [ ] Add OpenAPI spec for HTTP endpoints and align method names with MCP tools.
- [ ] Stand up an agent registry (discovery endpoints + storage).
- [ ] Set up CI publish pipeline for the SDK (lint/test/build before publish).

## Developer Experience
- [ ] Ship schema validation utilities (CLI/script) for contributors.
- [ ] Document discriminated-union error patterns for tool responses.
- [ ] Make docs testable against schemas (examples validated in CI).
- [ ] Document lint/test presets (Vitest/Biome) and expected workflows.
- [ ] Tie sample payloads in docs/examples to the automated tests to prevent drift.

## Mobile Differentiators (highlight and wire into above)
- [ ] Model SDK lifecycle: initialization configs, mediation waterfall, network adapters.
- [ ] Capture mobile metrics: ARPDAU, retention cohorts, LTV by install source.
- [ ] Keep A2A protocol ahead: task-based agent workflows and discovery UX.
- [ ] Validate privacy compliance fields end-to-end (schemas → handlers → docs).
