/**
 * Pricing Protocol Handlers
 *
 * Methods:
 * - pricing/list_rules, create_rule, update_rule, delete_rule
 * - pricing/list_deals, create_deal, update_deal, delete_deal
 * - pricing/list_blocklists, create_blocklist, update_blocklist
 * - pricing/list_experiments, create_experiment, update_experiment
 * - pricing/update_deal_rtb
 */

import { store } from "../store/index.js";
import type { Blocklist, Deal, Experiment, Rule, UpdateDealRtbRequest } from "../types/index.js";

export const pricingHandlers = {
  // Rules
  "pricing/list_rules": async () => {
    return { rules: await store.listRules() };
  },

  "pricing/create_rule": async (params: Omit<Rule, "id" | "created_at" | "updated_at">) => {
    return await store.createRule(params);
  },

  "pricing/update_rule": async (params: {
    rule_id: string;
    [key: string]: unknown;
  }) => {
    const { rule_id, ...updates } = params;
    const rule = await store.updateRule(rule_id, updates);
    if (!rule) {
      throw new Error(
        `Rule not found: ${rule_id}. Use pricing/list_rules to find available rules.`
      );
    }
    return rule;
  },

  "pricing/delete_rule": async (params: { rule_id: string }) => {
    const deleted = await store.deleteRule(params.rule_id);
    return { success: deleted };
  },

  // Deals
  "pricing/list_deals": async () => {
    return { deals: await store.listDeals() };
  },

  "pricing/create_deal": async (params: Omit<Deal, "id" | "created_at" | "updated_at">) => {
    return await store.createDeal(params);
  },

  "pricing/update_deal": async (params: {
    deal_id: string;
    [key: string]: unknown;
  }) => {
    const { deal_id, ...updates } = params;
    const deal = await store.updateDeal(deal_id, updates);
    if (!deal) {
      throw new Error(
        `Deal not found: ${deal_id}. Use pricing/list_deals to find available deals.`
      );
    }
    return deal;
  },

  "pricing/delete_deal": async (params: { deal_id: string }) => {
    const deleted = await store.deleteDeal(params.deal_id);
    return { success: deleted };
  },

  "pricing/update_deal_rtb": async (params: UpdateDealRtbRequest) => {
    const { deal_id, ...rtbFields } = params;
    const deal = await store.listDeals().then((deals) => deals.find((d) => d.id === deal_id));
    if (!deal) {
      throw new Error(
        `Deal not found: ${deal_id}. Use pricing/list_deals to find available deals.`
      );
    }
    const mergedRtb = { ...deal.rtb_config, ...rtbFields };
    const updated = await store.updateDeal(deal_id, { rtb_config: mergedRtb });
    return updated;
  },

  // Blocklists
  "pricing/list_blocklists": async () => {
    return { blocklists: await store.listBlocklists() };
  },

  "pricing/create_blocklist": async (
    params: Omit<Blocklist, "id" | "created_at" | "updated_at">
  ) => {
    return await store.createBlocklist(params);
  },

  "pricing/update_blocklist": async (params: {
    blocklist_id: string;
    [key: string]: unknown;
  }) => {
    const { blocklist_id, ...updates } = params;
    const blocklist = await store.updateBlocklist(blocklist_id, updates);
    if (!blocklist) {
      throw new Error(`Blocklist not found: ${blocklist_id}`);
    }
    return blocklist;
  },

  // Experiments
  "pricing/list_experiments": async () => {
    return { experiments: await store.listExperiments() };
  },

  "pricing/create_experiment": async (
    params: Omit<Experiment, "id" | "created_at" | "updated_at">
  ) => {
    return await store.createExperiment(params);
  },

  "pricing/update_experiment": async (params: {
    experiment_id: string;
    [key: string]: unknown;
  }) => {
    const { experiment_id, ...updates } = params;
    const experiment = await store.updateExperiment(experiment_id, updates);
    if (!experiment) {
      throw new Error(`Experiment not found: ${experiment_id}`);
    }
    return experiment;
  },
};

