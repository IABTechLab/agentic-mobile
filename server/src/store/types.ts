import type {
  App,
  Blocklist,
  Deal,
  Experiment,
  Placement,
  Rule,
  SDKConfig,
} from "../types/index.js";

export interface Store {
  listApps: (filters: {
    platform?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }) => Promise<{
    apps: App[];
    total: number;
    limit: number;
    offset: number;
  }>;
  getApp: (id: string) => Promise<App | null>;
  createApp: (data: Omit<App, "id" | "created_at" | "updated_at">) => Promise<App>;
  updateApp: (id: string, updates: Partial<App>) => Promise<App | null>;

  listPlacements: (
    appId: string,
    filters: { format?: string; status?: string }
  ) => Promise<{
    placements: Placement[];
    total: number;
  }>;
  getPlacement: (id: string) => Promise<Placement | null>;
  createPlacement: (
    data: Omit<Placement, "id" | "created_at" | "updated_at">
  ) => Promise<Placement>;
  updatePlacement: (id: string, updates: Partial<Placement>) => Promise<Placement | null>;
  getSDKConfig: (appKey: string) => Promise<SDKConfig | null>;

  listRules: () => Promise<Rule[]>;
  createRule: (data: Omit<Rule, "id" | "created_at" | "updated_at">) => Promise<Rule>;
  updateRule: (id: string, updates: Partial<Rule>) => Promise<Rule | null>;
  deleteRule: (id: string) => Promise<boolean>;

  listDeals: () => Promise<Deal[]>;
  createDeal: (data: Omit<Deal, "id" | "created_at" | "updated_at">) => Promise<Deal>;
  updateDeal: (id: string, updates: Partial<Deal>) => Promise<Deal | null>;
  deleteDeal: (id: string) => Promise<boolean>;

  listBlocklists: () => Promise<Blocklist[]>;
  createBlocklist: (
    data: Omit<Blocklist, "id" | "created_at" | "updated_at">
  ) => Promise<Blocklist>;
  updateBlocklist: (id: string, updates: Partial<Blocklist>) => Promise<Blocklist | null>;

  listExperiments: () => Promise<Experiment[]>;
  createExperiment: (
    data: Omit<Experiment, "id" | "created_at" | "updated_at">
  ) => Promise<Experiment>;
  updateExperiment: (id: string, updates: Partial<Experiment>) => Promise<Experiment | null>;
}
