// DutyClear page controller — single source of truth shared by the manual workbench UI
// and the Open Agentic Web site actions (site-actions.js + site.js).
import {
  CORRIDORS,
  HS_CATALOG,
  ORIGINS,
  PRESET_SCENARIOS,
  SNAPSHOT_FX,
  compareCorridors,
  computeLandedCost,
  fetchLiveEcbFx,
  formatMoney,
  lookupHsSchedule,
  round2,
  sealDossierPayload,
  verifyDossierSeal,
} from "./lib/dutyclear-engine.js";

const PARTNER_LINKS = Object.freeze({
  recalled: {
    name: "Recalled?",
    pageUrl: "https://chen931222.github.io/recalled/",
    networkUrl: "https://chen931222.github.io/recalled/recall_check",
    purpose: "Check baby gear, strollers, cribs, and kids toys against 3,339 U.S. CPSC and Health Canada recall notices.",
  },
  lingoBridge: {
    name: "Lingo Bridge",
    pageUrl: "https://lingo-bridge-271272218381.us-central1.run.app/",
    networkUrl: "https://lingo-bridge-271272218381.us-central1.run.app/lingo_bridge",
    purpose: "Translate and localize customs product descriptions or supplier notes across 8 languages (including Chinese and English).",
  },
});

const UNSUPPORTED_CAPABILITIES = Object.freeze([
  "Filing formal CBP, TARIC, HMRC, CBSA, or ABF customs entries or paying duties directly",
  "Issuing legally binding customs rulings or official Certificates of Origin",
  "Booking live ocean/air freight carriers or tracking courier parcels",
  "Handling restricted hazardous-materials licensing, antidumping/countervailing case lookups, or state-level US sales tax",
]);

function byId(id) {
  return typeof document !== "undefined" ? document.getElementById(id) : null;
}

