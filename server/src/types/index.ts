/**
 * Agentic Mobile Type Definitions
 * Auto-generated from JSON schemas in /schemas/v1/
 */

// Re-export all OpenRTB types
export * from "./openrtb.js";

import type {
  DealRtbConfig,
  GeoTargeting,
  PlacementRtbConfig,
  RtbBannerFormat,
  RtbNative,
  RtbPublisher,
  RtbVideo,
} from "./openrtb.js";

// ============================================================================
// Common Types
// ============================================================================

export type Platform = "IOS" | "ANDROID";
// Note: App/Placement use ACTIVE|PAUSED|ARCHIVED, but Rule/Deal only use ACTIVE|PAUSED
export type Status = "ACTIVE" | "PAUSED" | "ARCHIVED";
export type PricingStatus = "ACTIVE" | "PAUSED";
export type AdFormat = "BANNER" | "INTERSTITIAL" | "REWARDED" | "NATIVE" | "APP_OPEN";
export type BlocklistType = "CATEGORY" | "DOMAIN" | "APP";
export type ExperimentStatus = "DRAFT" | "RUNNING" | "COMPLETED";
export type BreakdownDimension = "app" | "placement" | "network" | "country" | "day";
export type PrivacyFramework = "ATT" | "PRIVACY_SANDBOX" | "SKADNETWORK";

export interface PrivacyFields {
  att_required?: boolean;
  privacy_sandbox_topics?: string[];
  skadnetwork_conversion_value?: number;
  coppa_compliant?: boolean;
  gdpr_applies?: boolean;
  gdpr_consent_required?: boolean;
  us_privacy_applies?: boolean;
  gpp_enabled?: boolean;
  tcf_version?: "2.2" | "2.3";
  dsa_applies?: boolean;
}

// ============================================================================
// Inventory Protocol Types
// ============================================================================

export interface NetworkConfig {
  adapter: string;
  enabled: boolean;
  network_app_id?: string;
  network_placement_id?: string;
  custom_params?: Record<string, string>;
}

export interface App {
  id: string;
  app_key: string;
  bundle_id: string;
  platform: Platform;
  name: string;
  status: Status;
  networks: NetworkConfig[];
  privacy?: PrivacyFields;
  storeurl?: string;
  cat?: string[];
  publisher?: RtbPublisher;
  created_at: string;
  updated_at: string;
}

export interface Placement {
  id: string;
  app_id: string;
  name: string;
  format: AdFormat;
  floor: number;
  status: Status;
  networks: NetworkConfig[];
  refresh_interval?: number;
  privacy?: PrivacyFields;
  rtb_config?: PlacementRtbConfig;
  banner_sizes?: RtbBannerFormat[];
  video_config?: Partial<RtbVideo>;
  native_config?: Partial<RtbNative>;
  created_at: string;
  updated_at: string;
}

export interface SDKConfig {
  app_key: string;
  placements: Array<{
    id: string;
    name: string;
    format: AdFormat;
    networks: NetworkConfig[];
    floor: number;
    refresh_interval?: number;
  }>;
  global_settings: {
    test_mode: boolean;
    verbose_logging: boolean;
    gdpr_applies?: boolean;
  };
  version: string;
  generated_at: string;
}

// ============================================================================
// Pricing Protocol Types
// ============================================================================

export interface RuleTargeting {
  countries?: string[]; // ISO 3166-1 alpha-3 codes (e.g., "USA", "CAN")
  os?: Platform[]; // Target operating systems
  os_version_min?: string; // Minimum OS version (e.g., "14.0")
  geo?: GeoTargeting; // Extended geo targeting (additive, alongside countries)
}

export interface Rule {
  id: string;
  name: string;
  priority: number; // 1-10, higher = evaluated first
  placement_ids: string[];
  networks: string[]; // Demand network adapters to call
  floor: number; // Floor price in USD CPM
  targeting?: RuleTargeting;
  blocklist_id?: string; // Associated blocklist ID
  deal_id?: string; // Associated PMP deal ID
  private_auction?: boolean; // Enable private auction for this rule
  status: PricingStatus;
  created_at: string;
  updated_at: string;
}

export interface Deal {
  id: string;
  name: string;
  floor: number; // Floor price in USD CPM (maps to OpenRTB bidfloor)
  buyers: string[]; // Allowed bidder seat IDs (maps to OpenRTB wseat)
  start_date?: string; // Deal start date (ISO 8601)
  end_date?: string; // Deal end date (ISO 8601)
  rtb_config?: DealRtbConfig; // OpenRTB auction semantics
  status: PricingStatus;
  created_at: string;
  updated_at: string;
}

export interface Blocklist {
  id: string;
  name: string;
  type: BlocklistType;
  entries: string[];
  created_at: string;
  updated_at: string;
}

export interface ExperimentVariant {
  name: string;
  allocation: number;
  floor?: number;
  networks?: string[];
}

export interface Experiment {
  id: string;
  name: string;
  placement_ids: string[];
  variants: ExperimentVariant[];
  traffic_percent: number;
  start_date: string;
  end_date?: string;
  status: ExperimentStatus;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// Reporting Protocol Types
// ============================================================================

export interface Period {
  start: string;
  end: string;
}

export interface Summary {
  period: Period;
  requests: number;
  impressions: number;
  revenue: number;
  fill_rate: number;
  ecpm: number;
}

export interface BreakdownRow {
  key: string;
  label?: string;
  requests: number;
  impressions: number;
  revenue: number;
  fill_rate: number;
  ecpm: number;
}

export interface Breakdown {
  dimension: BreakdownDimension;
  period: Period;
  rows: BreakdownRow[];
}

// ============================================================================
// Request/Response Types
// ============================================================================

export interface ListAppsRequest {
  platform?: Platform;
  status?: Status;
  limit?: number;
  offset?: number;
}

export interface ListAppsResponse {
  apps: App[];
  total: number;
  limit: number;
  offset: number;
}

export interface GetAppRequest {
  app_id: string;
}

export interface UpdateAppRequest {
  app_id: string;
  name?: string;
  status?: Status;
  networks?: NetworkConfig[];
}

export interface ListPlacementsRequest {
  app_id: string;
  format?: AdFormat;
  status?: Status;
}

export interface ListPlacementsResponse {
  placements: Placement[];
  total: number;
}

export interface GetSDKConfigRequest {
  app_key: string;
}

export interface SummaryRequest {
  start: string;
  end: string;
  app_ids?: string[];
  placement_ids?: string[];
}

export interface BreakdownRequest {
  dimension: BreakdownDimension;
  start: string;
  end: string;
  app_ids?: string[];
  placement_ids?: string[];
}
