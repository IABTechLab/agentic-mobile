/**
 * Inventory Protocol Handlers
 *
 * Methods:
 * - inventory/list_apps
 * - inventory/get_app
 * - inventory/create_app
 * - inventory/update_app
 * - inventory/get_placement
 * - inventory/list_placements
 * - inventory/create_placement
 * - inventory/update_placement
 * - inventory/get_sdk_config
 * - inventory/update_banner_config
 * - inventory/update_video_config
 * - inventory/update_placement_rtb
 * - inventory/update_app_rtb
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
  UpdateAppRtbRequest,
  UpdateBannerConfigRequest,
  UpdatePlacementRtbRequest,
  UpdateVideoConfigRequest,
} from "../types/index.js";
import { validateBannerFormat, validateVideoFormat } from "./rtb-validation.js";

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
      throw new Error(
        `App not found: ${params.app_id}. Use inventory/list_apps to find available apps.`
      );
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
      throw new Error(`App not found: ${app_id}. Use inventory/list_apps to find available apps.`);
    }
    return app;
  },

  "inventory/get_placement": async (params: { placement_id: string }) => {
    const placement = await store.getPlacement(params.placement_id);
    if (!placement) {
      throw new Error(
        `Placement not found: ${params.placement_id}. Use inventory/list_placements to find available placements.`
      );
    }
    return placement;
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
      throw new Error(
        `Placement not found: ${placement_id}. Use inventory/list_placements to find available placements.`
      );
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

  "inventory/update_banner_config": async (params: UpdateBannerConfigRequest) => {
    const { placement_id, banner_sizes, rtb_config } = params;
    const placement = await store.getPlacement(placement_id);
    if (!placement) {
      throw new Error(
        `Placement not found: ${placement_id}. Use inventory/list_placements to find available placements.`
      );
    }
    validateBannerFormat(placement.format);
    const mergedRtb = { ...placement.rtb_config, ...rtb_config };
    const updates: Partial<Placement> = {};
    if (banner_sizes) updates.banner_sizes = banner_sizes;
    if (rtb_config) updates.rtb_config = mergedRtb;
    return await store.updatePlacement(placement_id, updates);
  },

  "inventory/update_video_config": async (params: UpdateVideoConfigRequest) => {
    const { placement_id, video_config } = params;
    const placement = await store.getPlacement(placement_id);
    if (!placement) {
      throw new Error(
        `Placement not found: ${placement_id}. Use inventory/list_placements to find available placements.`
      );
    }
    validateVideoFormat(placement.format);
    const mergedVideo = { ...placement.video_config, ...video_config };
    return await store.updatePlacement(placement_id, { video_config: mergedVideo });
  },

  "inventory/update_placement_rtb": async (params: UpdatePlacementRtbRequest) => {
    const { placement_id, ...rtbFields } = params;
    const placement = await store.getPlacement(placement_id);
    if (!placement) {
      throw new Error(
        `Placement not found: ${placement_id}. Use inventory/list_placements to find available placements.`
      );
    }
    const mergedRtb = { ...placement.rtb_config, ...rtbFields };
    return await store.updatePlacement(placement_id, { rtb_config: mergedRtb });
  },

  "inventory/update_app_rtb": async (params: UpdateAppRtbRequest) => {
    const { app_id, ...rtbFields } = params;
    const app = await store.getApp(app_id);
    if (!app) {
      throw new Error(`App not found: ${app_id}. Use inventory/list_apps to find available apps.`);
    }
    return await store.updateApp(app_id, rtbFields);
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
    description:
      "Create a new app for monetization. Supports optional OpenRTB fields: storeurl (BidRequest.app.storeurl), cat (IAB categories), publisher info, and extended privacy settings.",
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
        storeurl: { type: "string", format: "uri" },
        cat: { type: "array", items: { type: "string" }, maxItems: 100 },
        publisher: {
          type: "object",
          properties: {
            id: { type: "string" },
            name: { type: "string" },
            domain: { type: "string" },
            cat: { type: "array", items: { type: "string" } },
          },
        },
        privacy: {
          type: "object",
          properties: {
            att_required: { type: "boolean" },
            coppa_compliant: { type: "boolean" },
            gdpr_applies: { type: "boolean" },
            gdpr_consent_required: { type: "boolean" },
            us_privacy_applies: { type: "boolean" },
            gpp_enabled: { type: "boolean" },
            tcf_version: { type: "string", enum: ["2.2", "2.3"] },
            dsa_applies: { type: "boolean" },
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
    name: "inventory/get_placement",
    description:
      "Get a single placement by ID including all RTB configuration (banner_sizes, video_config, rtb_config). Use this to verify RTB config after updates.",
    inputSchema: {
      type: "object",
      properties: {
        placement_id: { type: "string" },
      },
      required: ["placement_id"],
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
    description:
      "Create a new ad placement for an app. Supports optional RTB fields at creation: rtb_config, banner_sizes, video_config, native_config.",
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
        rtb_config: {
          type: "object",
          properties: {
            displaymanager: { type: "string" },
            displaymanagerver: { type: "string" },
            secure: { type: "integer", enum: [0, 1] },
            bidfloorcur: { type: "string" },
          },
        },
        banner_sizes: {
          type: "array",
          items: {
            type: "object",
            properties: { w: { type: "integer" }, h: { type: "integer" } },
            required: ["w", "h"],
          },
        },
        video_config: {
          type: "object",
          properties: {
            mimes: { type: "array", items: { type: "string" } },
            minduration: { type: "integer" },
            maxduration: { type: "integer" },
            protocols: { type: "array", items: { type: "integer" } },
            skip: { type: "integer", enum: [0, 1] },
            skipafter: { type: "integer" },
          },
        },
        native_config: {
          type: "object",
          properties: {
            ver: { type: "string" },
            context: { type: "integer" },
            plcmttype: { type: "integer" },
            assets: { type: "array", items: { type: "object" } },
          },
        },
      },
      required: ["app_id", "name", "format", "floor", "status", "networks"],
    },
  },
  {
    name: "inventory/update_placement",
    description: "Update placement configuration (name, floor, status, networks, refresh_interval)",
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
  {
    name: "inventory/update_banner_config",
    description:
      "Set OpenRTB 2.6 banner format sizes (w/h) and creative attributes for a BANNER placement. Rejects non-BANNER placements -- use inventory/update_video_config for INTERSTITIAL/REWARDED/APP_OPEN.",
    inputSchema: {
      type: "object",
      properties: {
        placement_id: { type: "string" },
        banner_sizes: {
          type: "array",
          items: {
            type: "object",
            properties: {
              w: { type: "integer", minimum: 1 },
              h: { type: "integer", minimum: 1 },
              wratio: { type: "integer" },
              hratio: { type: "integer" },
              wmin: { type: "integer" },
            },
            required: ["w", "h"],
          },
          maxItems: 50,
        },
        rtb_config: {
          type: "object",
          properties: {
            btype: { type: "array", items: { type: "integer" } },
            battr: { type: "array", items: { type: "integer" } },
            pos: { type: "integer", minimum: 0, maximum: 7 },
            mimes: { type: "array", items: { type: "string" } },
            topframe: { type: "integer", enum: [0, 1] },
            api: { type: "array", items: { type: "integer" } },
          },
        },
      },
      required: ["placement_id"],
    },
  },
  {
    name: "inventory/update_video_config",
    description:
      "Set OpenRTB 2.6 video attributes (mimes, duration, protocols, skip) for INTERSTITIAL, REWARDED, or APP_OPEN placements. Rejects BANNER placements -- use inventory/update_banner_config.",
    inputSchema: {
      type: "object",
      properties: {
        placement_id: { type: "string" },
        video_config: {
          type: "object",
          properties: {
            mimes: { type: "array", items: { type: "string" }, maxItems: 20 },
            minduration: { type: "integer", minimum: 0 },
            maxduration: { type: "integer", minimum: 0 },
            protocols: { type: "array", items: { type: "integer" }, maxItems: 20 },
            skip: { type: "integer", enum: [0, 1] },
            skipmin: { type: "integer", minimum: 0 },
            skipafter: { type: "integer", minimum: 0 },
            plcmt: { type: "integer" },
            linearity: { type: "integer", enum: [1, 2] },
            playbackmethod: { type: "array", items: { type: "integer" } },
            pos: { type: "integer", minimum: 0, maximum: 7 },
            api: { type: "array", items: { type: "integer" } },
            minbitrate: { type: "integer", minimum: 0 },
            maxbitrate: { type: "integer", minimum: 0 },
          },
        },
      },
      required: ["placement_id"],
    },
  },
  {
    name: "inventory/update_placement_rtb",
    description:
      "Set OpenRTB 2.6 impression-level fields: displaymanager (SDK name), displaymanagerver (SDK version), secure (HTTPS), bidfloorcur (currency). Maps to BidRequest.imp[].",
    inputSchema: {
      type: "object",
      properties: {
        placement_id: { type: "string" },
        displaymanager: { type: "string", maxLength: 128 },
        displaymanagerver: { type: "string", maxLength: 32 },
        secure: { type: "integer", enum: [0, 1] },
        bidfloorcur: { type: "string", maxLength: 3 },
      },
      required: ["placement_id"],
    },
  },
  {
    name: "inventory/update_app_rtb",
    description:
      "Set OpenRTB 2.6 app-level fields: storeurl, IAB content categories, publisher info. Maps to BidRequest.app.",
    inputSchema: {
      type: "object",
      properties: {
        app_id: { type: "string" },
        storeurl: { type: "string", format: "uri" },
        cat: { type: "array", items: { type: "string" }, maxItems: 100 },
        publisher: {
          type: "object",
          properties: {
            id: { type: "string" },
            name: { type: "string" },
            domain: { type: "string" },
            cat: { type: "array", items: { type: "string" } },
          },
        },
      },
      required: ["app_id"],
    },
  },
];
