import { store as memoryStore } from "./memory.js";
import type { Store } from "./types.js";

let resolvedStore: Store = memoryStore;

if (process.env.AGENTIC_MOBILE_STORE?.toLowerCase() === "postgres") {
  const module = await import("./postgres.js");
  resolvedStore = module.store;
}

export const store: Store = resolvedStore;
