#!/usr/bin/env tsx
/**
 * Seed Postgres with demo Agentic Mobile data.
 */
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || "postgresql://agentic_mobile:agentic_mobile@localhost:5432/agentic_mobile",
});

async function main() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    await client.query("DELETE FROM experiments");
    await client.query("DELETE FROM blocklists");
    await client.query("DELETE FROM deals");
    await client.query("DELETE FROM rules");
    await client.query("DELETE FROM placements");
    await client.query("DELETE FROM apps");

    await client.query(
      `INSERT INTO apps (id, app_key, bundle_id, platform, name, status, networks)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [
        "app_abc123",
        "mcp_live_xyz789",
        "com.example.game",
        "IOS",
        "Example Game",
        "ACTIVE",
        JSON.stringify([
          { adapter: "meta", enabled: true, network_app_id: "123456789" },
          { adapter: "vungle", enabled: true, network_app_id: "vng_app_123" },
          { adapter: "inmobi", enabled: true, network_app_id: "inm_123456" },
        ]),
      ]
    );

    await client.query(
      `INSERT INTO placements (id, app_id, name, format, floor, status, networks, refresh_interval)
       VALUES
       ($1,$2,$3,$4,$5,$6,$7,$8),
       ($9,$10,$11,$12,$13,$14,$15,$16)`,
      [
        "pl_abc123",
        "app_abc123",
        "Main Banner",
        "BANNER",
        2.5,
        "ACTIVE",
        JSON.stringify([
          { adapter: "meta", enabled: true, network_placement_id: "123456789_987654321" },
          { adapter: "vungle", enabled: true, network_placement_id: "vng_plc_123" },
        ]),
        30,
        "pl_def456",
        "app_abc123",
        "Rewarded Video",
        "REWARDED",
        8.0,
        "ACTIVE",
        JSON.stringify([
          { adapter: "meta", enabled: true, network_placement_id: "123456789_456789123" },
          { adapter: "inmobi", enabled: true, network_placement_id: "inm_plc_456" },
        ]),
        null,
      ]
    );

    await client.query("COMMIT");
    console.log("Seeded demo data into Postgres");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Seed failed", error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
