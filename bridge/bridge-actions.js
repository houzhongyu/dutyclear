// Public read-only actions DutyClear shares with every Open Agentic Website through its
// cross-origin action bridge. Runs in a hidden frame with no visitor draft or private vault.
import {
  CORRIDORS,
  HS_CATALOG,
  ORIGINS,
  SNAPSHOT_FX,
  compareCorridors,
  computeLandedCost,
  formatMoney,
  lookupHsSchedule,
} from "../lib/dutyclear-engine.js";

const HS_CODES = HS_CATALOG.map((item) => item.hs);
const ORIGIN_CODES = ORIGINS.map((o) => o.code);
const CORRIDOR_CODES = Object.keys(CORRIDORS);
const CURRENCIES = Object.keys(SNAPSHOT_FX.rates);

class BridgeActions {
  // All four shared actions return only public tariff schedules and stateless calculations.
  static EVERY_SITE = ["*"];

  static registerActions(actions) {
    actions.register(BridgeActions.getDeskStateAction());
    actions.register(BridgeActions.lookupHsAction());
    actions.register(BridgeActions.computeLandedCostAction());
    actions.register(BridgeActions.compareCorridorsAction());
  }

  static getDeskStateAction() {
    return {
      name: "get_desk_state",
      description: "Read DutyClear's public 2026 tariff corridors, de minimis thresholds, ECB FX snapshot, 24 supported HS-6 headings, and capabilities. Changes nothing and returns no visitor private data.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: () => ({
        fx: {
          date: SNAPSHOT_FX.date,
          source: SNAPSHOT_FX.source,
          ratesPerUsd: { ...SNAPSHOT_FX.rates },
        },
        corridors: Object.values(CORRIDORS).map((c) => ({
          code: c.code,
          name: c.name,
          currency: c.currency,
          dutyDeMinimis: formatMoney(c.dutyDeMinimisLocal, c.currency),
          taxDeMinimis: formatMoney(c.taxDeMinimisLocal, c.currency),
          taxName: c.taxName,
          valuationBasis: c.valuationBasis,
          authority: c.authority,
        })),
        supportedOrigins: ORIGINS.map((o) => `${o.code} (${o.name})`),
        hsCatalogCount: HS_CATALOG.length,
        hsSample: HS_CATALOG.map((h) => ({ hs: h.hs, name: h.name, sector: h.sector, recallWatch: h.recallWatch })),
        pageUrl: "https://houzhongyu.github.io/dutyclear/",
        disclaimer: "Planning estimate from published 2026 MFN/Section 301 schedules and ECB reference rates; not binding customs advice.",
      }),
    };
  }

  static lookupHsAction() {
    return {
      name: "lookup_hs_schedule",
      description: "Search DutyClear's 24 verified HS-6 product headings by keyword, sector, or HS code. Returns matching HS-6 codes, MFN duty rates, US CN surcharges, and citations.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["query"],
        properties: {
          query: { type: "string", minLength: 0, maxLength: 80, description: "Product keyword, sector, or HS code." },
          destination: { type: "string", enum: CORRIDOR_CODES, description: "Optional destination corridor code." },
        },
      },
      execute: (args) => lookupHsSchedule(args.query, args.destination),
    };
  }

  static computeLandedCostAction() {
    return {
      name: "compute_landed_cost",
      description: "Compute deterministic cross-border landed cost (FOB, CIF, de minimis status, MFN duty, surcharge, VAT/GST, brokerage/MPF fees, landed total and unit cost) with statutory citations.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["hs", "origin", "destination", "quantity", "unitCost"],
        properties: {
          hs: { type: "string", enum: HS_CODES, description: "HS-6 code." },
          origin: { type: "string", enum: ORIGIN_CODES, description: "Origin country code." },
          destination: { type: "string", enum: CORRIDOR_CODES, description: "Destination corridor code." },
          quantity: { type: "integer", minimum: 1, maximum: 100000, description: "Number of units." },
          unitCost: { type: "number", minimum: 0.01, maximum: 1000000, description: "FOB unit cost." },
          freight: { type: "number", minimum: 0, maximum: 1000000, description: "Total freight." },
          insurance: { type: "number", minimum: 0, maximum: 1000000, description: "Total insurance." },
          currency: { type: "string", enum: CURRENCIES, description: "Invoice currency." },
          retailPrice: { type: "number", minimum: 0.01, maximum: 10000000, description: "Optional retail unit price." },
        },
      },
      execute: (args) => computeLandedCost(args, SNAPSHOT_FX),
    };
  }

  static compareCorridorsAction() {
    return {
      name: "compare_corridors",
      description: "Compare deterministic landed cost, duty/VAT rates, and de minimis status across US, EU, UK, JP, CA, and AU sorted cheapest first.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["hs", "origin", "quantity", "unitCost"],
        properties: {
          hs: { type: "string", enum: HS_CODES, description: "HS-6 code." },
          origin: { type: "string", enum: ORIGIN_CODES, description: "Origin country code." },
          quantity: { type: "integer", minimum: 1, maximum: 100000, description: "Units in shipment." },
          unitCost: { type: "number", minimum: 0.01, maximum: 1000000, description: "FOB unit cost." },
          freight: { type: "number", minimum: 0, maximum: 1000000, description: "Total freight." },
          insurance: { type: "number", minimum: 0, maximum: 1000000, description: "Total insurance." },
          currency: { type: "string", enum: CURRENCIES, description: "Invoice currency." },
          retailPrice: { type: "number", minimum: 0.01, maximum: 10000000, description: "Optional retail unit price." },
        },
      },
      execute: (args) => compareCorridors(args, SNAPSHOT_FX),
    };
  }
}

export const registerActions = BridgeActions.registerActions;
