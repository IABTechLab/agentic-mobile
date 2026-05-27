/**
 * OpenRTB 2.6 Type Definitions
 *
 * TypeScript interfaces matching OpenRTB 2.6 specification objects.
 * All interfaces use consistent "Rtb" prefix and named type aliases
 * for OpenRTB integer conventions.
 *
 * Enum boundary: Agentic Mobile domain fields use string enums/booleans;
 * RTB fields within rtb_config and schemas/v1/rtb/ use OpenRTB integer conventions (0/1 flags).
 */

// ============================================================================
// Named Type Aliases (OpenRTB integer conventions)
// ============================================================================

/** OpenRTB boolean flag: 0 = false, 1 = true */
export type RtbFlag = 0 | 1;

/** OpenRTB ad position (Section 5.4) */
export type RtbAdPosition = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** OpenRTB geo source type (Section 5.20) */
export type RtbGeoType = 1 | 2 | 3;

/** OpenRTB video linearity (Section 5.7) */
export type RtbLinearity = 1 | 2;

/** OpenRTB auction type */
export type RtbAuctionType = 1 | 2 | 3;

// ============================================================================
// Banner
// ============================================================================

export interface RtbBannerFormat {
  w: number;
  h: number;
  wratio?: number;
  hratio?: number;
  wmin?: number;
}

export interface RtbBanner {
  format?: RtbBannerFormat[];
  w?: number;
  h?: number;
  btype?: number[];
  battr?: number[];
  pos?: RtbAdPosition;
  mimes?: string[];
  topframe?: RtbFlag;
  expdir?: number[];
  api?: number[];
  id?: string;
  vcm?: RtbFlag;
  ext?: Record<string, unknown>;
}

// ============================================================================
// Video
// ============================================================================

export interface RtbVideo {
  mimes: string[];
  minduration?: number;
  maxduration?: number;
  protocols?: number[];
  w?: number;
  h?: number;
  startdelay?: number;
  plcmt?: number;
  linearity?: RtbLinearity;
  skip?: RtbFlag;
  skipmin?: number;
  skipafter?: number;
  playbackmethod?: number[];
  delivery?: number[];
  pos?: RtbAdPosition;
  companionad?: RtbBanner[];
  api?: number[];
  minbitrate?: number;
  maxbitrate?: number;
  ext?: Record<string, unknown>;
}

// ============================================================================
// Native
// ============================================================================

export interface RtbNativeAssetTitle {
  len: number;
}

export interface RtbNativeAssetImage {
  type?: number;
  w?: number;
  h?: number;
  wmin?: number;
  hmin?: number;
  mimes?: string[];
}

export interface RtbNativeAssetData {
  type: number;
  len?: number;
}

export interface RtbNativeAsset {
  id: number;
  required?: RtbFlag;
  title?: RtbNativeAssetTitle;
  img?: RtbNativeAssetImage;
  data?: RtbNativeAssetData;
  video?: RtbVideo;
}

export interface RtbNativeEventTracker {
  event: 1 | 2 | 3;
  methods: Array<1 | 2>;
  ext?: Record<string, unknown>;
}

export interface RtbNative {
  ver?: string;
  context?: number;
  plcmttype?: number;
  plcmtcnt?: number;
  seq?: number;
  assets?: RtbNativeAsset[];
  eventtrackers?: RtbNativeEventTracker[];
  privacy?: RtbFlag;
  ext?: Record<string, unknown>;
}

// ============================================================================
// Device
// ============================================================================

export interface RtbStructuredUserAgent {
  browsers?: { brand: string; version: string[] }[];
  platform?: { brand: string; version: string[] };
  mobile?: RtbFlag;
  model?: string;
  source?: 0 | 1 | 2 | 3;
}

export interface RtbDevice {
  devicetype?: number;
  make?: string;
  model?: string;
  os?: string;
  osv?: string;
  hwv?: string;
  ifa?: string;
  ua?: string;
  sua?: RtbStructuredUserAgent;
  ip?: string;
  ipv6?: string;
  carrier?: string;
  mccmnc?: string;
  connectiontype?: number;
  dnt?: RtbFlag;
  lmt?: RtbFlag;
  geo?: RtbGeo;
  language?: string;
  w?: number;
  h?: number;
  ppi?: number;
  pxratio?: number;
  js?: RtbFlag;
  geofetch?: RtbFlag;
  ext?: Record<string, unknown>;
}

// ============================================================================
// Geo
// ============================================================================

export interface RtbGeo {
  lat?: number;
  lon?: number;
  type?: RtbGeoType;
  accuracy?: number;
  lastfix?: number;
  country?: string;
  region?: string;
  city?: string;
  zip?: string;
  metro?: string;
  utcoffset?: number;
}

// ============================================================================
// Regulations
// ============================================================================

export interface RtbDsa {
  required?: 0 | 1 | 2 | 3;
  pub_render?: 0 | 1 | 2;
  data_to_pub?: 0 | 1 | 2;
}

export interface RtbRegulations {
  coppa?: RtbFlag;
  gdpr?: RtbFlag;
  us_privacy?: string;
  gpp?: string;
  gpp_sid?: number[];
  dsa?: RtbDsa;
  ext?: Record<string, unknown>;
}

// ============================================================================
// Private Marketplace
// ============================================================================

export interface RtbDeal {
  id: string;
  bidfloor?: number;
  bidfloorcur?: string;
  at?: RtbAuctionType;
  wseat?: string[];
  wadomain?: string[];
  ext?: Record<string, unknown>;
}

export interface RtbPrivateMarketplace {
  private_auction?: RtbFlag;
  deals?: RtbDeal[];
  ext?: Record<string, unknown>;
}

// ============================================================================
// Publisher (for App-level RTB fields)
// ============================================================================

export interface RtbPublisher {
  id?: string;
  name?: string;
  domain?: string;
  cat?: string[];
}

// ============================================================================
// RTB Config types (stored on Agentic Mobile entities)
// ============================================================================

export interface PlacementRtbConfig {
  displaymanager?: string;
  displaymanagerver?: string;
  secure?: RtbFlag;
  bidfloorcur?: string;
}

export interface DealRtbConfig {
  at?: RtbAuctionType;
  wadomain?: string[];
  guar?: RtbFlag;
  bidfloorcur?: string;
}

// ============================================================================
// Geo Targeting (extended targeting for rules)
// ============================================================================

export interface GeoTargeting {
  regions?: string[];
  cities?: string[];
  metros?: string[];
  zip_codes?: string[];
  lat_lon_radius?: Array<{
    lat: number;
    lon: number;
    radius_km: number;
  }>;
}

// ============================================================================
// Request Types for RTB MCP Tools
// ============================================================================

export interface UpdateBannerConfigRequest {
  placement_id: string;
  banner_sizes?: RtbBannerFormat[];
  rtb_config?: Partial<RtbBanner>;
}

export interface UpdateVideoConfigRequest {
  placement_id: string;
  video_config?: Partial<RtbVideo>;
}

export interface UpdatePlacementRtbRequest {
  placement_id: string;
  displaymanager?: string;
  displaymanagerver?: string;
  secure?: RtbFlag;
  bidfloorcur?: string;
}

export interface UpdateAppRtbRequest {
  app_id: string;
  storeurl?: string;
  cat?: string[];
  publisher?: RtbPublisher;
}

export interface UpdateDealRtbRequest {
  deal_id: string;
  at?: RtbAuctionType;
  wadomain?: string[];
  guar?: RtbFlag;
  bidfloorcur?: string;
}
