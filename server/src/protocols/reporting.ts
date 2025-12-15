/**
 * Reporting Protocol Handlers
 *
 * Methods:
 * - reporting/summary
 * - reporting/breakdown
 */

import type { Breakdown, BreakdownRequest, Summary, SummaryRequest } from "../types/index.js";

// Demo data generator - replace with actual analytics backend
function generateDemoMetrics(start: string, end: string) {
  // In production, this would query your analytics database
  const baseRequests = 100000;
  const baseFillRate = 0.85;
  const baseEcpm = 4.0;

  const requests = baseRequests + Math.floor(Math.random() * 50000);
  const impressions = Math.floor(requests * baseFillRate);
  const ecpm = baseEcpm + (Math.random() - 0.5);
  const revenue = (impressions / 1000) * ecpm;

  return {
    requests,
    impressions,
    revenue: Math.round(revenue * 100) / 100,
    fill_rate: Math.round((impressions / requests) * 100) / 100,
    ecpm: Math.round(ecpm * 100) / 100,
  };
}

export const reportingHandlers = {
  "reporting/summary": async (params: SummaryRequest): Promise<Summary> => {
    const metrics = generateDemoMetrics(params.start, params.end);

    return {
      period: {
        start: params.start,
        end: params.end,
      },
      ...metrics,
    };
  },

  "reporting/breakdown": async (params: BreakdownRequest): Promise<Breakdown> => {
    const { dimension, start, end } = params;

    // Generate demo breakdown rows based on dimension
    const dimensionData: Record<string, Array<{ key: string; label: string }>> = {
      network: [
        { key: "meta", label: "Meta Audience Network" },
        { key: "vungle", label: "Liftoff (Vungle)" },
        { key: "inmobi", label: "InMobi" },
      ],
      country: [
        { key: "US", label: "United States" },
        { key: "GB", label: "United Kingdom" },
        { key: "DE", label: "Germany" },
        { key: "JP", label: "Japan" },
      ],
      app: [
        { key: "app_abc123", label: "Example Game" },
        { key: "app_def456", label: "Puzzle Master" },
      ],
      placement: [
        { key: "pl_abc123", label: "Main Banner" },
        { key: "pl_def456", label: "Rewarded Video" },
      ],
      day: generateDayKeys(start, end),
    };

    const items = dimensionData[dimension] || [];

    const rows = items.map((item) => {
      const metrics = generateDemoMetrics(start, end);
      return {
        key: item.key,
        label: item.label,
        ...metrics,
      };
    });

    return {
      dimension: params.dimension,
      period: { start, end },
      rows,
    };
  },
};

function generateDayKeys(start: string, end: string): Array<{ key: string; label: string }> {
  const days: Array<{ key: string; label: string }> = [];
  const startDate = new Date(start);
  const endDate = new Date(end);

  for (let d = new Date(startDate); d < endDate; d.setDate(d.getDate() + 1)) {
    const key = d.toISOString().split("T")[0];
    days.push({ key, label: key });
  }

  return days.slice(0, 7); // Limit to 7 days for demo
}

export const reportingTools = [
  {
    name: "reporting/summary",
    description: "Get aggregate performance metrics for a time period",
    inputSchema: {
      type: "object",
      properties: {
        start: {
          type: "string",
          format: "date-time",
          description: "Period start (ISO 8601)",
        },
        end: {
          type: "string",
          format: "date-time",
          description: "Period end (ISO 8601)",
        },
        app_ids: {
          type: "array",
          items: { type: "string" },
          description: "Filter by app IDs",
        },
        placement_ids: {
          type: "array",
          items: { type: "string" },
          description: "Filter by placement IDs",
        },
      },
      required: ["start", "end"],
    },
  },
  {
    name: "reporting/breakdown",
    description: "Get performance metrics broken down by dimension",
    inputSchema: {
      type: "object",
      properties: {
        dimension: {
          type: "string",
          enum: ["app", "placement", "network", "country", "day"],
          description: "Breakdown dimension",
        },
        start: {
          type: "string",
          format: "date-time",
          description: "Period start (ISO 8601)",
        },
        end: {
          type: "string",
          format: "date-time",
          description: "Period end (ISO 8601)",
        },
        app_ids: {
          type: "array",
          items: { type: "string" },
          description: "Filter by app IDs",
        },
        placement_ids: {
          type: "array",
          items: { type: "string" },
          description: "Filter by placement IDs",
        },
      },
      required: ["dimension", "start", "end"],
    },
  },
];
