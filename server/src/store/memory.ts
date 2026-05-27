/**
 * In-memory data store for demo purposes.
 * Replace with your actual database implementation.
 */

import type { App, Blocklist, Deal, Experiment, Placement, Rule } from "../types/index.js";
import type { Store } from "./types.js";

// Demo data
const apps: Map<string, App> = new Map([
  [
    "app_abc123",
    {
      id: "app_abc123",
      app_key: "mcp_live_xyz789",
      bundle_id: "com.example.game",
      platform: "IOS",
      name: "Example Game",
      status: "ACTIVE",
      networks: [
        { adapter: "meta", enabled: true, network_app_id: "123456789" },
        { adapter: "vungle", enabled: true, network_app_id: "vng_app_123" },
        { adapter: "inmobi", enabled: true, network_app_id: "inm_123456" },
      ],
      storeurl: "https://apps.apple.com/app/example-game/id123456789",
      cat: ["IAB9-30", "IAB1"],
      publisher: {
        id: "pub_001",
        name: "Example Games Inc",
        domain: "example.com",
      },
      privacy: {
        att_required: true,
        coppa_compliant: false,
        gdpr_applies: true,
        tcf_version: "2.3",
      },
      created_at: "2025-01-15T10:00:00Z",
      updated_at: "2025-11-20T14:30:00Z",
    },
  ],
]);

const placements: Map<string, Placement> = new Map([
  [
    "pl_abc123",
    {
      id: "pl_abc123",
      app_id: "app_abc123",
      name: "Main Banner",
      format: "BANNER",
      floor: 2.5,
      status: "ACTIVE",
      networks: [
        { adapter: "meta", enabled: true, network_placement_id: "123456789_987654321" },
        { adapter: "vungle", enabled: true, network_placement_id: "vng_plc_123" },
      ],
      refresh_interval: 30,
      rtb_config: {
        displaymanager: "Agentic Mobile",
        displaymanagerver: "0.1.0",
        secure: 1,
        bidfloorcur: "USD",
      },
      banner_sizes: [
        { w: 320, h: 50 },
        { w: 728, h: 90 },
      ],
      created_at: "2025-01-15T10:30:00Z",
      updated_at: "2025-11-20T14:30:00Z",
    },
  ],
  [
    "pl_def456",
    {
      id: "pl_def456",
      app_id: "app_abc123",
      name: "Rewarded Video",
      format: "REWARDED",
      floor: 8.0,
      status: "ACTIVE",
      networks: [
        { adapter: "meta", enabled: true, network_placement_id: "123456789_456789123" },
        { adapter: "inmobi", enabled: true, network_placement_id: "inm_plc_456" },
      ],
      rtb_config: {
        displaymanager: "Agentic Mobile",
        displaymanagerver: "0.1.0",
        secure: 1,
      },
      video_config: {
        mimes: ["video/mp4", "video/webm"],
        minduration: 15,
        maxduration: 30,
        protocols: [2, 5],
        skip: 0,
      },
      created_at: "2025-01-15T11:00:00Z",
      updated_at: "2025-11-20T14:30:00Z",
    },
  ],
]);

const rules: Map<string, Rule> = new Map();
const deals: Map<string, Deal> = new Map();
const blocklists: Map<string, Blocklist> = new Map();
const experiments: Map<string, Experiment> = new Map();

