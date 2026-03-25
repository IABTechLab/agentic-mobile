/**
 * RTB Configuration Validation
 *
 * Centralized validation for OpenRTB format/config compatibility.
 * Errors suggest the correct alternative tool for agent discoverability.
 */

import type { AdFormat } from "../types/index.js";

const VIDEO_FORMATS: ReadonlySet<string> = new Set(["INTERSTITIAL", "REWARDED", "APP_OPEN"]);

export function validateBannerFormat(format: AdFormat): void {
  if (format !== "BANNER") {
    const suggestion = VIDEO_FORMATS.has(format)
      ? "Use inventory/update_video_config for INTERSTITIAL/REWARDED/APP_OPEN placements."
      : `${format} placements do not support banner configuration.`;
    throw new Error(`Cannot set banner_sizes on ${format} placement. ${suggestion}`);
  }
}

export function validateVideoFormat(format: AdFormat): void {
  if (!VIDEO_FORMATS.has(format)) {
    const suggestion =
      format === "BANNER"
        ? "Use inventory/update_banner_config for BANNER placements."
        : `${format} placements do not support video configuration.`;
    throw new Error(`Cannot set video_config on ${format} placement. ${suggestion}`);
  }
}
