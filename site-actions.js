// Registers DutyClear's local-only website actions with the Open Agentic Web browser runtime.
// Imports App from ./script.js by the exact URL index.html uses so state is shared.
import { App } from "./script.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.getDeskStateAction());
    actions.register(SiteActions.lookupHsAction());
    actions.register(SiteActions.computeLandedCostAction());
    actions.register(SiteActions.compareCorridorsAction());
    actions.register(SiteActions.updateDraftAction());
    actions.register(SiteActions.sealDossierAction());
  }

  static getDeskStateAction() {
    return {
      name: "get_desk_state",
      description: "Read the current shipment draft, draft version, FX date/rates, supported corridors, HS catalog summary, partner page links, sealed dossier summary, and unsupported features. Call it before answering about current draft state or partner links, and again in every turn that needs the latest version.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: () => App.page.getState(),
    };
  }

  static lookupHsAction() {
    return {
      name: "lookup_hs_schedule",
      description: "Search DutyClear's 24 verified HS-6 product headings by keyword, sector, or HS code. Returns matching HS-6 codes, MFN duty rates, US CN surcharges, recall-watch flags, and tariff citations. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["query"],
        properties: {
          query: {
            type: "string",
            minLength: 0,
            maxLength: 80,
            description: "Product keyword, sector, or HS code (empty string lists top headings).",
          },
          destination: {
            type: "string",
            enum: App.page.corridorCodes(),
            description: "Optional destination corridor code for focused rate display.",
          },
        },
      },
      execute: (args) => App.page.lookupHs(args.query, args.destination),
    };
  }

  static computeLandedCostAction() {
    return {
      name: "compute_landed_cost",
      description: "Run the deterministic landed-cost calculator without changing the page draft. Returns exact FOB, CIF, de minimis status, MFN duty, surcharge, import VAT/GST, brokerage/MPF fees, landed total, unit cost, and optional net margin with citations.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["hs", "origin", "destination", "quantity", "unitCost"],
        properties: {
          hs: { type: "string", enum: App.page.hsCodes(), description: "HS-6 code from lookup_hs_schedule." },
          origin: { type: "string", enum: App.page.originCodes(), description: "Manufacturing origin country code." },
          destination: { type: "string", enum: App.page.corridorCodes(), description: "Destination corridor code." },
          quantity: { type: "integer", minimum: 1, maximum: 100000, description: "Number of units." },
          unitCost: { type: "number", minimum: 0.01, maximum: 1000000, description: "FOB unit cost." },
          freight: { type: "number", minimum: 0, maximum: 1000000, description: "Total freight cost." },
          insurance: { type: "number", minimum: 0, maximum: 1000000, description: "Total insurance cost." },
          currency: { type: "string", enum: App.page.currencies(), description: "Invoice currency (default USD)." },
          retailPrice: { type: "number", minimum: 0.01, maximum: 10000000, description: "Optional retail unit price for margin." },
        },
      },
      execute: (args) => App.page.calculateQuote(args),
    };
  }

  static compareCorridorsAction() {
    return {
      name: "compare_corridors",
      description: "Compare deterministic landed cost, duty/surcharge rates, VAT/GST, de minimis status, and margin across all 6 destination corridors (US, EU, UK, JP, CA, AU) sorted cheapest first. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["hs", "origin", "quantity", "unitCost"],
        properties: {
          hs: { type: "string", enum: App.page.hsCodes(), description: "HS-6 code from lookup_hs_schedule." },
          origin: { type: "string", enum: App.page.originCodes(), description: "Manufacturing origin code." },
          quantity: { type: "integer", minimum: 1, maximum: 100000, description: "Units in shipment." },
          unitCost: { type: "number", minimum: 0.01, maximum: 1000000, description: "FOB unit cost." },
          freight: { type: "number", minimum: 0, maximum: 1000000, description: "Total freight cost." },
          insurance: { type: "number", minimum: 0, maximum: 1000000, description: "Total insurance cost." },
          currency: { type: "string", enum: App.page.currencies(), description: "Invoice currency (default USD)." },
          retailPrice: { type: "number", minimum: 0.01, maximum: 10000000, description: "Optional retail unit price." },
        },
      },
      execute: (args) => App.page.compareAcrossCorridors(args),
    };
  }

  static updateDraftAction() {
    return {
      name: "update_shipment_draft",
      description: "Call it only when the visitor asks to update or load a shipment on the visible workbench. Updates the current draft fields, refreshes the waterfall chart and corridor matrix, and returns the new version and quote. Does not seal a dossier.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          hs: { type: "string", enum: App.page.hsCodes(), description: "HS-6 code." },
          origin: { type: "string", enum: App.page.originCodes(), description: "Origin country code." },
          destination: { type: "string", enum: App.page.corridorCodes(), description: "Destination corridor code." },
          quantity: { type: "integer", minimum: 1, maximum: 100000, description: "Unit count." },
          unitCost: { type: "number", minimum: 0.01, maximum: 1000000, description: "FOB unit cost." },
          freight: { type: "number", minimum: 0, maximum: 1000000, description: "Freight total." },
          insurance: { type: "number", minimum: 0, maximum: 1000000, description: "Insurance total." },
          currency: { type: "string", enum: App.page.currencies(), description: "Currency code." },
          retailPrice: { type: "number", minimum: 0.01, maximum: 10000000, description: "Optional retail unit price." },
          productNote: { type: "string", maxLength: 140, description: "Generic product description (no supplier name or SKU)." },
        },
      },
      execute: (args) => App.page.updateDraft(args),
    };
  }

  static sealDossierAction() {
    return {
      name: "seal_clearance_dossier",
      description: "Seal the current shipment draft into an immutable Web Crypto SHA-256 clearance dossier on the page. Ask for shipperReference first. In the turn you call it, first call website_get_desk_state and wait for its result so you pass the latest expectedVersion and expectedLandedTotalCents. Private supplier_name and internal_sku stay in browser-local sly_data; never ask the visitor for them here. The browser confirms with the visitor first.",
      effect: "irreversible",
      slyData: {
        reads: ["supplier_name", "internal_sku"],
        writes: ["dossier_seal_id"],
      },
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["shipperReference", "expectedVersion", "expectedLandedTotalCents"],
        properties: {
          shipperReference: {
            type: "string",
            minLength: 2,
            maxLength: 60,
            description: "Visitor's shipment reference label (e.g. PO-2026-041).",
          },
          expectedVersion: {
            type: "integer",
            minimum: 1,
            description: "Latest draft version from website_get_desk_state in this turn.",
          },
          expectedLandedTotalCents: {
            type: "integer",
            minimum: 1,
            description: "Latest currentDraft.landedTotalCents from website_get_desk_state in this turn.",
          },
        },
      },
      execute: (args, context) => App.page.sealClearanceDossier(args, context?.slyData),
    };
  }
}

export const registerActions = SiteActions.registerActions;