// ID generation
let idCounter = 1;
function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${(idCounter++).toString(36)}`;
}

/**
 * Deep merge for JSONB-like objects (rtb_config, video_config, etc.).
 * Shallow spread replaces entire objects; this merges one level deep.
 */
function deepMergeConfig<T>(
  existing: T | undefined,
  incoming: Partial<T> | undefined
): T | undefined {
  if (!incoming) return existing;
  if (!existing) return incoming as T;
  return { ...existing, ...incoming };
}

// ============================================================================
// Store Interface
// ============================================================================

export const store: Store = {
  // Apps
  listApps: async (filters: {
    platform?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }) => {
    let result = Array.from(apps.values());

    if (filters.platform) {
      result = result.filter((a) => a.platform === filters.platform);
    }
    if (filters.status) {
      result = result.filter((a) => a.status === filters.status);
    }

    const total = result.length;
    const offset = filters.offset ?? 0;
    const limit = filters.limit ?? 50;

    return {
      apps: result.slice(offset, offset + limit),
      total,
      limit,
      offset,
    };
  },

  getApp: async (id: string) => apps.get(id) ?? null,

  createApp: async (data: Omit<App, "id" | "created_at" | "updated_at">) => {
    const now = new Date().toISOString();
    const app: App = {
      ...data,
      id: generateId("app"),
      created_at: now,
      updated_at: now,
    };
    apps.set(app.id, app);
    return app;
  },

  updateApp: async (id: string, updates: Partial<App>) => {
    const app = apps.get(id);
    if (!app) return null;

    const updated = {
      ...app,
      ...updates,
      privacy: deepMergeConfig(app.privacy, updates.privacy),
      updated_at: new Date().toISOString(),
    };
    apps.set(id, updated);
    return updated;
  },

  // Placements
  listPlacements: async (appId: string, filters: { format?: string; status?: string }) => {
    let result = Array.from(placements.values()).filter((p) => p.app_id === appId);

    if (filters.format) {
      result = result.filter((p) => p.format === filters.format);
    }
    if (filters.status) {
      result = result.filter((p) => p.status === filters.status);
    }

    return {
      placements: result,
      total: result.length,
    };
  },

  getPlacement: async (id: string) => placements.get(id) ?? null,

  createPlacement: async (data: Omit<Placement, "id" | "created_at" | "updated_at">) => {
    const now = new Date().toISOString();
    const placement: Placement = {
      ...data,
      id: generateId("pl"),
      created_at: now,
      updated_at: now,
    };
    placements.set(placement.id, placement);
    return placement;
  },

  updatePlacement: async (id: string, updates: Partial<Placement>) => {
    const placement = placements.get(id);
    if (!placement) return null;

    const updated: Placement = {
      ...placement,
      ...updates,
      rtb_config: deepMergeConfig(placement.rtb_config, updates.rtb_config),
      video_config: deepMergeConfig(placement.video_config, updates.video_config),
      native_config: deepMergeConfig(placement.native_config, updates.native_config),
      updated_at: new Date().toISOString(),
    };
    // If updates explicitly set banner_sizes, use it directly (array, not merged)
    if (updates.banner_sizes !== undefined) {
      updated.banner_sizes = updates.banner_sizes;
    }
    placements.set(id, updated);
    return updated;
  },

  // SDK Config
  getSDKConfig: async (appKey: string) => {
    const app = Array.from(apps.values()).find((a) => a.app_key === appKey);
    if (!app) return null;

    const appPlacements = Array.from(placements.values()).filter(
      (p) => p.app_id === app.id && p.status === "ACTIVE"
    );

    return {
      app_key: appKey,
      placements: appPlacements.map((p) => ({
        id: p.id,
        name: p.name,
        format: p.format,
        networks: p.networks,
        floor: p.floor,
        refresh_interval: p.refresh_interval,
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
  listRules: async () => Array.from(rules.values()),

  createRule: async (data: Omit<Rule, "id" | "created_at" | "updated_at">) => {
    const now = new Date().toISOString();
    const rule: Rule = {
      ...data,
      id: generateId("rule"),
      created_at: now,
      updated_at: now,
    };
    rules.set(rule.id, rule);
    return rule;
  },

  updateRule: async (id: string, updates: Partial<Rule>) => {
    const rule = rules.get(id);
    if (!rule) return null;

    const updated = {
      ...rule,
      ...updates,
      updated_at: new Date().toISOString(),
    };
    rules.set(id, updated);
    return updated;
  },

  deleteRule: async (id: string) => rules.delete(id),

  // Deals
  listDeals: async () => Array.from(deals.values()),

  createDeal: async (data: Omit<Deal, "id" | "created_at" | "updated_at">) => {
    const now = new Date().toISOString();
    const deal: Deal = {
      ...data,
      id: generateId("deal"),
      created_at: now,
      updated_at: now,
    };
    deals.set(deal.id, deal);
    return deal;
  },

  updateDeal: async (id: string, updates: Partial<Deal>) => {
    const deal = deals.get(id);
    if (!deal) return null;

    const updated: Deal = {
      ...deal,
      ...updates,
      rtb_config: deepMergeConfig(deal.rtb_config, updates.rtb_config),
      updated_at: new Date().toISOString(),
    };
    deals.set(id, updated);
    return updated;
  },

  deleteDeal: async (id: string) => deals.delete(id),

  // Blocklists
  listBlocklists: async () => Array.from(blocklists.values()),

  createBlocklist: async (data: Omit<Blocklist, "id" | "created_at" | "updated_at">) => {
    const now = new Date().toISOString();
    const blocklist: Blocklist = {
      ...data,
      id: generateId("bl"),
      created_at: now,
      updated_at: now,
    };
    blocklists.set(blocklist.id, blocklist);
    return blocklist;
  },

  updateBlocklist: async (id: string, updates: Partial<Blocklist>) => {
    const blocklist = blocklists.get(id);
    if (!blocklist) return null;

    const updated = {
      ...blocklist,
      ...updates,
      updated_at: new Date().toISOString(),
    };
    blocklists.set(id, updated);
    return updated;
  },

  // Experiments
  listExperiments: async () => Array.from(experiments.values()),

  createExperiment: async (data: Omit<Experiment, "id" | "created_at" | "updated_at">) => {
    const now = new Date().toISOString();
    const experiment: Experiment = {
      ...data,
      id: generateId("exp"),
      created_at: now,
      updated_at: now,
    };
    experiments.set(experiment.id, experiment);
    return experiment;
  },

  updateExperiment: async (id: string, updates: Partial<Experiment>) => {
    const experiment = experiments.get(id);
    if (!experiment) return null;

    const updated = {
      ...experiment,
      ...updates,
      updated_at: new Date().toISOString(),
    };
    experiments.set(id, updated);
    return updated;
  },
};
