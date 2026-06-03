import { randomUUID } from "node:crypto";
import { Pool } from "pg";
import type { App, Blocklist, Deal, Experiment, Placement, Rule } from "../types/index.js";
import type { Store } from "./types.js";

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    "postgresql://agentic_mobile:agentic_mobile@localhost:5432/agentic_mobile",
});

function generateId(prefix: string): string {
  return `${prefix}_${randomUUID().replace(/-/g, "").slice(0, 12)}`;
}

// Column name allowlists to prevent SQL injection via dynamic column names
const ALLOWED_APP_COLUMNS = new Set([
  "name",
  "status",
  "networks",
  "privacy",
  "storeurl",
  "cat",
  "publisher",
]);

const ALLOWED_PLACEMENT_COLUMNS = new Set([
  "name",
  "format",
  "floor",
  "status",
  "networks",
  "refresh_interval",
  "privacy",
  "rtb_config",
  "banner_sizes",
  "video_config",
  "native_config",
]);

const ALLOWED_RULE_COLUMNS = new Set([
  "name",
  "priority",
  "placement_ids",
  "networks",
  "floor",
  "targeting",
  "blocklist_id",
  "deal_id",
  "status",
  "private_auction",
]);

const ALLOWED_DEAL_COLUMNS = new Set([
  "name",
  "floor",
  "buyers",
  "start_date",
  "end_date",
  "status",
  "rtb_config",
]);

const ALLOWED_BLOCKLIST_COLUMNS = new Set(["name", "type", "entries"]);

const ALLOWED_EXPERIMENT_COLUMNS = new Set([
  "name",
  "placement_ids",
  "variants",
  "traffic_percent",
  "start_date",
  "end_date",
  "status",
]);

// JSON-type columns that need JSON.stringify before passing to pg
const JSONB_COLUMNS = new Set([
  "networks",
  "privacy",
  "targeting",
  "variants",
  "rtb_config",
  "banner_sizes",
  "video_config",
  "native_config",
  "publisher",
  "cat",
]);

function buildUpdateFields(
  updates: Record<string, unknown>,
  allowedColumns: Set<string>
): { fields: string[]; values: unknown[] } {
  const fields: string[] = [];
  const values: unknown[] = [];
  let idx = 1;
  for (const [key, value] of Object.entries(updates)) {
    if (!allowedColumns.has(key)) continue;
    fields.push(`"${key}" = $${idx++}`);
    if (
      JSONB_COLUMNS.has(key) &&
      value !== null &&
      value !== undefined &&
      typeof value === "object"
    ) {
      values.push(JSON.stringify(value));
    } else {
      values.push(value);
    }
  }
  return { fields, values };
}

const mapApp = (row: Record<string, unknown>): App => ({
  id: row.id as string,
  app_key: row.app_key as string,
  bundle_id: row.bundle_id as string,
  platform: row.platform as App["platform"],
  name: row.name as string,
  status: row.status as App["status"],
  networks: (row.networks as App["networks"]) ?? [],
  privacy: (row.privacy as App["privacy"]) ?? undefined,
  storeurl: (row.storeurl as string) ?? undefined,
  cat: (row.cat as string[]) ?? undefined,
  publisher: (row.publisher as App["publisher"]) ?? undefined,
  created_at: (row.created_at as Date).toISOString(),
  updated_at: (row.updated_at as Date).toISOString(),
});

const mapPlacement = (row: Record<string, unknown>): Placement => ({
  id: row.id as string,
  app_id: row.app_id as string,
  name: row.name as string,
  format: row.format as Placement["format"],
  floor: Number(row.floor),
  status: row.status as Placement["status"],
  networks: (row.networks as Placement["networks"]) ?? [],
  refresh_interval: (row.refresh_interval as number) ?? undefined,
  privacy: (row.privacy as Placement["privacy"]) ?? undefined,
  rtb_config: (row.rtb_config as Placement["rtb_config"]) ?? undefined,
  banner_sizes: (row.banner_sizes as Placement["banner_sizes"]) ?? undefined,
  video_config: (row.video_config as Placement["video_config"]) ?? undefined,
  native_config: (row.native_config as Placement["native_config"]) ?? undefined,
  created_at: (row.created_at as Date).toISOString(),
  updated_at: (row.updated_at as Date).toISOString(),
});