function clearEl(el) {
  if (!el) return;
  if (typeof el.replaceChildren === "function") el.replaceChildren();
  else el.textContent = "";
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

class DutyClearPage {
  constructor() {
    this.fx = { ...SNAPSHOT_FX, live: false, rates: { ...SNAPSHOT_FX.rates } };
    this.draft = { ...PRESET_SCENARIOS[0] };
    delete this.draft.id;
    delete this.draft.label;
    this.version = 1;
    this.sealedDossiers = [];
    this.privateVault = {
      supplierName: "",
      internalSku: "",
    };
    this.lastQuote = computeLandedCost(this.draft, this.fx);
    this.lastComparison = compareCorridors(this.draft, this.fx);
    this.tamperTargetId = null;
    this.tamperMessage = "";

    this.initDom();
    this.renderAll();
  }

  hsCodes() {
    return HS_CATALOG.map((item) => item.hs);
  }

  originCodes() {
    return ORIGINS.map((o) => o.code);
  }

  corridorCodes() {
    return Object.keys(CORRIDORS);
  }

  currencies() {
    return Object.keys(SNAPSHOT_FX.rates);
  }

  getPartnerLinks() {
    const recLink = byId("partner-link-recalled")?.getAttribute?.("href") || PARTNER_LINKS.recalled.pageUrl;
    const lingoLink = byId("partner-link-lingo")?.getAttribute?.("href") || PARTNER_LINKS.lingoBridge.pageUrl;
    return {
      recalled: { ...PARTNER_LINKS.recalled, pageUrl: recLink },
      lingoBridge: { ...PARTNER_LINKS.lingoBridge, pageUrl: lingoLink },
    };
  }

  getState() {
    const quote = computeLandedCost(this.draft, this.fx);
    this.lastQuote = quote;
    return {
      version: this.version,
      fx: {
        date: this.fx.date,
        source: this.fx.source,
        live: Boolean(this.fx.live),
        ratesPerUsd: { ...this.fx.rates },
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
      currentDraft: {
        ...this.draft,
        landedTotalFormatted: quote.ok ? quote.breakdown.landedTotalFormatted : null,
        landedTotalCents: quote.ok ? quote.breakdown.landedTotalCents : null,
        landedUnitFormatted: quote.ok ? quote.breakdown.landedUnitFormatted : null,
        deMinimisStatus: quote.ok ? quote.deMinimis.status : null,
        effectiveOverheadPct: quote.ok ? quote.breakdown.effectiveDutyTaxFeesPctOfFob : null,
        marginPct: quote.ok && quote.margin ? quote.margin.marginPct : null,
      },
      privateVaultConfigured: {
        hasSupplierName: Boolean(this.privateVault.supplierName.trim()),
        hasInternalSku: Boolean(this.privateVault.internalSku.trim()),
        note: "Supplier name and internal SKU stay in browser-local sly_data and are never sent to AI prompts or peer sites.",
      },
      sealedDossierCount: this.sealedDossiers.length,
      latestSeal: this.sealedDossiers.length
        ? {
            sealId: this.sealedDossiers[0].sealId,
            sha256: this.sealedDossiers[0].sha256,
            sealedAt: this.sealedDossiers[0].payload.sealedAt,
            shipperReference: this.sealedDossiers[0].payload.shipperReference,
            corridor: `${this.sealedDossiers[0].payload.shipment.origin} -> ${this.sealedDossiers[0].payload.shipment.destination}`,
            hs: this.sealedDossiers[0].payload.shipment.hs,
            landedTotalFormatted: this.sealedDossiers[0].payload.breakdown.landedTotalFormatted,
          }
        : null,
      partners: this.getPartnerLinks(),
      unsupported: [...UNSUPPORTED_CAPABILITIES],
      disclaimer: byId("statutory-note")?.textContent?.trim()
        || "Planning estimate from published 2026 tariff schedules and ECB reference rates; not binding customs advice.",
    };
  }

  lookupHs(query, destination) {
    return lookupHsSchedule(query, destination);
  }

  calculateQuote(args) {
    return computeLandedCost(args, this.fx);
  }

  compareAcrossCorridors(args) {
    return compareCorridors(args, this.fx);
  }

  clearPanelError(id) {
    const node = byId(id);
    if (node) node.textContent = "";
  }

  updateDraft(patch) {
    this.clearPanelError("workbench-error");
    const next = {
      hs: patch.hs ?? this.draft.hs,
      origin: patch.origin ?? this.draft.origin,
      destination: patch.destination ?? this.draft.destination,
      quantity: patch.quantity ?? this.draft.quantity,
      unitCost: patch.unitCost ?? this.draft.unitCost,
      freight: patch.freight ?? this.draft.freight,
      insurance: patch.insurance ?? this.draft.insurance,
      currency: patch.currency ?? this.draft.currency,
      retailPrice: patch.retailPrice !== undefined ? patch.retailPrice : this.draft.retailPrice,
      productNote: patch.productNote !== undefined ? patch.productNote : this.draft.productNote,
    };
    const quote = computeLandedCost(next, this.fx);
    if (!quote.ok) {
      return { ok: false, reason: quote.reason, field: quote.field };
    }
    this.draft = {
      hs: quote.shipment.hs,
      origin: quote.shipment.origin,
      destination: quote.shipment.destination,
      quantity: quote.shipment.quantity,
      unitCost: quote.shipment.unitCost,
      freight: quote.shipment.freight,
      insurance: quote.shipment.insurance,
      currency: quote.shipment.currency,
      retailPrice: quote.margin ? quote.margin.retailUnitPrice : null,
      productNote: quote.shipment.productNote,
    };
    this.version += 1;
    this.lastQuote = quote;
    this.lastComparison = compareCorridors(this.draft, this.fx);
    this.syncFormInputs();
    this.renderAll();
    return {
      ok: true,
      version: this.version,
      quote,
    };
  }

  checkSealDossier(args) {
    const ref = String(args?.shipperReference ?? "").trim();
    if (ref.length < 2 || ref.length > 60) {
      return {
        ok: false,
        field: "shipperReference",
        reason: "Shipper reference must be between 2 and 60 characters (for example PO-2026-041).",
      };
    }
    if (!Number.isInteger(args?.expectedVersion) || args.expectedVersion !== this.version) {
      return {
        ok: false,
        field: "expectedVersion",
        reason: `Draft version mismatch: expected ${this.version}, got ${args?.expectedVersion}. Read the current desk state first so you confirm the latest shipment.`,
      };
    }
    const quote = computeLandedCost(this.draft, this.fx);
    if (!quote.ok) return quote;
    if (!Number.isInteger(args?.expectedLandedTotalCents) || args.expectedLandedTotalCents !== quote.breakdown.landedTotalCents) {
      return {
        ok: false,
        field: "expectedLandedTotalCents",
        reason: `Landed total changed since your quote: current total is ${quote.breakdown.landedTotalFormatted} (${quote.breakdown.landedTotalCents} cents), not ${args?.expectedLandedTotalCents}. Refresh the quote before sealing.`,
      };
    }
    return {
      ok: true,
      shipperReference: ref,
      quote,
      summary: {
        corridor: `${quote.shipment.origin} → ${quote.shipment.destination} (${quote.shipment.destinationName})`,
        product: `HS ${quote.shipment.hs} · ${quote.shipment.productCategory} × ${quote.shipment.quantity}`,
        landedTotal: `${quote.breakdown.landedTotalFormatted} (${quote.breakdown.landedUnitFormatted}/unit)`,
        dutyAndTax: `Duty ${quote.breakdown.totalDutyFormatted} · Tax ${quote.breakdown.importTaxFormatted} · Fees ${quote.breakdown.brokerageAndMpfFormatted}`,
        deMinimis: quote.deMinimis.status.replaceAll("_", " "),
        fxBasis: `${quote.fx.date} (${this.fx.live ? "Live ECB" : "ECB Snapshot"})`,
        privacyBoundary: this.privateVault.supplierName || this.privateVault.internalSku
          ? "Local private vault fields stay in browser memory and are excluded from the digest and model"
          : "No private vault fields set; deny-by-default sly_data active",
      },
    };
  }

  async sealClearanceDossier(args, slyContext = {}) {
    this.clearPanelError("seal-error");
    const checked = this.checkSealDossier(args);
    if (!checked.ok) return checked;

    const hasPrivate = Boolean(
      this.privateVault.supplierName.trim()
      || this.privateVault.internalSku.trim()
      || slyContext?.supplier_name
      || slyContext?.internal_sku,
    );
    const sealed = await sealDossierPayload(checked.quote, {
      sealedAt: new Date().toISOString(),
      shipperReference: checked.shipperReference,
      hasLocalPrivateVaultRef: hasPrivate,
    });

    this.sealedDossiers.unshift({
      ...sealed,
      tamperState: "verified",
    });
    this.tamperTargetId = sealed.sealId;
    this.tamperMessage = `SHA-256 verified (${sealed.sha256.slice(0, 16)}…)`;
    this.renderDossiers();

    return {
      ok: true,
      sealId: sealed.sealId,
      sha256: sealed.sha256,
      sealedAt: sealed.payload.sealedAt,
      shipperReference: sealed.payload.shipperReference,
      corridor: `${checked.quote.shipment.origin} -> ${checked.quote.shipment.destination}`,
      hs: checked.quote.shipment.hs,
      landedTotalFormatted: checked.quote.breakdown.landedTotalFormatted,
      landedUnitFormatted: checked.quote.breakdown.landedUnitFormatted,
      deMinimisStatus: checked.quote.deMinimis.status,
      sly_data: {
        dossier_seal_id: sealed.sealId,
      },
    };
  }

  async refreshLiveFx() {
    const status = byId("fx-status");
    if (status) status.textContent = "Fetching live ECB rates…";
    try {
      this.fx = await fetchLiveEcbFx();
      this.version += 1;
      this.lastQuote = computeLandedCost(this.draft, this.fx);
      this.lastComparison = compareCorridors(this.draft, this.fx);
      this.renderAll();
      if (status) status.textContent = `Live ECB FX · ${this.fx.date}`;
      return { ok: true, fx: this.fx };
    } catch (err) {
      if (status) status.textContent = `Using ECB snapshot (${SNAPSHOT_FX.date}) — live fetch unavailable`;
      return { ok: false, reason: err instanceof Error ? err.message : String(err) };
    }
  }

  initDom() {
    if (typeof document === "undefined") return;
    const hsSelect = byId("field-hs");
    if (hsSelect && hsSelect.children?.length === 0) {
      for (const item of HS_CATALOG) {
        const opt = typeof Option !== "undefined" ? new Option(`${item.hs} — ${item.name}`, item.hs) : el("option", "", `${item.hs} — ${item.name}`);
        opt.value = item.hs;
        hsSelect.append(opt);
      }
    }
    const originSelect = byId("field-origin");
    if (originSelect && originSelect.children?.length === 0) {
      for (const o of ORIGINS) {
        const opt = typeof Option !== "undefined" ? new Option(`${o.code} — ${o.name}`, o.code) : el("option", "", `${o.code} — ${o.name}`);
        opt.value = o.code;
        originSelect.append(opt);
      }
    }
    const destSelect = byId("field-destination");
    if (destSelect && destSelect.children?.length === 0) {
      for (const c of Object.values(CORRIDORS)) {
        const opt = typeof Option !== "undefined" ? new Option(`${c.code} — ${c.name}`, c.code) : el("option", "", `${c.code} — ${c.name}`);
        opt.value = c.code;
        destSelect.append(opt);
      }
    }
    const curSelect = byId("field-currency");
    if (curSelect && curSelect.children?.length === 0) {
      for (const cur of this.currencies()) {
        const opt = typeof Option !== "undefined" ? new Option(cur, cur) : el("option", "", cur);
        opt.value = cur;
        curSelect.append(opt);
      }
    }

    const presetRow = byId("preset-buttons");
    if (presetRow && presetRow.children?.length === 0) {
      for (const p of PRESET_SCENARIOS) {
        const btn = el("button", "preset-chip", p.label);
        btn.type = "button";
        btn.setAttribute("data-preset", p.id);
        btn.addEventListener("click", () => {
          this.updateDraft(p);
        });
        presetRow.append(btn);
      }
    }

    const form = byId("shipment-form");
    if (form) {
      const syncFromForm = () => {
        const res = this.updateDraft({
          hs: byId("field-hs")?.value,
          origin: byId("field-origin")?.value,
          destination: byId("field-destination")?.value,
          quantity: Number(byId("field-qty")?.value),
          unitCost: Number(byId("field-unit-cost")?.value),
          freight: Number(byId("field-freight")?.value),
          insurance: Number(byId("field-insurance")?.value),
          currency: byId("field-currency")?.value,
          retailPrice: byId("field-retail")?.value === "" ? null : Number(byId("field-retail")?.value),
          productNote: byId("field-note")?.value || "",
        });
        const errEl = byId("workbench-error");
        if (errEl) errEl.textContent = res.ok ? "" : res.reason;
      };
      form.addEventListener("change", syncFromForm);
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        syncFromForm();
      });
    }

    const supplierIn = byId("vault-supplier");
    const skuIn = byId("vault-sku");
    const updateVault = () => {
      this.privateVault.supplierName = supplierIn?.value || "";
      this.privateVault.internalSku = skuIn?.value || "";
      this.renderPrivacyShield();
    };
    supplierIn?.addEventListener("input", updateVault);
    skuIn?.addEventListener("input", updateVault);

    byId("btn-refresh-fx")?.addEventListener("click", () => {
      void this.refreshLiveFx();
    });

    const sealForm = byId("seal-form");
    sealForm?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const refInput = byId("field-shipper-ref");
      const errEl = byId("seal-error");
      const quote = computeLandedCost(this.draft, this.fx);
      if (!quote.ok) {
        if (errEl) errEl.textContent = quote.reason;
        return;
      }
      const res = await this.sealClearanceDossier({
        shipperReference: refInput?.value || "",
        expectedVersion: this.version,
        expectedLandedTotalCents: quote.breakdown.landedTotalCents,
      });
      if (!res.ok) {
        if (errEl) errEl.textContent = res.reason;
      } else {
        if (errEl) errEl.textContent = "";
      }
    });

    this.syncFormInputs();
  }

  syncFormInputs() {
    const setVal = (id, val) => {
      const node = byId(id);
      if (node) node.value = val === null || val === undefined ? "" : String(val);
    };
    setVal("field-hs", this.draft.hs);
    setVal("field-origin", this.draft.origin);
    setVal("field-destination", this.draft.destination);
    setVal("field-qty", this.draft.quantity);
    setVal("field-unit-cost", this.draft.unitCost);
    setVal("field-freight", this.draft.freight);
    setVal("field-insurance", this.draft.insurance);
    setVal("field-currency", this.draft.currency);
    setVal("field-retail", this.draft.retailPrice ?? "");
    setVal("field-note", this.draft.productNote || "");
  }

  renderAll() {
    const q = this.lastQuote;
    if (!q || !q.ok) return;
    const b = q.breakdown;

    const setText = (id, text) => {
      const node = byId(id);
      if (node) node.textContent = String(text);
    };

    setText("kpi-landed-total", b.landedTotalFormatted);
    setText("kpi-landed-unit", `${b.landedUnitFormatted} / unit`);
    setText("kpi-duty-tax", `${b.totalDutyFormatted} + ${b.importTaxFormatted}`);
    setText("kpi-overhead", `${b.effectiveDutyTaxFeesPctOfFob}% of FOB`);
    setText("kpi-deminimis", q.deMinimis.status.replaceAll("_", " "));
    setText("kpi-entry-mode", q.deMinimis.entryMode);
    setText("kpi-margin", q.margin ? `${q.margin.marginPct}% (${q.margin.unitProfitFormatted}/u)` : "Set retail price");
    setText("kpi-margin-health", q.margin ? q.margin.marginHealth : "Optional");
    setText("draft-version-badge", `v${this.version}`);
    setText("fx-status", `${this.fx.live ? "Live ECB FX" : "ECB Snapshot"} · ${this.fx.date}`);
    setText("citation-line", `${q.citation.hsCitation} — ${q.citation.authority}`);
    setText("deminimis-note", q.deMinimis.note);

    const recallBanner = byId("recall-watch-banner");
    if (recallBanner) {
      recallBanner.textContent = q.shipment.recallWatch
        ? `Safety Recall Watch: HS ${q.shipment.hs} (${q.shipment.productCategory}) is in a recall-sensitive category. Ask the assistant below to check Recalled? across origins (with your consent).`
        : `Standard Customs Track: HS ${q.shipment.hs} (${q.shipment.productCategory}) · Valuation basis ${b.valuationBasis}.`;
    }

    this.renderWaterfall(q);
    this.renderCorridorMatrix();
    this.renderPrivacyShield();
    this.renderDossiers();
    this.syncLiveWidget();
  }

  renderWaterfall(q) {
    const container = byId("waterfall-bars");
    if (!container) return;
    clearEl(container);
    const b = q.breakdown;
    const total = Math.max(b.landedTotal, 0.01);
    const rows = [
      { label: "Goods Value (FOB)", val: b.fob, fmt: b.fobFormatted, cls: "bar-fob" },
      { label: "Freight + Insurance", val: b.freightAndInsurance, fmt: b.freightAndInsuranceFormatted, cls: "bar-freight" },
      { label: `MFN Duty (${b.mfnRatePct}%)`, val: b.mfnDuty, fmt: b.mfnDutyFormatted, cls: "bar-duty" },
      { label: `Tariff Surcharge (${b.surchargeRatePct}%)`, val: b.surchargeDuty, fmt: b.surchargeDutyFormatted, cls: "bar-surcharge" },
      { label: `Import VAT/GST (${b.taxRatePct}%)`, val: b.importTax, fmt: b.importTaxFormatted, cls: "bar-tax" },
      { label: "Brokerage / MPF Fees", val: b.brokerageAndMpf, fmt: b.brokerageAndMpfFormatted, cls: "bar-fee" },
    ];
    for (const r of rows) {
      const row = el("div", "wf-row");
      const meta = el("div", "wf-meta");
      meta.append(el("span", "wf-label", r.label), el("span", "wf-val", r.fmt));
      const track = el("div", "wf-track");
      const fill = el("div", `wf-fill ${r.cls}`);
      const pct = Math.max(r.val > 0 ? 2 : 0, Math.min(100, round2((r.val / total) * 100)));
      fill.style.width = `${pct}%`;
      track.append(fill);
      row.append(meta, track);
      container.append(row);
    }
  }

  renderCorridorMatrix() {
    const tbody = byId("corridor-tbody");
    if (!tbody || !this.lastComparison?.ok) return;
    clearEl(tbody);
    for (const c of this.lastComparison.corridors) {
      const tr = el("tr", c.destination === this.draft.destination ? "is-active-corridor" : "");
      tr.append(
        el("td", "mono strong", c.destination),
        el("td", "", c.deMinimisStatus.replaceAll("_", " ")),
        el("td", "mono", `${round2(c.mfnRatePct + c.surchargeRatePct)}%`),
        el("td", "mono", `${c.taxRatePct}%`),
        el("td", "mono", c.totalDutyFormatted),
        el("td", "mono", c.importTaxFormatted),
        el("td", "mono strong", c.landedTotalFormatted),
        el("td", "mono", c.marginPct !== null ? `${c.marginPct}%` : "—"),
      );
      tbody.append(tr);
    }
  }

  renderPrivacyShield() {
    const localOut = byId("egress-local-list");
    const peerOut = byId("egress-peer-preview");
    if (localOut) {
      const sup = this.privateVault.supplierName.trim() || "(not set)";
      const sku = this.privateVault.internalSku.trim() || "(not set)";
      localOut.textContent = `supplier_name: ${sup} · internal_sku: ${sku} · unit_cost: ${formatMoney(this.draft.unitCost, this.draft.currency)} · retail_price: ${this.draft.retailPrice ? formatMoney(this.draft.retailPrice, this.draft.currency) : "(none)"}`;
    }
    if (peerOut) {
      const prod = this.draft.productNote || this.lastQuote?.shipment?.productCategory || "consumer product";
      peerOut.textContent = `To Recalled?: "Check active CPSC/Canada recalls for: ${prod.slice(0, 72)}" — ZERO supplier name, ZERO SKU, ZERO invoice price.`;
    }
  }

  renderDossiers() {
    const list = byId("dossier-list");
    if (!list) return;
    clearEl(list);
    if (!this.sealedDossiers.length) {
      list.append(el("p", "muted", "No clearance dossiers sealed in this tab yet. Seal a quote above or ask the assistant to seal it after confirmation."));
      return;
    }
    for (const d of this.sealedDossiers) {
      const card = el("article", "dossier-card");
      const top = el("div", "dossier-top");
      top.append(
        el("strong", "mono", `${d.sealId} · ${d.payload.shipperReference}`),
        el("span", `badge ${d.tamperState === "tampered" ? "badge-warn" : "badge-ok"}`, d.tamperState === "tampered" ? "TAMPER DETECTED" : "SHA-256 VERIFIED"),
      );
      const summary = el(
        "p",
        "dossier-meta",
        `${d.payload.shipment.origin} → ${d.payload.shipment.destination} · HS ${d.payload.shipment.hs} × ${d.payload.shipment.quantity} · Landed ${d.payload.breakdown.landedTotalFormatted} · FX ${d.payload.fx.date}`,
      );
      const digest = el("code", "digest-code", `sha256: ${d.sha256}`);
      const actions = el("div", "dossier-actions");

      const verifyBtn = el("button", "btn-secondary", "Verify intact");
      verifyBtn.type = "button";
      const statusSpan = el("span", "mono small-status", d.tamperState === "tampered" ? "1-byte edit broke SHA-256 match!" : "Digest matches canonical payload.");
      verifyBtn.addEventListener("click", async () => {
        const res = await verifyDossierSeal(d.canonical, d.sha256);
        d.tamperState = res.valid ? "verified" : "tampered";
        statusSpan.textContent = res.valid ? "Intact: SHA-256 matches byte-for-byte." : "Mismatch detected!";
        this.renderDossiers();
      });

      const tamperBtn = el("button", "btn-secondary", "Simulate 1-byte tamper");
      tamperBtn.type = "button";
      tamperBtn.addEventListener("click", async () => {
        const mutated = d.canonical.replace(String(d.payload.breakdown.landedTotal), String(round2(d.payload.breakdown.landedTotal + 0.01)));
        const res = await verifyDossierSeal(mutated, d.sha256);
        d.tamperState = res.valid ? "verified" : "tampered";
        statusSpan.textContent = `Tampered (+0.01): expected ${d.sha256.slice(0, 12)}…, got ${res.computedSha256.slice(0, 12)}… (FAIL CLOSED)`;
        this.renderDossiers();
      });

      const exportBtn = el("button", "btn-secondary", "Download JSON receipt");
      exportBtn.type = "button";
      exportBtn.addEventListener("click", () => {
        if (typeof Blob === "undefined" || typeof URL === "undefined" || !URL.createObjectURL) return;
        const blob = new Blob([JSON.stringify({ sealId: d.sealId, sha256: d.sha256, payload: d.payload }, null, 2)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `${d.sealId.toLowerCase()}.json`;
        a.click();
        URL.revokeObjectURL(a.href);
      });

      actions.append(verifyBtn, tamperBtn, exportBtn);
      card.append(top, summary, digest, actions, statusSpan);
      list.append(card);
    }
  }

  syncLiveWidget() {
    const widget = byId("live-component-demo");
    if (!widget || typeof widget.setAttribute !== "function") return;
    widget.setAttribute("hs", this.draft.hs);
    widget.setAttribute("origin", this.draft.origin);
    widget.setAttribute("dest", this.draft.destination);
    widget.setAttribute("qty", String(this.draft.quantity));
    widget.setAttribute("unit-cost", String(this.draft.unitCost));
    widget.setAttribute("freight", String(this.draft.freight));
    widget.setAttribute("insurance", String(this.draft.insurance));
    widget.setAttribute("currency", this.draft.currency);
  }
}

export class App {
  static page = new DutyClearPage();
}
