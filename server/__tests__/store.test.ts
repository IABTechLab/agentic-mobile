import { describe, expect, it, beforeEach } from "vitest";
import { store as memoryStore } from "../src/store/memory.js";

describe("memory store", () => {
  beforeEach(() => {
    // noop - demo store holds seed data
  });

  it("lists apps with pagination", async () => {
    const result = await memoryStore.listApps({ limit: 1, offset: 0 });
    expect(result.apps.length).toBeGreaterThan(0);
    expect(result.limit).toBe(1);
  });

  it("updates an app name", async () => {
    const updated = await memoryStore.updateApp("app_abc123", { name: "Updated" });
    expect(updated?.name).toBe("Updated");
  });

  it("returns SDK config for app key", async () => {
    const cfg = await memoryStore.getSDKConfig("mcp_live_xyz789");
    expect(cfg?.app_key).toBe("mcp_live_xyz789");
    expect(cfg?.placements.length).toBeGreaterThan(0);
  });
});