const mapRule = (row: Record<string, unknown>): Rule => ({
  id: row.id as string,
  name: row.name as string,
  priority: row.priority as number,
  placement_ids: (row.placement_ids as string[]) ?? [],
  networks: (row.networks as string[]) ?? [],
  floor: Number(row.floor),
  targeting: (row.targeting as Rule["targeting"]) ?? undefined,
  blocklist_id: (row.blocklist_id as string) ?? undefined,
  deal_id: (row.deal_id as string) ?? undefined,
  status: row.status as Rule["status"],
  private_auction: (row.private_auction as boolean) ?? undefined,
  created_at: (row.created_at as Date).toISOString(),
  updated_at: (row.updated_at as Date).toISOString(),
});

const mapDeal = (row: Record<string, unknown>): Deal => ({
  id: row.id as string,
  name: row.name as string,
  floor: Number(row.floor),
  buyers: (row.buyers as string[]) ?? [],
  start_date: row.start_date ? (row.start_date as Date).toISOString() : undefined,
  end_date: row.end_date ? (row.end_date as Date).toISOString() : undefined,
  status: row.status as Deal["status"],
  rtb_config: (row.rtb_config as Deal["rtb_config"]) ?? undefined,
  created_at: (row.created_at as Date).toISOString(),
  updated_at: (row.updated_at as Date).toISOString(),
});

const mapBlocklist = (row: Record<string, unknown>): Blocklist => ({
  id: row.id as string,
  name: row.name as string,
  type: row.type as Blocklist["type"],
  entries: (row.entries as string[]) ?? [],
  created_at: (row.created_at as Date).toISOString(),
  updated_at: (row.updated_at as Date).toISOString(),
});

const mapExperiment = (row: Record<string, unknown>): Experiment => ({
  id: row.id as string,
  name: row.name as string,
  placement_ids: (row.placement_ids as string[]) ?? [],
  variants: (row.variants as Experiment["variants"]) ?? [],
  traffic_percent: row.traffic_percent as number,
  start_date: (row.start_date as Date).toISOString(),
  end_date: row.end_date ? (row.end_date as Date).toISOString() : undefined,
  status: row.status as Experiment["status"],
  created_at: (row.created_at as Date).toISOString(),
  updated_at: (row.updated_at as Date).toISOString(),
});

