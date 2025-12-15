import { randomUUID } from "node:crypto";
import { Pool } from "pg";
import type { App, Blocklist, Deal, Experiment, Placement, Rule } from "../types/index.js";
import type { Store } from "./types.js";

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL || "postgresql://mobilecp:mobilecp@localhost:5432/mobilecp",
});

function generateId(prefix: string): string {
  return `${prefix}_${randomUUID().replace(/-/g, "").slice(0, 12)}`;
}

const mapApp = (row: any): App => ({
  id: row.id,
  app_key: row.app_key,
  bundle_id: row.bundle_id,
  platform: row.platform,
  name: row.name,
  status: row.status,
  networks: row.networks ?? [],
  created_at: row.created_at.toISOString(),
  updated_at: row.updated_at.toISOString(),
});

const mapPlacement = (row: any): Placement => ({
  id: row.id,
  app_id: row.app_id,
  name: row.name,
  format: row.format,
  floor: Number(row.floor),
  status: row.status,
  networks: row.networks ?? [],
  refresh_interval: row.refresh_interval ?? undefined,
  created_at: row.created_at.toISOString(),
  updated_at: row.updated_at.toISOString(),
});

const mapRule = (row: any): Rule => ({
  id: row.id,
  name: row.name,
  priority: row.priority,
  placement_ids: row.placement_ids ?? [],
  networks: row.networks ?? [],
  floor: Number(row.floor),
  targeting: row.targeting ?? undefined,
  blocklist_id: row.blocklist_id ?? undefined,
  deal_id: row.deal_id ?? undefined,
  status: row.status,
  created_at: row.created_at.toISOString(),
  updated_at: row.updated_at.toISOString(),
});

const mapDeal = (row: any): Deal => ({
  id: row.id,
  name: row.name,
  floor: Number(row.floor),
  buyers: row.buyers ?? [],
  start_date: row.start_date ? row.start_date.toISOString() : undefined,
  end_date: row.end_date ? row.end_date.toISOString() : undefined,
  status: row.status,
  created_at: row.created_at.toISOString(),
  updated_at: row.updated_at.toISOString(),
});

const mapBlocklist = (row: any): Blocklist => ({
  id: row.id,
  name: row.name,
  type: row.type,
  entries: row.entries ?? [],
  created_at: row.created_at.toISOString(),
  updated_at: row.updated_at.toISOString(),
});

const mapExperiment = (row: any): Experiment => ({
  id: row.id,
  name: row.name,
  placement_ids: row.placement_ids ?? [],
  variants: row.variants ?? [],
  traffic_percent: row.traffic_percent,
  start_date: row.start_date.toISOString(),
  end_date: row.end_date ? row.end_date.toISOString() : undefined,
  status: row.status,
  created_at: row.created_at.toISOString(),
  updated_at: row.updated_at.toISOString(),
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
    const values: any[] = [];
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
      `INSERT INTO apps (id, app_key, bundle_id, platform, name, status, networks, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $8) RETURNING *`,
      [
        id,
        data.app_key,
        data.bundle_id,
        data.platform,
        data.name,
        data.status,
        JSON.stringify(data.networks),
        now,
      ]
    );
    return mapApp(rows[0]);
  },

  async updateApp(id: string, updates: Partial<App>) {
    const fields = [];
    const values: any[] = [];
    let idx = 1;
    for (const [key, value] of Object.entries(updates)) {
      fields.push(`${key} = $${idx++}`);
      values.push(value);
    }
    values.push(id);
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
    const values: any[] = [appId];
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
      `INSERT INTO placements (id, app_id, name, format, floor, status, networks, refresh_interval, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $9) RETURNING *`,
      [
        id,
        data.app_id,
        data.name,
        data.format,
        data.floor,
        data.status,
        JSON.stringify(data.networks),
        data.refresh_interval ?? null,
        now,
      ]
    );
    return mapPlacement(rows[0]);
  },

  async updatePlacement(id: string, updates: Partial<Placement>) {
    const fields = [];
    const values: any[] = [];
    let idx = 1;
    for (const [key, value] of Object.entries(updates)) {
      fields.push(`${key} = $${idx++}`);
      values.push(value);
    }
    values.push(id);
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
      placements: placementsResult.rows.map((p: any) => ({
        id: p.id,
        name: p.name,
        format: p.format,
        networks: p.networks ?? [],
        floor: Number(p.floor),
        refresh_interval: p.refresh_interval ?? undefined,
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
      `INSERT INTO rules (id, name, priority, placement_ids, networks, floor, targeting, blocklist_id, deal_id, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $11) RETURNING *`,
      [
        id,
        data.name,
        data.priority,
        data.placement_ids,
        data.networks,
        data.floor,
        data.targeting ?? null,
        data.blocklist_id ?? null,
        data.deal_id ?? null,
        data.status,
        now,
      ]
    );
    return mapRule(rows[0]);
  },

  async updateRule(id: string, updates: Partial<Rule>) {
    const fields = [];
    const values: any[] = [];
    let idx = 1;
    for (const [key, value] of Object.entries(updates)) {
      fields.push(`${key} = $${idx++}`);
      values.push(value);
    }
    values.push(id);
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
      `INSERT INTO deals (id, name, floor, buyers, start_date, end_date, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $8) RETURNING *`,
      [
        id,
        data.name,
        data.floor,
        data.buyers,
        data.start_date ?? null,
        data.end_date ?? null,
        data.status,
        now,
      ]
    );
    return mapDeal(rows[0]);
  },

  async updateDeal(id: string, updates: Partial<Deal>) {
    const fields = [];
    const values: any[] = [];
    let idx = 1;
    for (const [key, value] of Object.entries(updates)) {
      fields.push(`${key} = $${idx++}`);
      values.push(value);
    }
    values.push(id);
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
    const fields = [];
    const values: any[] = [];
    let idx = 1;
    for (const [key, value] of Object.entries(updates)) {
      fields.push(`${key} = $${idx++}`);
      values.push(value);
    }
    values.push(id);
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
    const fields = [];
    const values: any[] = [];
    let idx = 1;
    for (const [key, value] of Object.entries(updates)) {
      fields.push(`${key} = $${idx++}`);
      values.push(value);
    }
    values.push(id);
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
