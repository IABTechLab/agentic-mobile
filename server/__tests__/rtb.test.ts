import { describe, expect, it, beforeEach } from "vitest";
import { store } from "../src/store/memory.js";
import { inventoryHandlers } from "../src/protocols/inventory.js";
import { pricingHandlers } from "../src/protocols/pricing.js";
import type { Placement, Deal } from "../src/types/index.js";

describe("RTB integration tests", () => {
  let bannerId: string;
  let rewardedId: string;

  beforeEach(async () => {
    // Create fresh placements for each test
    const banner = await store.createPlacement({
      app_id: "app_abc123",
      name: "Test Banner",
      format: "BANNER",
      floor: 1.0,
      status: "ACTIVE",
      networks: [{ adapter: "meta", enabled: true }],
    });
    bannerId = banner.id;

    const rewarded = await store.createPlacement({
      app_id: "app_abc123",
      name: "Test Rewarded",
      format: "REWARDED",
      floor: 5.0,
      status: "ACTIVE",
      networks: [{ adapter: "vungle", enabled: true }],
    });
    rewardedId = rewarded.id;
  });

  describe("inventory/update_banner_config", () => {
    it("sets banner sizes on BANNER placement and persists them", async () => {
      const bannerSizes = [{ w: 320, h: 50 }, { w: 728, h: 90 }];
      await inventoryHandlers["inventory/update_banner_config"]({
        placement_id: bannerId,
        banner_sizes: bannerSizes,
      });

      const fetched = await inventoryHandlers["inventory/get_placement"]({
        placement_id: bannerId,
      }) as Placement;
      expect(fetched.banner_sizes).toEqual(bannerSizes);
    });

    it("rejects banner config on non-BANNER placement with actionable error", async () => {
      await expect(
        inventoryHandlers["inventory/update_banner_config"]({
          placement_id: rewardedId,
          banner_sizes: [{ w: 320, h: 50 }],
        })
      ).rejects.toThrow(/Cannot set banner_sizes on REWARDED/);

      // Error should suggest the correct tool
      await expect(
        inventoryHandlers["inventory/update_banner_config"]({
          placement_id: rewardedId,
          banner_sizes: [{ w: 320, h: 50 }],
        })
      ).rejects.toThrow(/inventory\/update_video_config/);
    });
  });

  describe("inventory/update_video_config", () => {
    it("sets video config on REWARDED placement", async () => {
      const videoConfig = {
        mimes: ["video/mp4"],
        minduration: 15,
        maxduration: 30,
        skip: 0 as const,
      };
      await inventoryHandlers["inventory/update_video_config"]({
        placement_id: rewardedId,
        video_config: videoConfig,
      });

      const fetched = await inventoryHandlers["inventory/get_placement"]({
        placement_id: rewardedId,
      }) as Placement;
      expect(fetched.video_config?.mimes).toEqual(["video/mp4"]);
      expect(fetched.video_config?.minduration).toBe(15);
    });

    it("rejects video config on BANNER placement", async () => {
      await expect(
        inventoryHandlers["inventory/update_video_config"]({
          placement_id: bannerId,
          video_config: { mimes: ["video/mp4"] },
        })
      ).rejects.toThrow(/Cannot set video_config on BANNER/);
    });
  });

  describe("inventory/update_placement_rtb", () => {
    it("sets impression-level RTB fields", async () => {
      await inventoryHandlers["inventory/update_placement_rtb"]({
        placement_id: bannerId,
        displaymanager: "Agentic Mobile",
        displaymanagerver: "1.0.0",
        secure: 1,
        bidfloorcur: "EUR",
      });

      const fetched = await store.getPlacement(bannerId);
      expect(fetched?.rtb_config?.displaymanager).toBe("Agentic Mobile");
      expect(fetched?.rtb_config?.secure).toBe(1);
      expect(fetched?.rtb_config?.bidfloorcur).toBe("EUR");
    });
  });

  describe("inventory/update_app_rtb", () => {
    it("sets app-level RTB fields", async () => {
      await inventoryHandlers["inventory/update_app_rtb"]({
        app_id: "app_abc123",
        storeurl: "https://apps.apple.com/app/example/id123",
        cat: ["IAB9-30"],
        publisher: { id: "pub_001", name: "Test Publisher" },
      });

      const fetched = await store.getApp("app_abc123");
      expect(fetched?.storeurl).toBe("https://apps.apple.com/app/example/id123");
      expect(fetched?.cat).toEqual(["IAB9-30"]);
      expect(fetched?.publisher?.name).toBe("Test Publisher");
    });
  });

  describe("pricing/update_deal_rtb", () => {
    it("sets deal auction semantics", async () => {
      const deal = await store.createDeal({
        name: "Test Deal",
        floor: 10.0,
        buyers: ["seat_123"],
        status: "ACTIVE",
      });

      await pricingHandlers["pricing/update_deal_rtb"]({
        deal_id: deal.id,
        at: 1,
        wadomain: ["advertiser.com"],
        guar: 0,
        bidfloorcur: "USD",
      });

      const deals = await store.listDeals();
      const updated = deals.find((d) => d.id === deal.id) as Deal;
      expect(updated.rtb_config?.at).toBe(1);
      expect(updated.rtb_config?.wadomain).toEqual(["advertiser.com"]);
    });
  });

  describe("pricing/create_rule with private_auction", () => {
    it("persists private_auction flag", async () => {
      const rule = await store.createRule({
        name: "Private Rule",
        priority: 5,
        placement_ids: [bannerId],
        networks: ["meta"],
        floor: 3.0,
        status: "ACTIVE",
        private_auction: true,
      });

      expect(rule.private_auction).toBe(true);

      const rules = await store.listRules();
      const found = rules.find((r) => r.id === rule.id);
      expect(found?.private_auction).toBe(true);
    });
  });

  describe("geo targeting", () => {
    it("persists extended geo targeting through store", async () => {
      const rule = await store.createRule({
        name: "Geo Rule",
        priority: 3,
        placement_ids: [bannerId],
        networks: ["meta"],
        floor: 2.0,
        status: "ACTIVE",
        targeting: {
          countries: ["USA"],
          geo: {
            regions: ["CA"],
            cities: ["San Francisco"],
            lat_lon_radius: [{ lat: 37.79, lon: -122.4, radius_km: 10 }],
          },
        },
      });

      expect(rule.targeting?.geo?.regions).toEqual(["CA"]);
      expect(rule.targeting?.geo?.lat_lon_radius?.[0].radius_km).toBe(10);
      // countries still preserved alongside geo
      expect(rule.targeting?.countries).toEqual(["USA"]);
    });
  });

  describe("JSONB merge correctness", () => {
    it("merging rtb_config does not overwrite existing keys", async () => {
      // Set initial rtb_config
      await inventoryHandlers["inventory/update_placement_rtb"]({
        placement_id: bannerId,
        displaymanager: "Agentic Mobile",
        secure: 1,
      });

      // Set additional key — should NOT overwrite displaymanager
      await inventoryHandlers["inventory/update_placement_rtb"]({
        placement_id: bannerId,
        bidfloorcur: "EUR",
      });

      const fetched = await store.getPlacement(bannerId);
      expect(fetched?.rtb_config?.displaymanager).toBe("Agentic Mobile");
      expect(fetched?.rtb_config?.secure).toBe(1);
      expect(fetched?.rtb_config?.bidfloorcur).toBe("EUR");
    });
  });

  describe("NULL handling", () => {
    it("reading entity with no RTB fields returns undefined (not crash)", async () => {
      const placement = await store.createPlacement({
        app_id: "app_abc123",
        name: "Bare Placement",
        format: "NATIVE",
        floor: 0.5,
        status: "ACTIVE",
        networks: [],
      });

      const fetched = await store.getPlacement(placement.id);
      expect(fetched).toBeDefined();
      expect(fetched?.rtb_config).toBeUndefined();
      expect(fetched?.banner_sizes).toBeUndefined();
      expect(fetched?.video_config).toBeUndefined();
      expect(fetched?.native_config).toBeUndefined();
    });
  });

  describe("backward compatibility", () => {
    it("existing tools work without RTB fields", async () => {
      const app = await inventoryHandlers["inventory/get_app"]({ app_id: "app_abc123" });
      expect(app).toBeDefined();
      expect((app as { name: string }).name).toBeDefined();

      const placements = await inventoryHandlers["inventory/list_placements"]({
        app_id: "app_abc123",
      });
      expect((placements as { placements: Placement[] }).placements.length).toBeGreaterThan(0);
    });

    it("create_app with RTB fields at creation time", async () => {
      const app = await inventoryHandlers["inventory/create_app"]({
        app_key: "test_key_rtb",
        bundle_id: "com.test.rtb",
        platform: "ANDROID",
        name: "RTB Test App",
        status: "ACTIVE",
        networks: [],
        storeurl: "https://play.google.com/store/apps/details?id=com.test.rtb",
        cat: ["IAB1"],
      });
      expect((app as { storeurl: string }).storeurl).toContain("play.google.com");
    });
  });

  describe("get_placement tool", () => {
    it("returns placement with all RTB fields", async () => {
      // Use the seed data placement that has RTB config
      const result = await inventoryHandlers["inventory/get_placement"]({
        placement_id: "pl_abc123",
      }) as Placement;

      expect(result.id).toBe("pl_abc123");
      expect(result.rtb_config).toBeDefined();
      expect(result.banner_sizes).toBeDefined();
    });

    it("throws actionable error for non-existent placement", async () => {
      await expect(
        inventoryHandlers["inventory/get_placement"]({
          placement_id: "pl_nonexistent",
        })
      ).rejects.toThrow(/inventory\/list_placements/);
    });
  });
});
