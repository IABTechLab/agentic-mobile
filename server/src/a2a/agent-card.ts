/**
 * Agent Card Generator
 *
 * Generates the A2A Agent Card from registered MCP tools
 */

import { inventoryTools } from "../protocols/inventory.js";
import { pricingTools } from "../protocols/pricing.js";
import { reportingTools } from "../protocols/reporting.js";
import type { AgentCard, Skill } from "./types.js";

// Convert MCP tools to A2A skills
function toolToSkill(tool: {
  name: string;
  description: string;
  inputSchema: object;
}): Skill {
  const [protocol, method] = tool.name.split("/");
  const name = method
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  return {
    id: tool.name,
    name,
    description: tool.description,
    inputSchema: tool.inputSchema,
    tags: [protocol],
  };
}

export function generateAgentCard(baseUrl: string): AgentCard {
  const allTools = [...inventoryTools, ...pricingTools, ...reportingTools];

  return {
    name: "Agentic Mobile Server",
    version: "1.0.0",
    description: "Mobile in-app advertising management via Agentic Mobile protocol",
    url: baseUrl,
    protocols: ["mcp", "a2a"],
    capabilities: {
      streaming: true,
      pushNotifications: false,
    },
    skills: allTools.map(toolToSkill),
    authentication: {
      schemes: ["bearer", "apiKey"],
    },
  };
}

// Add examples to specific skills
export function enrichAgentCard(card: AgentCard): AgentCard {
  const examples: Record<string, object[]> = {
    "inventory/list_apps": [{ platform: "IOS", status: "ACTIVE" }, { platform: "ANDROID" }],
    "pricing/create_rule": [
      {
        name: "US Premium Floor",
        placement_ids: ["pl_abc123"],
        floor: 5.0,
        targeting: { countries: ["US"] },
      },
    ],
    "pricing/create_experiment": [
      {
        name: "Floor Test Q4",
        placement_ids: ["pl_abc123"],
        variants: [
          { name: "control", allocation: 0.5, floor: 3.0 },
          { name: "high_floor", allocation: 0.5, floor: 6.0 },
        ],
        traffic_percent: 20,
        start_date: "2025-12-01T00:00:00Z",
      },
    ],
    "reporting/breakdown": [
      {
        dimension: "network",
        start: "2025-11-01T00:00:00Z",
        end: "2025-11-30T00:00:00Z",
      },
    ],
  };

  return {
    ...card,
    skills: card.skills.map((skill) => ({
      ...skill,
      examples: examples[skill.id],
    })),
  };
}