export const pricingTools = [
  // Rules
  {
    name: "pricing/list_rules",
    description: "List all pricing rules",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "pricing/create_rule",
    description:
      "Create a floor price rule. Supports optional private_auction flag and extended geo targeting.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string" },
        priority: { type: "integer", minimum: 1, maximum: 10 },
        placement_ids: {
          type: "array",
          items: { type: "string" },
          minItems: 1,
        },
        networks: { type: "array", items: { type: "string" }, minItems: 1 },
        floor: { type: "number", minimum: 0 },
        targeting: {
          type: "object",
          properties: {
            countries: { type: "array", items: { type: "string" } },
            os: {
              type: "array",
              items: { type: "string", enum: ["IOS", "ANDROID"] },
            },
            os_version_min: { type: "string" },
            geo: {
              type: "object",
              properties: {
                regions: { type: "array", items: { type: "string" } },
                cities: { type: "array", items: { type: "string" } },
                metros: { type: "array", items: { type: "string" } },
                zip_codes: { type: "array", items: { type: "string" } },
                lat_lon_radius: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      lat: { type: "number", minimum: -90, maximum: 90 },
                      lon: { type: "number", minimum: -180, maximum: 180 },
                      radius_km: { type: "number", minimum: 0 },
                    },
                    required: ["lat", "lon", "radius_km"],
                  },
                },
              },
            },
          },
        },
        private_auction: { type: "boolean", default: false },
        blocklist_id: { type: "string" },
        deal_id: { type: "string" },
        status: { type: "string", enum: ["ACTIVE", "PAUSED"] },
      },
      required: ["name", "priority", "placement_ids", "networks", "floor", "status"],
    },
  },
  {
    name: "pricing/update_rule",
    description: "Update a pricing rule. Supports private_auction flag and extended geo targeting.",
    inputSchema: {
      type: "object",
      properties: {
        rule_id: { type: "string" },
        name: { type: "string" },
        priority: { type: "integer", minimum: 1, maximum: 10 },
        networks: { type: "array", items: { type: "string" } },
        floor: { type: "number", minimum: 0 },
        targeting: {
          type: "object",
          properties: {
            countries: { type: "array", items: { type: "string" } },
            os: {
              type: "array",
              items: { type: "string", enum: ["IOS", "ANDROID"] },
            },
            os_version_min: { type: "string" },
            geo: {
              type: "object",
              properties: {
                regions: { type: "array", items: { type: "string" } },
                cities: { type: "array", items: { type: "string" } },
                metros: { type: "array", items: { type: "string" } },
                zip_codes: { type: "array", items: { type: "string" } },
                lat_lon_radius: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      lat: { type: "number" },
                      lon: { type: "number" },
                      radius_km: { type: "number" },
                    },
                    required: ["lat", "lon", "radius_km"],
                  },
                },
              },
            },
          },
        },
        private_auction: { type: "boolean" },
        blocklist_id: { type: "string" },
        deal_id: { type: "string" },
        status: { type: "string", enum: ["ACTIVE", "PAUSED"] },
      },
      required: ["rule_id"],
    },
  },
  {
    name: "pricing/delete_rule",
    description: "Delete a pricing rule",
    inputSchema: {
      type: "object",
      properties: { rule_id: { type: "string" } },
      required: ["rule_id"],
    },
  },

  // Deals
  {
    name: "pricing/list_deals",
    description: "List all PMP deals",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "pricing/create_deal",
    description:
      "Create a PMP deal. Supports optional rtb_config for OpenRTB auction semantics (auction type, whitelisted domains, guaranteed flag).",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string" },
        floor: { type: "number", minimum: 0 },
        buyers: { type: "array", items: { type: "string" }, minItems: 1 },
        start_date: { type: "string", format: "date-time" },
        end_date: { type: "string", format: "date-time" },
        status: { type: "string", enum: ["ACTIVE", "PAUSED"] },
        rtb_config: {
          type: "object",
          properties: {
            at: {
              type: "integer",
              enum: [1, 2, 3],
              description: "Auction type: 1=first price, 2=second price, 3=fixed price",
            },
            wadomain: { type: "array", items: { type: "string" }, maxItems: 1000 },
            guar: { type: "integer", enum: [0, 1] },
            bidfloorcur: { type: "string", maxLength: 3 },
          },
        },
      },
      required: ["name", "floor", "buyers", "status"],
    },
  },
  {
    name: "pricing/update_deal",
    description: "Update a PMP deal",
    inputSchema: {
      type: "object",
      properties: {
        deal_id: { type: "string" },
        name: { type: "string" },
        floor: { type: "number", minimum: 0 },
        buyers: { type: "array", items: { type: "string" } },
        start_date: { type: "string", format: "date-time" },
        end_date: { type: "string", format: "date-time" },
        status: { type: "string", enum: ["ACTIVE", "PAUSED"] },
      },
      required: ["deal_id"],
    },
  },
  {
    name: "pricing/delete_deal",
    description: "Delete a PMP deal",
    inputSchema: {
      type: "object",
      properties: { deal_id: { type: "string" } },
      required: ["deal_id"],
    },
  },
  {
    name: "pricing/update_deal_rtb",
    description:
      "Set OpenRTB 2.6 deal auction semantics: auction type (1=first price, 2=second price, 3=fixed price), wadomain (whitelisted advertiser domains), guaranteed flag. Maps to BidRequest.imp[].pmp.deals[].",
    inputSchema: {
      type: "object",
      properties: {
        deal_id: { type: "string" },
        at: {
          type: "integer",
          enum: [1, 2, 3],
          description: "Auction type: 1=first price, 2=second price, 3=fixed price",
        },
        wadomain: {
          type: "array",
          items: { type: "string" },
          maxItems: 1000,
          description: "Whitelisted advertiser domains",
        },
        guar: {
          type: "integer",
          enum: [0, 1],
          description: "0 = non-guaranteed, 1 = guaranteed delivery",
        },
        bidfloorcur: {
          type: "string",
          maxLength: 3,
          description: "Currency for bid floor (ISO 4217)",
        },
      },
      required: ["deal_id"],
    },
  },

  // Blocklists
  {
    name: "pricing/list_blocklists",
    description: "List all blocklists",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "pricing/create_blocklist",
    description: "Create a blocklist",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string" },
        type: { type: "string", enum: ["CATEGORY", "DOMAIN", "APP"] },
        entries: { type: "array", items: { type: "string" } },
      },
      required: ["name", "type", "entries"],
    },
  },
  {
    name: "pricing/update_blocklist",
    description: "Update a blocklist",
    inputSchema: {
      type: "object",
      properties: {
        blocklist_id: { type: "string" },
        name: { type: "string" },
        entries: { type: "array", items: { type: "string" } },
      },
      required: ["blocklist_id"],
    },
  },

  // Experiments
  {
    name: "pricing/list_experiments",
    description: "List all A/B experiments",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "pricing/create_experiment",
    description: "Create an A/B experiment",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string" },
        placement_ids: { type: "array", items: { type: "string" } },
        variants: {
          type: "array",
          items: {
            type: "object",
            properties: {
              name: { type: "string" },
              allocation: { type: "number", minimum: 0, maximum: 1 },
              floor: { type: "number", minimum: 0 },
              networks: { type: "array", items: { type: "string" } },
            },
            required: ["name", "allocation"],
          },
          minItems: 2,
        },
        traffic_percent: { type: "number", minimum: 0, maximum: 100 },
        start_date: { type: "string", format: "date-time" },
        end_date: { type: "string", format: "date-time" },
      },
      required: ["name", "placement_ids", "variants", "traffic_percent", "start_date"],
    },
  },
  {
    name: "pricing/update_experiment",
    description: "Update an A/B experiment",
    inputSchema: {
      type: "object",
      properties: {
        experiment_id: { type: "string" },
        status: { type: "string", enum: ["DRAFT", "RUNNING", "COMPLETED"] },
        traffic_percent: { type: "number", minimum: 0, maximum: 100 },
        end_date: { type: "string", format: "date-time" },
      },
      required: ["experiment_id"],
    },
  },
];
