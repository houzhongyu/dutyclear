# DutyClear — Cross-Border Landed-Cost & Customs Clearance Desk

**Open Agentic Web MVP Profile 0.3** · MIT License · Live site: `https://houzhongyu.github.io/dutyclear/`  
**Published Network URL:** `https://houzhongyu.github.io/dutyclear/dutyclear_desk`

DutyClear helps cross-border merchants, indie hardware makers, and small importers compute deterministic 2026 import duties, Section 301 / reciprocal surcharges, de minimis eligibility, VAT/GST compounding, and unit margins across **US, EU, UK, JP, CA, and AU** directly in the browser — with **zero API key required** for the live workbench and **BYOK (Mozilla Otari, OpenRouter, OpenAI, Gemini, Anthropic, Groq)** for the two-agent assistant.

## Why Open Agentic Web?

1. **Deterministic code computes; models explain:** All HS-6 schedules (`24` headings across 8 sectors), de minimis carve-outs, VAT-on-(CIF+Duty) formulas, and ECB FX conversions live in pure ESM (`lib/dutyclear-engine.js`).
2. **Privacy by architecture (`sly_data`):** Supplier names and internal SKUs stay in browser memory (`sly_data` deny-by-default) and are stripped before reaching models, peer sites, or SHA-256 clearance digests.
3. **Separate-permissions two-agent network:** `dutyclear_advisor` handles reads, reversible workbench edits, and peer consultations; `clearance_sealer` exclusively owns the irreversible `seal_clearance_dossier` action (version- and total-checked behind an explicit visitor confirmation dialog).
4. **Tamper-evident Web Crypto SHA-256 receipts:** Visitors seal finalized quotes into canonical JSON receipts and can verify 1-byte tamper detection in-browser.
5. **Reusable community artifacts:** Ships `lib/dutyclear-engine.js` (zero-dependency ESM), `<dutyclear-quote>` (2-line drop-in Web Component), an A2A Agent Card (`/.well-known/agent-card.json`), and a public Action Bridge sharing 4 stateless read-only actions (`callerOrigins: ["*"]`).

## Linked Peer Sites

DutyClear keeps `peer_policy.mode = "closed"` and explicitly allows two live, independently hosted Open Agentic Websites:

- **Recalled?** (`https://chen931222.github.io/recalled/recall_check`) — checks baby gear, strollers, cribs, and children's toys against 3,339 official U.S. CPSC and Health Canada recall notices before importing.
- **Lingo Bridge** (`https://lingo-bridge-271272218381.us-central1.run.app/lingo_bridge`) — translates and localizes generic customs product descriptions or shipping notes across 8 languages.

Before any peer origin is contacted, the browser displays a **Consent Card** showing the destination host and the first 140 characters of the request. **Always allow** skips the card for that host until page reload. Requests carry only generic product descriptions or text — never supplier names, SKUs, personal details, or invoice prices. Peer networks run locally in the visitor's browser on the visitor's active LLM router and key; the peer site never receives the visitor's key.

## Calling DutyClear From Another Agent Site

Other Open Agentic Websites can invoke `https://houzhongyu.github.io/dutyclear/dutyclear_desk`. Its action bridge (`bridge/action-bridge.html` + `bridge/bridge-actions.js`) shares four stateless public read actions with every origin (`callerOrigins: ["*"]`):

- `get_desk_state` — public corridors, de minimis rules, ECB FX snapshot, and HS catalog
- `lookup_hs_schedule` — search 24 verified HS-6 headings with statutory citations
- `compute_landed_cost` — exact deterministic landed-cost and margin breakdown
- `compare_corridors` — 6-corridor landed-cost comparison sorted cheapest first

## Embed `<dutyclear-quote>` in Two Lines

```html
<script type="module" src="https://houzhongyu.github.io/dutyclear/components/dutyclear-quote.js"></script>
<dutyclear-quote hs="8518.30" origin="CN" dest="US" qty="25" unit-cost="16.5" freight="58" currency="USD"></dutyclear-quote>
```

## Build, Serve, and Verify Locally

```bash
# 1. Build and validate the portable network bundle + bridge + discovery files
node ../spec-repo/skills/agentify-website/scripts/build_network.mjs dutyclear_desk.hocon --manifest agent-manifest.json
node ../spec-repo/skills/agentify-website/scripts/build_network.mjs dutyclear_desk.hocon --manifest agent-manifest.json --check

# 2. Run automated unit & runtime integration tests
node --test "tests/*.test.mjs"

# 3. Serve locally with CORS headers
node ../spec-repo/skills/agentify-website/scripts/serve_site.mjs . --port 8080

# 4. Run the official Open Agentic Web Stage-1 conformance suite
node ../spec-repo/conformance/check_site.mjs http://127.0.0.1:8080/ --local-site --scripted-only
```

Note on data flow: the manual workbench calculates locally in your browser (with optional live ECB FX fetch from `api.frankfurter.app`). When you chat with the assistant, your messages and the page data it reads are sent to the LLM provider you configure in **AI model settings**. On `localhost`/`127.0.0.1`, remove your saved key under **Advanced settings -> Delete setup** and close the tab when finished.
