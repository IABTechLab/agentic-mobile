/**
 * Inventory Protocol Handlers
 *
 * Methods:
 * - inventory/list_apps
 * - inventory/get_app
 * - inventory/create_app
 * - inventory/update_app
 * - inventory/list_placements
 * - inventory/create_placement
 * - inventory/update_placement
 * - inventory/get_sdk_config
 */

import { store } from "../store/index.js";
import type {
  App,
  GetAppRequest,
  GetSDKConfigRequest,
  ListAppsRequest,
  ListPlacementsRequest,
  Placement,
  UpdateAppRequest,
} from "../types/index.js";

export const inventoryHandlers = {
  "inventory/list_apps": async (params: ListAppsRequest) => {
    return await store.listApps({
      platform: params.platform,
      status: params.status,
      limit: params.limit,
      offset: params.offset,
    });
  },

  "inventory/get_app": async (params: GetAppRequest) => {
    const app = await store.getApp(params.app_id);
    if (!app) {
      throw new Error(`App not found: ${params.app_id}`);
    }
    return app;
  },

  "inventory/create_app": async (params: Omit<App, "id" | "created_at" | "updated_at">) => {
    return await store.createApp(params);
  },

  "inventory/update_app": async (params: UpdateAppRequest) => {
    const { app_id, ...updates } = params;
    const app = await store.updateApp(app_id, updates);
    if (!app) {
      throw new Error(`App not found: ${app_id}`);
    }
    return app;
  },

  "inventory/list_placements": async (params: ListPlacementsRequest) => {
    return await store.listPlacements(params.app_id, {
      format: params.format,
      status: params.status,
    });
  },

  "inventory/create_placement": async (
    params: Omit<Placement, "id" | "created_at" | "updated_at">
  ) => {
    return await store.createPlacement(params);
  },

  "inventory/update_placement": async (params: {
    placement_id: string;
    [key: string]: unknown;
  }) => {
    const { placement_id, ...updates } = params;
    const placement = await store.updatePlacement(placement_id, updates);
    if (!placement) {
      throw new Error(`Placement not found: ${placement_id}`);
    }
    return placement;
  },

  "inventory/get_sdk_config": async (params: GetSDKConfigRequest) => {
    const config = await store.getSDKConfig(params.app_key);
    if (!config) {
      throw new Error(`App not found for key: ${params.app_key}`);
    }
    return config;
  },
};

export const inventoryTools = [
  {
    name: "inventory/list_apps",
    description: "List all registered apps with optional filtering",
    inputSchema: {
      type: "object",
      properties: {
        platform: { type: "string", enum: ["IOS", "ANDROID"] },
        status: { type: "string", enum: ["ACTIVE", "PAUSED", "ARCHIVED"] },
        limit: { type: "integer", minimum: 1, maximum: 100 },
        offset: { type: "integer", minimum: 0 },
      },
    },
  },
  {
    name: "inventory/get_app",
    description: "Get detailed information about a specific app",
    inputSchema: {
      type: "object",
      properties: {
        app_id: { type: "string" },
      },
      required: ["app_id"],
    },
  },
  {
    name: "inventory/create_app",
    description: "Create a new app for monetization",
    inputSchema: {
      type: "object",
      properties: {
        app_key: { type: "string" },
        bundle_id: { type: "string" },
        platform: { type: "string", enum: ["IOS", "ANDROID"] },
        name: { type: "string" },
        status: { type: "string", enum: ["ACTIVE", "PAUSED", "ARCHIVED"] },
        networks: {
          type: "array",
          items: {
            type: "object",
            properties: {
              adapter: { type: "string" },
              enabled: { type: "boolean" },
              network_app_id: { type: "string" },
            },
            required: ["adapter", "enabled"],
          },
        },
      },
      required: ["app_key", "bundle_id", "platform", "name", "status", "networks"],
    },
  },
  {
    name: "inventory/update_app",
    description: "Update app configuration",
    inputSchema: {
      type: "object",
      properties: {
        app_id: { type: "string" },
        name: { type: "string" },
        status: { type: "string", enum: ["ACTIVE", "PAUSED", "ARCHIVED"] },
        networks: { type: "array" },
      },
      required: ["app_id"],
    },
  },
  {
    name: "inventory/list_placements",
    description: "List ad placements for an app",
    inputSchema: {
      type: "object",
      properties: {
        app_id: { type: "string" },
        format: {
          type: "string",
          enum: ["BANNER", "INTERSTITIAL", "REWARDED", "NATIVE", "APP_OPEN"],
        },
        status: { type: "string", enum: ["ACTIVE", "PAUSED", "ARCHIVED"] },
      },
      required: ["app_id"],
    },
  },
  {
    name: "inventory/create_placement",
    description: "Create a new ad placement for an app",
    inputSchema: {
      type: "object",
      properties: {
        app_id: { type: "string" },
        name: { type: "string" },
        format: {
          type: "string",
          enum: ["BANNER", "INTERSTITIAL", "REWARDED", "NATIVE", "APP_OPEN"],
        },
        floor: { type: "number", minimum: 0 },
        status: { type: "string", enum: ["ACTIVE", "PAUSED", "ARCHIVED"] },
        networks: {
          type: "array",
          items: {
            type: "object",
            properties: {
              adapter: { type: "string" },
              enabled: { type: "boolean" },
              network_placement_id: { type: "string" },
            },
            required: ["adapter", "enabled"],
          },
        },
        refresh_interval: { type: "integer", minimum: 10 },
      },
      required: ["app_id", "name", "format", "floor", "status", "networks"],
    },
  },
  {
    name: "inventory/update_placement",
    description: "Update placement configuration",
    inputSchema: {
      type: "object",
      properties: {
        placement_id: { type: "string" },
        name: { type: "string" },
        floor: { type: "number", minimum: 0 },
        status: { type: "string", enum: ["ACTIVE", "PAUSED", "ARCHIVED"] },
        networks: { type: "array" },
        refresh_interval: { type: "integer", minimum: 10 },
      },
      required: ["placement_id"],
    },
  },
  {
    name: "inventory/get_sdk_config",
    description: "Get SDK initialization configuration for an app",
    inputSchema: {
      type: "object",
      properties: {
        app_key: { type: "string" },
      },
      required: ["app_key"],
    },
  },
];
