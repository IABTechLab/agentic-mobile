# Repository Guidelines

Concise contributor guide for the Agentic Mobile reference implementation.

## Project Structure
- `server/`: TypeScript server (`src/index.ts` MCP stdio, `src/http-server.ts` HTTP). Protocol handlers in `src/protocols/`, A2A in `src/a2a/`, store selector in `src/store/`, types in `src/types/`.
- `docs/`: Specs/notes plus `schema-versioning.md` and error patterns.
- `schemas/v1/`: Inventory, pricing, reporting, A2A, creative, targeting, measurement, and `common/enums.json`; registry in `schemas/index.json`.
- `examples/`: Payload fixtures validated in CI.
- `registry/`: Agent registry payload served at `/registry`.

## Build, Test, and Dev Commands (run from `server/`, Node 18+)
```bash
npm install              # deps
npm run dev              # watch, MCP stdio
npm run dev:http         # watch, HTTP on :3000
npm run build            # type-check + emit to dist/
npm start                # run built stdio server
npm run start:http       # run built HTTP server
npm run lint             # Biome checks
npm test                 # Vitest
npm run validate:schemas # AJV against schema index + mapped examples
npm run db:migrate       # apply Postgres migrations
npm run db:seed          # seed demo data into Postgres
```

## Coding Style & Naming
- TypeScript ES modules; prefer `async/await` and early returns; 2-space indent; imports sorted by path; favor named exports.
- Naming: `camelCase` variables/functions, `PascalCase` types, `SCREAMING_SNAKE_CASE` env constants.
- Tool names follow `area/action_entity`; JSON keys stay snake_case per schemas.
- Run `npm run lint` before pushing.

## Testing Guidelines
- Vitest for unit/integration; place `*.test.ts` alongside code or in `__tests__/`.
- Keep fixtures deterministic and schema-aligned; add new payloads under `examples/`.
- Before PRs: `npm test`, `npm run lint`, and `npm run validate:schemas`.

## Commit & PR Guidelines
- Commits are concise and imperative (e.g., `Add pricing experiment handler`).
- PRs include change summary, affected protocols/endpoints, test results, and sample payloads when behavior changes.
- Link issues and call out schema/contract updates so docs/examples stay synchronized.

## Schema & Deployment Notes
- Update `docs/`, `schemas/`, and `examples/` together; use `schemas/index.json` and `schema-versioning.md` for version notes.
- Postgres: set `AGENTIC_MOBILE_STORE=postgres` and `DATABASE_URL=postgresql://user:pass@host:5432/db`; `docker-compose.yml` bootstraps Postgres + server. `Dockerfile` builds production HTTP server.
- Agent discovery: `/.well-known/agent.json`; registry served at `/registry`. OpenAPI surface lives in `server/openapi.yaml`.
- Never commit secrets; keep env config out of git.
