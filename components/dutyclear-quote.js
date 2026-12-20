// Reusable zero-dependency Web Component for any Open Agentic Website or e-commerce page.
// Usage:
//   <script type="module" src="https://houzhongyu.github.io/dutyclear/components/dutyclear-quote.js"></script>
//   <dutyclear-quote hs="8518.30" origin="CN" dest="US" qty="10" unit-cost="18" freight="35" currency="USD"></dutyclear-quote>
import { computeLandedCost } from "../lib/dutyclear-engine.js";

class DutyClearQuoteElement extends HTMLElement {
  static get observedAttributes() {
    return ["hs", "origin", "dest", "qty", "unit-cost", "freight", "insurance", "currency"];
  }

  connectedCallback() {
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this.render();
  }

  attributeChangedCallback() {
    if (this.shadowRoot) this.render();
  }

  render() {
    const quote = computeLandedCost({
      hs: this.getAttribute("hs") || "8518.30",
      origin: this.getAttribute("origin") || "CN",
      destination: this.getAttribute("dest") || "US",
      quantity: Number(this.getAttribute("qty") || 10),
      unitCost: Number(this.getAttribute("unit-cost") || 18),
      freight: Number(this.getAttribute("freight") || 35),
      insurance: Number(this.getAttribute("insurance") || 0),
      currency: this.getAttribute("currency") || "USD",
    });

    if (!quote.ok) {
      this.shadowRoot.textContent = `DutyClear quote unavailable: ${quote.reason}`;
      return;
    }

    const b = quote.breakdown;
    const s = quote.shipment;
    const root = document.createElement("div");
    root.style.cssText = "font:13px/1.45 ui-sans-serif,system-ui,sans-serif;background:#faf8f3;border:1px solid #d5cfc1;border-left:4px solid #0f4c5c;border-radius:6px;padding:12px 14px;color:#111827;max-width:460px;";

    const head = document.createElement("div");
    head.style.cssText = "display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:6px 8px;margin-bottom:6px;";
    const title = document.createElement("strong");
    title.textContent = `DutyClear · HS ${s.hs} (${s.origin} → ${s.destination})`;
    const badge = document.createElement("span");
    badge.style.cssText = "font:600 11px/1 ui-monospace,monospace;padding:3px 6px;border-radius:4px;background:#e6f0f2;color:#0f4c5c;";
    badge.textContent = quote.deMinimis.status.replaceAll("_", " ");
    head.append(title, badge);

    const grid = document.createElement("div");
    grid.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0;";
    const cells = [
      ["Landed Total", b.landedTotalFormatted],
      ["Landed / Unit", b.landedUnitFormatted],
      ["Duty + Tax + Fees", `${b.effectiveDutyTaxFeesPctOfFob}% of FOB`],
    ];
    for (const [label, val] of cells) {
      const box = document.createElement("div");
      const k = document.createElement("div");
      k.style.cssText = "font-size:11px;color:#57534e;";
      k.textContent = label;
      const v = document.createElement("div");
      v.style.cssText = "font:700 14px/1.3 ui-monospace,monospace;color:#0f4c5c;";
      v.textContent = val;
      box.append(k, v);
      grid.append(box);
    }

    const foot = document.createElement("div");
    foot.style.cssText = "font-size:11px;color:#57534e;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px 8px;border-top:1px solid #e7e2d7;padding-top:6px;";
    const detail = document.createElement("span");
    detail.textContent = `Duty ${b.totalDutyFormatted} · Tax ${b.importTaxFormatted} · Fees ${b.brokerageAndMpfFormatted}`;
    const link = document.createElement("a");
    link.href = "https://houzhongyu.github.io/dutyclear/";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.style.cssText = "color:#0f4c5c;font-weight:600;text-decoration:none;";
    link.textContent = "Open desk ↗";
    foot.append(detail, link);

    root.append(head, grid, foot);
    this.shadowRoot.replaceChildren(root);
  }
}

if (typeof customElements !== "undefined" && !customElements.get("dutyclear-quote")) {
  customElements.define("dutyclear-quote", DutyClearQuoteElement);
}

export { DutyClearQuoteElement };