export const store: Store = {
  // Apps
  async listApps(filters: {
    platform?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }) {
    const limit = filters.limit ?? 50;
    const offset = filters.offset ?? 0;

    const where: string[] = [];
    const values: unknown[] = [];
    let idx = 1;

    if (filters.platform) {
      where.push(`platform = $${idx++}`);
      values.push(filters.platform);
    }
    if (filters.status) {
      where.push(`status = $${idx++}`);
      values.push(filters.status);
    }

    const whereClause = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const { rows } = await pool.query(
      `SELECT * FROM apps ${whereClause} ORDER BY created_at DESC LIMIT $${idx++} OFFSET $${idx}`,
      [...values, limit, offset]
    );
    const totalResult = await pool.query(
      `SELECT COUNT(*) as count FROM apps ${whereClause}`,
      values
    );
    return {
      apps: rows.map(mapApp),
      total: Number(totalResult.rows[0].count),
      limit,
      offset,
    };
  },

  async getApp(id: string) {
    const { rows } = await pool.query("SELECT * FROM apps WHERE id = $1", [id]);
    return rows[0] ? mapApp(rows[0]) : null;
  },

  async createApp(data: Omit<App, "id" | "created_at" | "updated_at">) {
    const id = generateId("app");
    const now = new Date();
    const { rows } = await pool.query(
      `INSERT INTO apps (id, app_key, bundle_id, platform, name, status, networks, privacy, storeurl, cat, publisher, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $12) RETURNING *`,
      [
        id,
        data.app_key,
        data.bundle_id,
        data.platform,
        data.name,
        data.status,
        JSON.stringify(data.networks),
        data.privacy ? JSON.stringify(data.privacy) : null,
        data.storeurl ?? null,
        data.cat ?? null,
        data.publisher ? JSON.stringify(data.publisher) : null,
        now,
      ]
    );
    return mapApp(rows[0]);
  },

  async updateApp(id: string, updates: Partial<App>) {
    const { fields, values } = buildUpdateFields(
      updates as Record<string, unknown>,
      ALLOWED_APP_COLUMNS
    );
    values.push(id);
    const idx = values.length;
    const setClause = fields.length
      ? `${fields.join(", ")}, updated_at = NOW()`
      : "updated_at = NOW()";
    const { rows } = await pool.query(
      `UPDATE apps SET ${setClause} WHERE id = $${idx} RETURNING *`,
      values
    );
    return rows[0] ? mapApp(rows[0]) : null;
  },

  // Placements
  async listPlacements(appId: string, filters: { format?: string; status?: string }) {
    const where = ["app_id = $1"];
    const values: unknown[] = [appId];
    let idx = 2;
    if (filters.format) {
      where.push(`format = $${idx++}`);
      values.push(filters.format);
    }
    if (filters.status) {
      where.push(`status = $${idx++}`);
      values.push(filters.status);
    }
    const whereClause = `WHERE ${where.join(" AND ")}`;
    const { rows } = await pool.query(
      `SELECT * FROM placements ${whereClause} ORDER BY created_at DESC`,
      values
    );
    return { placements: rows.map(mapPlacement), total: rows.length };
  },

  async getPlacement(id: string) {
    const { rows } = await pool.query("SELECT * FROM placements WHERE id = $1", [id]);
    return rows[0] ? mapPlacement(rows[0]) : null;
  },

  async createPlacement(data: Omit<Placement, "id" | "created_at" | "updated_at">) {
    const id = generateId("pl");
    const now = new Date();
    const { rows } = await pool.query(
      `INSERT INTO placements (id, app_id, name, format, floor, status, networks, refresh_interval, privacy, rtb_config, banner_sizes, video_config, native_config, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $14) RETURNING *`,
      [
        id,
        data.app_id,
        data.name,
        data.format,
        data.floor,
        data.status,
        JSON.stringify(data.networks),
        data.refresh_interval ?? null,
        data.privacy ? JSON.stringify(data.privacy) : null,
        data.rtb_config ? JSON.stringify(data.rtb_config) : null,
        data.banner_sizes ? JSON.stringify(data.banner_sizes) : null,
        data.video_config ? JSON.stringify(data.video_config) : null,
        data.native_config ? JSON.stringify(data.native_config) : null,
        now,
      ]
    );
    return mapPlacement(rows[0]);
  },

  async updatePlacement(id: string, updates: Partial<Placement>) {
    const { fields, values } = buildUpdateFields(
      updates as Record<string, unknown>,
      ALLOWED_PLACEMENT_COLUMNS
    );
    values.push(id);
    const idx = values.length;
    const setClause = fields.length
      ? `${fields.join(", ")}, updated_at = NOW()`
      : "updated_at = NOW()";
    const { rows } = await pool.query(
      `UPDATE placements SET ${setClause} WHERE id = $${idx} RETURNING *`,
      values
    );
    return rows[0] ? mapPlacement(rows[0]) : null;
  },

  async getSDKConfig(appKey: string) {
    const { rows } = await pool.query("SELECT * FROM apps WHERE app_key = $1", [appKey]);
    const app = rows[0];
    if (!app) return null;

    const placementsResult = await pool.query(
      "SELECT * FROM placements WHERE app_id = $1 AND status = 'ACTIVE'",
      [app.id]
    );

    return {
      app_key: appKey,
      placements: placementsResult.rows.map((p: Record<string, unknown>) => ({
        id: p.id as string,
        name: p.name as string,
        format: p.format as Placement["format"],
        networks: (p.networks as Placement["networks"]) ?? [],
        floor: Number(p.floor),
        refresh_interval: (p.refresh_interval as number) ?? undefined,
      })),
      global_settings: {
        test_mode: false,
        verbose_logging: false,
      },
      version: "1.0.0",
      generated_at: new Date().toISOString(),
    };
  },

  // Rules
  async listRules() {
    const { rows } = await pool.query("SELECT * FROM rules ORDER BY priority DESC");
    return rows.map(mapRule);
  },

  async createRule(data: Omit<Rule, "id" | "created_at" | "updated_at">) {
    const id = generateId("rule");
    const now = new Date();
    const { rows } = await pool.query(
      `INSERT INTO rules (id, name, priority, placement_ids, networks, floor, targeting, blocklist_id, deal_id, status, private_auction, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $12) RETURNING *`,
      [
        id,
        data.name,
        data.priority,
        data.placement_ids,
        data.networks,
        data.floor,
        data.targeting ? JSON.stringify(data.targeting) : null,
        data.blocklist_id ?? null,
        data.deal_id ?? null,
        data.status,
        data.private_auction ?? false,
        now,
      ]
    );
    return mapRule(rows[0]);
  },

  async updateRule(id: string, updates: Partial<Rule>) {
    const { fields, values } = buildUpdateFields(
      updates as Record<string, unknown>,
      ALLOWED_RULE_COLUMNS
    );
    values.push(id);
    const idx = values.length;
    const setClause = fields.length
      ? `${fields.join(", ")}, updated_at = NOW()`
      : "updated_at = NOW()";
    const { rows } = await pool.query(
      `UPDATE rules SET ${setClause} WHERE id = $${idx} RETURNING *`,
      values
    );
    return rows[0] ? mapRule(rows[0]) : null;
  },

  async deleteRule(id: string) {
    const { rowCount } = await pool.query("DELETE FROM rules WHERE id = $1", [id]);
    return (rowCount ?? 0) > 0;
  },

  // Deals
  async listDeals() {
    const { rows } = await pool.query("SELECT * FROM deals ORDER BY created_at DESC");
    return rows.map(mapDeal);
  },

  async createDeal(data: Omit<Deal, "id" | "created_at" | "updated_at">) {
    const id = generateId("deal");
    const now = new Date();
    const { rows } = await pool.query(
      `INSERT INTO deals (id, name, floor, buyers, start_date, end_date, status, rtb_config, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $9) RETURNING *`,
      [
        id,
        data.name,
        data.floor,
        data.buyers,
        data.start_date ?? null,
        data.end_date ?? null,
        data.status,
        data.rtb_config ? JSON.stringify(data.rtb_config) : null,
        now,
      ]
    );
    return mapDeal(rows[0]);
  },

  async updateDeal(id: string, updates: Partial<Deal>) {
    const { fields, values } = buildUpdateFields(
      updates as Record<string, unknown>,
      ALLOWED_DEAL_COLUMNS
    );
    values.push(id);
    const idx = values.length;
    const setClause = fields.length
      ? `${fields.join(", ")}, updated_at = NOW()`
      : "updated_at = NOW()";
    const { rows } = await pool.query(
      `UPDATE deals SET ${setClause} WHERE id = $${idx} RETURNING *`,
      values
    );
    return rows[0] ? mapDeal(rows[0]) : null;
  },

  async deleteDeal(id: string) {
    const { rowCount } = await pool.query("DELETE FROM deals WHERE id = $1", [id]);
    return (rowCount ?? 0) > 0;
  },

  // Blocklists
  async listBlocklists() {
    const { rows } = await pool.query("SELECT * FROM blocklists ORDER BY created_at DESC");
    return rows.map(mapBlocklist);
  },

  async createBlocklist(data: Omit<Blocklist, "id" | "created_at" | "updated_at">) {
    const id = generateId("bl");
    const now = new Date();
    const { rows } = await pool.query(
      `INSERT INTO blocklists (id, name, type, entries, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$5) RETURNING *`,
      [id, data.name, data.type, data.entries, now]
    );
    return mapBlocklist(rows[0]);
  },

  async updateBlocklist(id: string, updates: Partial<Blocklist>) {
    const { fields, values } = buildUpdateFields(
      updates as Record<string, unknown>,
      ALLOWED_BLOCKLIST_COLUMNS
    );
    values.push(id);
    const idx = values.length;
    const setClause = fields.length
      ? `${fields.join(", ")}, updated_at = NOW()`
      : "updated_at = NOW()";
    const { rows } = await pool.query(
      `UPDATE blocklists SET ${setClause} WHERE id = $${idx} RETURNING *`,
      values
    );
    return rows[0] ? mapBlocklist(rows[0]) : null;
  },

  // Experiments
  async listExperiments() {
    const { rows } = await pool.query("SELECT * FROM experiments ORDER BY created_at DESC");
    return rows.map(mapExperiment);
  },

  async createExperiment(data: Omit<Experiment, "id" | "created_at" | "updated_at">) {
    const id = generateId("exp");
    const now = new Date();
    const { rows } = await pool.query(
      `INSERT INTO experiments (id, name, placement_ids, variants, traffic_percent, start_date, end_date, status, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$9) RETURNING *`,
      [
        id,
        data.name,
        data.placement_ids,
        data.variants,
        data.traffic_percent,
        data.start_date,
        data.end_date ?? null,
        data.status,
        now,
      ]
    );
    return mapExperiment(rows[0]);
  },

  async updateExperiment(id: string, updates: Partial<Experiment>) {
    const { fields, values } = buildUpdateFields(
      updates as Record<string, unknown>,
      ALLOWED_EXPERIMENT_COLUMNS
    );
    values.push(id);
    const idx = values.length;
    const setClause = fields.length
      ? `${fields.join(", ")}, updated_at = NOW()`
      : "updated_at = NOW()";
    const { rows } = await pool.query(
      `UPDATE experiments SET ${setClause} WHERE id = $${idx} RETURNING *`,
      values
    );
    return rows[0] ? mapExperiment(rows[0]) : null;
  },
};
