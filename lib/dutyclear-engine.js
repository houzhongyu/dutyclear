// Pure-ESM deterministic cross-border landed-cost, HS-6 tariff schedule, de minimis,
// ECB FX normalization, and Web Crypto SHA-256 clearance dossier engine (MIT License).
// Zero external dependencies; runs identically in browsers and Node.js 22+.

export const SNAPSHOT_FX = Object.freeze({
  base: "USD",
  date: "2026-12-18",
  source: "European Central Bank reference snapshot via Frankfurter",
  rates: Object.freeze({
    USD: 1.0,
    EUR: 0.93423,
    GBP: 0.78146,
    JPY: 161.5,
    CAD: 1.4437,
    AUD: 1.546,
    CNY: 6.7038,
  }),
});

export const ORIGINS = Object.freeze([
  { code: "CN", name: "China", region: "East Asia" },
  { code: "VN", name: "Vietnam", region: "Southeast Asia" },
  { code: "TW", name: "Taiwan", region: "East Asia" },
  { code: "JP", name: "Japan", region: "East Asia" },
  { code: "DE", name: "Germany", region: "European Union" },
  { code: "MX", name: "Mexico", region: "North America (USMCA/CUSMA)" },
  { code: "IN", name: "India", region: "South Asia" },
  { code: "US", name: "United States", region: "North America" },
]);

export const CORRIDORS = Object.freeze({
  US: {
    code: "US",
    name: "United States",
    currency: "USD",
    symbol: "$",
    authority: "U.S. International Trade Commission (USITC HTS 2026) & CBP",
    authorityUrl: "https://hts.usitc.gov/",
    dutyDeMinimisLocal: 800,
    taxDeMinimisLocal: 800,
    cnDeMinimisExcluded: true,
    taxName: "Federal Sales/VAT (0%; state sales tax at retail)",
    standardTaxRate: 0.0,
    reducedTaxRate: 0.0,
    valuationBasis: "FOB",
    taxIncludesDuty: false,
    mpfRate: 0.003464,
    mpfMinUsd: 32.71,
    mpfMaxUsd: 634.62,
    brokerageFormalUsd: 28.0,
    brokerageInformalUsd: 12.0,
    formalThresholdUsd: 2500,
    ruleNote: "US CBP assesses duty on FOB customs value. Standard Section 321 de minimis is $800/day, but CN-origin goods subject to Section 301 / IEEPA surcharges are modeled as ineligible for duty-free de minimis entry.",
  },
  EU: {
    code: "EU",
    name: "European Union (DE reference VAT)",
    currency: "EUR",
    symbol: "€",
    authority: "European Commission TARIC & EU VAT Directive (IOSS)",
    authorityUrl: "https://ec.europa.eu/taxation_customs/dds2/taric/taric_consultation.jsp",
    dutyDeMinimisLocal: 150,
    taxDeMinimisLocal: 0,
    cnDeMinimisExcluded: false,
    taxName: "Import VAT (19% DE standard / 7% reduced books)",
    standardTaxRate: 0.19,
    reducedTaxRate: 0.07,
    valuationBasis: "CIF",
    taxIncludesDuty: true,
    mpfRate: 0,
    mpfMinUsd: 0,
    mpfMaxUsd: 0,
    brokerageFormalUsd: 22.0,
    brokerageInformalUsd: 8.5,
    formalThresholdUsd: 1000,
    ruleNote: "EU customs duty is exempt on consignments with intrinsic value <= EUR 150, while Import VAT applies from EUR 0.01 on (CIF + Duty). Intra-EU origin shipments (e.g. DE->EU) incur 0% customs duty.",
  },
  UK: {
    code: "UK",
    name: "United Kingdom",
    currency: "GBP",
    symbol: "£",
    authority: "UK Global Tariff (GOV.UK Trade Tariff) & HMRC",
    authorityUrl: "https://www.trade-tariff.service.gov.uk/",
    dutyDeMinimisLocal: 135,
    taxDeMinimisLocal: 0,
    cnDeMinimisExcluded: false,
    taxName: "UK Import VAT (20% standard / 0% books)",
    standardTaxRate: 0.2,
    reducedTaxRate: 0.0,
    valuationBasis: "CIF",
    taxIncludesDuty: true,
    mpfRate: 0,
    mpfMinUsd: 0,
    mpfMaxUsd: 0,
    brokerageFormalUsd: 20.0,
    brokerageInformalUsd: 10.0,
    formalThresholdUsd: 1000,
    ruleNote: "UK customs duty is waived on consignments with intrinsic value <= GBP 135 (VAT collected at point of sale); above GBP 135, customs duty applies on CIF and 20% VAT applies on (CIF + Duty).",
  },
  JP: {
    code: "JP",
    name: "Japan",
    currency: "JPY",
    symbol: "¥",
    authority: "Japan Customs Tariff Schedule (MOF)",
    authorityUrl: "https://www.customs.go.jp/english/tariff/",
    dutyDeMinimisLocal: 10000,
    taxDeMinimisLocal: 10000,
    cnDeMinimisExcluded: false,
    taxName: "Japan Consumption Tax (10%)",
    standardTaxRate: 0.1,
    reducedTaxRate: 0.1,
    valuationBasis: "CIF",
    taxIncludesDuty: true,
    mpfRate: 0,
    mpfMinUsd: 0,
    mpfMaxUsd: 0,
    brokerageFormalUsd: 18.0,
    brokerageInformalUsd: 7.0,
    formalThresholdUsd: 1500,
    ruleNote: "Japan exempts both customs duty and 10% consumption tax on commercial consignments with customs value <= JPY 10,000 (excluding leather goods/knitwear carve-outs noted per HS heading).",
  },
  CA: {
    code: "CA",
    name: "Canada (ON HST / Federal GST base)",
    currency: "CAD",
    symbol: "CA$",
    authority: "CBSA Customs Tariff & CUSMA Courier Imports Remission",
    authorityUrl: "https://www.cbsa-asfc.gc.ca/trade-commerce/tariff-tarif/menu-eng.html",
    dutyDeMinimisLocal: 20,
    taxDeMinimisLocal: 20,
    cusmaDutyDeMinimisLocal: 150,
    cusmaTaxDeMinimisLocal: 40,
    cnDeMinimisExcluded: false,
    taxName: "Federal GST (5% baseline; provincial HST/PST varies)",
    standardTaxRate: 0.05,
    reducedTaxRate: 0.05,
    valuationBasis: "FOB",
    taxIncludesDuty: true,
    mpfRate: 0,
    mpfMinUsd: 0,
    mpfMaxUsd: 0,
    brokerageFormalUsd: 24.0,
    brokerageInformalUsd: 11.0,
    formalThresholdUsd: 2200,
    ruleNote: "Canada general courier de minimis is CAD 20; US/MX-origin courier shipments qualify under CUSMA for CAD 40 tax-free and CAD 150 duty-free thresholds. Duty is assessed on FOB value.",
  },
  AU: {
    code: "AU",
    name: "Australia",
    currency: "AUD",
    symbol: "A$",
    authority: "Australian Border Force (ABF Working Tariff) & ATO GST",
    authorityUrl: "https://www.abf.gov.au/importing-exporting-and-manufacturing/tariff-classification",
    dutyDeMinimisLocal: 1000,
    taxDeMinimisLocal: 0,
    cnDeMinimisExcluded: false,
    taxName: "Australia GST (10% on CIF + Duty)",
    standardTaxRate: 0.1,
    reducedTaxRate: 0.1,
    valuationBasis: "FOB",
    taxIncludesDuty: true,
    mpfRate: 0,
    mpfMinUsd: 0,
    mpfMaxUsd: 0,
    brokerageFormalUsd: 62.0,
    brokerageInformalUsd: 0.0,
    formalThresholdUsd: 650,
    ruleNote: "Australia waives customs duty and Import Processing Charge on shipments <= AUD 1,000, while 10% GST applies on low-value imported goods and full formal entries (> AUD 1,000 incur ABF IPC + duty on FOB).",
  },
});

export const HS_CATALOG = Object.freeze([
  {
    hs: "8518.30",
    name: "Bluetooth Earbuds & Headphones",
    sector: "Electronics",
    keywords: ["earbuds", "headphones", "audio", "headset", "bluetooth", "tws"],
    mfn: { US: 0.0, EU: 0.0, UK: 0.0, JP: 0.0, CA: 0.0, AU: 0.0 },
    usCnSurcharge: 0.275,
    reducedTax: false,
    recallWatch: false,
    citation: "USITC HTS 8518.30.20 (ITA duty-free MFN; CN Section 301 List 4A + IEEPA surcharge)",
  },
  {
    hs: "8471.60",
    name: "Mechanical Keyboards & Input Peripherals",
    sector: "Electronics",
    keywords: ["keyboard", "mouse", "peripheral", "usb", "gaming", "input"],
    mfn: { US: 0.0, EU: 0.0, UK: 0.0, JP: 0.0, CA: 0.0, AU: 0.0 },
    usCnSurcharge: 0.20,
    reducedTax: false,
    recallWatch: false,
    citation: "USITC HTS 8471.60.20 / EU TARIC 8471 60 60 (WTO ITA 0% MFN)",
  },
  {
    hs: "8507.60",
    name: "Lithium-Ion Power Banks & Battery Packs",
    sector: "Electronics",
    keywords: ["battery", "powerbank", "lithium", "charger", "portable", "cells"],
    mfn: { US: 0.034, EU: 0.027, UK: 0.02, JP: 0.0, CA: 0.0, AU: 0.05 },
    usCnSurcharge: 0.45,
    reducedTax: false,
    recallWatch: true,
    citation: "USITC HTS 8507.60.00 (Section 301 25% + IEEPA; UN38.3 hazmat & CPSC thermal-recall watch)",
  },
  {
    hs: "8525.89",
    name: "Digital Action & Web Cameras",
    sector: "Electronics",
    keywords: ["camera", "webcam", "video", "gopro", "sensor", "streaming"],
    mfn: { US: 0.0, EU: 0.0, UK: 0.0, JP: 0.0, CA: 0.0, AU: 0.0 },
    usCnSurcharge: 0.20,
    reducedTax: false,
    recallWatch: false,
    citation: "USITC HTS 8525.89.40 / EU TARIC 8525 89 00 (ITA 0% MFN)",
  },
  {
    hs: "8715.00",
    name: "Baby Strollers & Carriages",
    sector: "Baby & Kids",
    keywords: ["stroller", "buggy", "pram", "baby", "infant", "carriage"],
    mfn: { US: 0.044, EU: 0.027, UK: 0.02, JP: 0.0, CA: 0.08, AU: 0.05 },
    usCnSurcharge: 0.20,
    reducedTax: false,
    recallWatch: true,
    citation: "USITC HTS 8715.00.00 (ASTM F833 / CPSC mandatory recall check recommended via Recalled?)",
  },
  {
    hs: "9403.50",
    name: "Wooden Cribs & Nursery Furniture",
    sector: "Baby & Kids",
    keywords: ["crib", "bassinet", "nursery", "furniture", "wood", "baby"],
    mfn: { US: 0.0, EU: 0.0, UK: 0.0, JP: 0.0, CA: 0.095, AU: 0.05 },
    usCnSurcharge: 0.45,
    reducedTax: false,
    recallWatch: true,
    citation: "USITC HTS 9403.50.90 (Section 301 List 3 25% + IEEPA; CPSC infant sleep safety watch)",
  },
  {
    hs: "9503.00",
    name: "Children's Toys, Building Blocks & Plush",
    sector: "Baby & Kids",
    keywords: ["toy", "plush", "lego", "blocks", "kids", "doll", "puzzle"],
    mfn: { US: 0.0, EU: 0.047, UK: 0.04, JP: 0.039, CA: 0.0, AU: 0.05 },
    usCnSurcharge: 0.20,
    reducedTax: false,
    recallWatch: true,
    citation: "USITC HTS 9503.00.00 / EU TARIC 9503 00 (EN 71 / CPSIA small-parts recall watch)",
  },
  {
    hs: "6110.20",
    name: "Cotton Hoodies, Sweatshirts & Pullovers",
    sector: "Apparel",
    keywords: ["hoodie", "sweatshirt", "cotton", "sweater", "pullover", "apparel", "clothing"],
    mfn: { US: 0.165, EU: 0.12, UK: 0.12, JP: 0.109, CA: 0.18, AU: 0.05 },
    usCnSurcharge: 0.275,
    reducedTax: false,
    recallWatch: false,
    citation: "USITC HTS 6110.20.20 (16.5% MFN; Japan knitwear excluded from JPY 10k exemption)",
  },
  {
    hs: "6109.10",
    name: "Cotton T-Shirts & Knit Tops",
    sector: "Apparel",
    keywords: ["tshirt", "t-shirt", "shirt", "tee", "cotton", "apparel"],
    mfn: { US: 0.165, EU: 0.12, UK: 0.12, JP: 0.074, CA: 0.18, AU: 0.05 },
    usCnSurcharge: 0.275,
    reducedTax: false,
    recallWatch: false,
    citation: "USITC HTS 6109.10.00 / EU TARIC 6109 10 00 (12% EU/UK MFN)",
  },
  {
    hs: "6404.11",
    name: "Athletic & Running Footwear (Textile Upper)",
    sector: "Footwear",
    keywords: ["shoes", "sneakers", "footwear", "running", "athletic", "trainers"],
    mfn: { US: 0.20, EU: 0.169, UK: 0.16, JP: 0.08, CA: 0.18, AU: 0.05 },
    usCnSurcharge: 0.275,
    reducedTax: false,
    recallWatch: false,
    citation: "USITC HTS 6404.11.90 (20% MFN) / EU TARIC 6404 11 00 (16.9% MFN)",
  },
  {
    hs: "4202.92",
    name: "Nylon Backpacks & Travel Bags",
    sector: "Accessories",
    keywords: ["backpack", "bag", "luggage", "tote", "travel", "pouch"],
    mfn: { US: 0.176, EU: 0.027, UK: 0.02, JP: 0.08, CA: 0.11, AU: 0.05 },
    usCnSurcharge: 0.45,
    reducedTax: false,
    recallWatch: false,
    citation: "USITC HTS 4202.92.31 (17.6% MFN + Section 301 List 3 25% + IEEPA for CN origin)",
  },
  {
    hs: "6912.00",
    name: "Ceramic Coffee Mugs & Stoneware Tableware",
    sector: "Home & Kitchen",
    keywords: ["mug", "ceramic", "cup", "pottery", "tableware", "kitchen", "bowl"],
    mfn: { US: 0.098, EU: 0.09, UK: 0.08, JP: 0.0, CA: 0.07, AU: 0.05 },
    usCnSurcharge: 0.275,
    reducedTax: false,
    recallWatch: false,
    citation: "USITC HTS 6912.00.44 / EU TARIC 6912 00 23 (9% EU MFN; JP 0% MFN)",
  },
  {
    hs: "7323.93",
    name: "Stainless Steel Insulated Bottles & Cookware",
    sector: "Home & Kitchen",
    keywords: ["bottle", "thermos", "tumbler", "stainless", "cookware", "flask", "steel"],
    mfn: { US: 0.02, EU: 0.032, UK: 0.02, JP: 0.0, CA: 0.065, AU: 0.05 },
    usCnSurcharge: 0.45,
    reducedTax: false,
    recallWatch: false,
    citation: "USITC HTS 7323.93.00 / EU TARIC 7323 93 00",
  },
  {
    hs: "8516.71",
    name: "Electric Coffee Makers & Espresso Machines",
    sector: "Home & Kitchen",
    keywords: ["coffee", "espresso", "kettle", "appliance", "brew", "kitchen"],
    mfn: { US: 0.037, EU: 0.027, UK: 0.02, JP: 0.0, CA: 0.09, AU: 0.05 },
    usCnSurcharge: 0.275,
    reducedTax: false,
    recallWatch: true,
    citation: "USITC HTS 8516.71.00 (electrical safety & CPSC recall screening advised)",
  },
  {
    hs: "3304.99",
    name: "Skincare Serums, Moisturizers & Cosmetics",
    sector: "Beauty & Care",
    keywords: ["skincare", "serum", "cream", "cosmetics", "beauty", "lotion"],
    mfn: { US: 0.0, EU: 0.0, UK: 0.0, JP: 0.0, CA: 0.065, AU: 0.05 },
    usCnSurcharge: 0.45,
    reducedTax: false,
    recallWatch: false,
    citation: "USITC HTS 3304.99.50 (0% MFN; FDA MoCRA / EU CPNP cosmetic notification required)",
  },
  {
    hs: "9004.10",
    name: "Polarized Sunglasses & Eyewear",
    sector: "Accessories",
    keywords: ["sunglasses", "glasses", "eyewear", "frames", "polarized"],
    mfn: { US: 0.02, EU: 0.029, UK: 0.02, JP: 0.053, CA: 0.05, AU: 0.05 },
    usCnSurcharge: 0.275,
    reducedTax: false,
    recallWatch: false,
    citation: "USITC HTS 9004.10.00 / EU TARIC 9004 10 91",
  },
  {
    hs: "9102.11",
    name: "Quartz Wristwatches (Non-Precious Case)",
    sector: "Accessories",
    keywords: ["watch", "wristwatch", "timepiece", "quartz"],
    mfn: { US: 0.042, EU: 0.045, UK: 0.04, JP: 0.0, CA: 0.05, AU: 0.05 },
    usCnSurcharge: 0.275,
    reducedTax: false,
    recallWatch: false,
    citation: "USITC HTS 9102.11.25 / EU TARIC 9102 11 00 (4.5% MFN)",
  },
  {
    hs: "8205.59",
    name: "Precision Hand Tools & Driver Kits",
    sector: "Hardware & Tools",
    keywords: ["tools", "screwdriver", "wrench", "hardware", "repair", "kit"],
    mfn: { US: 0.037, EU: 0.027, UK: 0.02, JP: 0.0, CA: 0.065, AU: 0.05 },
    usCnSurcharge: 0.45,
    reducedTax: false,
    recallWatch: false,
    citation: "USITC HTS 8205.59.55 (Section 301 List 3 25% + IEEPA for CN origin)",
  },
  {
    hs: "8541.43",
    name: "Portable Solar Panels & Photovoltaic Modules",
    sector: "Hardware & Tools",
    keywords: ["solar", "panel", "photovoltaic", "camping", "energy", "charger"],
    mfn: { US: 0.0, EU: 0.0, UK: 0.0, JP: 0.0, CA: 0.0, AU: 0.0 },
    usCnSurcharge: 0.70,
    reducedTax: false,
    recallWatch: false,
    citation: "USITC HTS 8541.43.00 (US Section 301 solar 50% + IEEPA surcharge for CN origin)",
  },
  {
    hs: "9506.91",
    name: "Home Fitness & Resistance Training Gear",
    sector: "Sports & Outdoors",
    keywords: ["fitness", "gym", "dumbbell", "yoga", "resistance", "exercise", "sports"],
    mfn: { US: 0.046, EU: 0.027, UK: 0.02, JP: 0.0, CA: 0.065, AU: 0.05 },
    usCnSurcharge: 0.275,
    reducedTax: false,
    recallWatch: true,
    citation: "USITC HTS 9506.91.00 / EU TARIC 9506 91 90",
  },
  {
    hs: "8712.00",
    name: "Bicycles & Commuter Frames (Non-Motorized)",
    sector: "Sports & Outdoors",
    keywords: ["bicycle", "bike", "cycling", "frame", "commuter"],
    mfn: { US: 0.11, EU: 0.14, UK: 0.14, JP: 0.0, CA: 0.13, AU: 0.05 },
    usCnSurcharge: 0.45,
    reducedTax: false,
    recallWatch: true,
    citation: "USITC HTS 8712.00.25 (11% MFN + Section 301) / EU TARIC 8712 00 30 (14% MFN)",
  },
  {
    hs: "4901.99",
    name: "Printed Books, Zines & Technical Manuals",
    sector: "Books & Media",
    keywords: ["book", "books", "manual", "zine", "print", "publication"],
    mfn: { US: 0.0, EU: 0.0, UK: 0.0, JP: 0.0, CA: 0.0, AU: 0.0 },
    usCnSurcharge: 0.0,
    reducedTax: true,
    recallWatch: false,
    citation: "Florence Agreement / USITC HTS 4901.99.00 (0% MFN globally; 7% DE / 0% UK VAT)",
  },
  {
    hs: "3926.90",
    name: "Silicone Cases & Molded Plastic Organizers",
    sector: "Accessories",
    keywords: ["case", "silicone", "plastic", "organizer", "phone case", "holder"],
    mfn: { US: 0.053, EU: 0.065, UK: 0.06, JP: 0.039, CA: 0.065, AU: 0.05 },
    usCnSurcharge: 0.275,
    reducedTax: false,
    recallWatch: false,
    citation: "USITC HTS 3926.90.99 / EU TARIC 3926 90 97",
  },
  {
    hs: "8504.40",
    name: "GaN USB-C Power Adapters & Inverters",
    sector: "Electronics",
    keywords: ["adapter", "charger", "gan", "usbc", "usb-c", "power supply"],
    mfn: { US: 0.0, EU: 0.0, UK: 0.0, JP: 0.0, CA: 0.0, AU: 0.0 },
    usCnSurcharge: 0.45,
    reducedTax: false,
    recallWatch: true,
    citation: "USITC HTS 8504.40.95 (Section 301 List 3 25% + IEEPA for CN origin; UL/CE safety watch)",
  },
]);

export const PRESET_SCENARIOS = Object.freeze([
  {
    id: "earbuds-cn-us",
    label: "Bluetooth Earbuds · CN → US",
    hs: "8518.30",
    origin: "CN",
    destination: "US",
    quantity: 25,
    unitCost: 16.5,
    freight: 58.0,
    insurance: 6.5,
    currency: "USD",
    retailPrice: 49.0,
    productNote: "Wireless Bluetooth ANC earbuds, USB-C charging case",
  },
  {
    id: "stroller-cn-ca",
    label: "Baby Stroller · CN → CA",
    hs: "8715.00",
    origin: "CN",
    destination: "CA",
    quantity: 4,
    unitCost: 92.0,
    freight: 85.0,
    insurance: 12.0,
    currency: "USD",
    retailPrice: 239.0,
    productNote: "Compact foldable travel baby stroller, aluminum frame",
  },
  {
    id: "mugs-jp-eu",
    label: "Ceramic Mugs · JP → EU",
    hs: "6912.00",
    origin: "JP",
    destination: "EU",
    quantity: 12,
    unitCost: 9.5,
    freight: 28.0,
    insurance: 3.0,
    currency: "EUR",
    retailPrice: 28.0,
    productNote: "Hand-glazed stoneware ceramic coffee mugs, 320ml",
  },
  {
    id: "keyboard-tw-uk",
    label: "Mechanical Keyboard · TW → UK",
    hs: "8471.60",
    origin: "TW",
    destination: "UK",
    quantity: 10,
    unitCost: 44.0,
    freight: 42.0,
    insurance: 8.0,
    currency: "GBP",
    retailPrice: 119.0,
    productNote: "75% hot-swappable anodized aluminum mechanical keyboard",
  },
  {
    id: "hoodie-vn-au",
    label: "Cotton Hoodies · VN → AU",
    hs: "6110.20",
    origin: "VN",
    destination: "AU",
    quantity: 18,
    unitCost: 22.0,
    freight: 64.0,
    insurance: 9.0,
    currency: "AUD",
    retailPrice: 78.0,
    productNote: "420gsm organic cotton fleece pullover hoodies",
  },
]);

export function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

export function formatMoney(amount, currency = "USD") {
  const sym = { USD: "$", EUR: "€", GBP: "£", JPY: "¥", CAD: "CA$", AUD: "A$", CNY: "¥" }[currency] || `${currency} `;
  const digits = currency === "JPY" ? 0 : 2;
  const fixed = Number(amount || 0).toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  return `${sym}${fixed}`;
}

export function normalizeHs(hs) {
  const digits = String(hs || "").replace(/[^0-9]/g, "");
  if (digits.length >= 6) return `${digits.slice(0, 4)}.${digits.slice(4, 6)}`;
  return String(hs || "").trim();
}

export function getHsEntry(hs) {
  const norm = normalizeHs(hs);
  return HS_CATALOG.find((item) => item.hs === norm) || null;
}

export function lookupHsSchedule(query = "", destination = null) {
  const q = String(query || "").trim().toLowerCase();
  const dest = destination ? String(destination).toUpperCase() : null;
  if (dest && !CORRIDORS[dest]) {
    return {
      ok: false,
      reason: `Unsupported destination "${destination}". Choose one of: ${Object.keys(CORRIDORS).join(", ")}.`,
      field: "destination",
    };
  }
  const scored = HS_CATALOG.map((item) => {
    let score = 0;
    if (!q) score = 1;
    else {
      if (item.hs.toLowerCase().includes(q) || item.hs.replace(".", "").includes(q.replace(".", ""))) score += 10;
      if (item.name.toLowerCase().includes(q)) score += 6;
      if (item.sector.toLowerCase().includes(q)) score += 4;
      for (const kw of item.keywords) {
        if (q.includes(kw) || kw.includes(q)) score += 5;
      }
      for (const tok of q.split(/[\s,/-]+/).filter((t) => t.length >= 2)) {
        if (item.name.toLowerCase().includes(tok)) score += 3;
        if (item.sector.toLowerCase().includes(tok)) score += 2;
        if (item.keywords.some((kw) => kw.includes(tok))) score += 3;
      }
    }
    return { item, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.item.hs.localeCompare(b.item.hs));

  const matches = scored.slice(0, 8).map(({ item }) => ({
    hs: item.hs,
    name: item.name,
    sector: item.sector,
    recallWatch: item.recallWatch,
    citation: item.citation,
    mfnRate: dest ? item.mfn[dest] : item.mfn,
    mfnRatePercent: dest ? `${round2(item.mfn[dest] * 100)}%` : undefined,
    usChinaSurchargePercent: `${round2(item.usCnSurcharge * 100)}%`,
    destinationDeMinimis: dest
      ? `${formatMoney(CORRIDORS[dest].dutyDeMinimisLocal, CORRIDORS[dest].currency)} duty / ${formatMoney(CORRIDORS[dest].taxDeMinimisLocal, CORRIDORS[dest].currency)} tax`
      : undefined,
  }));

  return {
    ok: true,
    query: query || "(all headings)",
    destination: dest || "ALL",
    count: matches.length,
    matches,
  };
}

export function convertCurrency(amount, from, to, fx = SNAPSHOT_FX) {
  const rates = fx?.rates || SNAPSHOT_FX.rates;
  const rFrom = rates[from];
  const rTo = rates[to];
  if (!rFrom || !rTo) {
    throw new Error(`Unsupported currency conversion ${from} -> ${to}`);
  }
  const usd = Number(amount) / rFrom;
  return usd * rTo;
}

export function validateShipmentInput(input) {
  const hsEntry = getHsEntry(input.hs);
  if (!hsEntry) {
    return {
      ok: false,
      field: "hs",
      reason: `HS code "${input.hs}" is not in DutyClear's 24-heading verified schedule. Call lookup_hs_schedule first to pick a supported HS-6 code.`,
    };
  }
  const origin = String(input.origin || "").toUpperCase();
  if (!ORIGINS.some((o) => o.code === origin)) {
    return {
      ok: false,
      field: "origin",
      reason: `Unsupported origin "${input.origin}". Supported origins: ${ORIGINS.map((o) => o.code).join(", ")}.`,
    };
  }
  const destination = String(input.destination || "").toUpperCase();
  const corridor = CORRIDORS[destination];
  if (!corridor) {
    return {
      ok: false,
      field: "destination",
      reason: `Unsupported destination "${input.destination}". Supported corridors: ${Object.keys(CORRIDORS).join(", ")}.`,
    };
  }
  const currency = String(input.currency || "USD").toUpperCase();
  if (!SNAPSHOT_FX.rates[currency]) {
    return {
      ok: false,
      field: "currency",
      reason: `Unsupported currency "${input.currency}". Supported currencies: ${Object.keys(SNAPSHOT_FX.rates).join(", ")}.`,
    };
  }
  const quantity = Number(input.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100000) {
    return { ok: false, field: "quantity", reason: "Quantity must be a whole number between 1 and 100,000." };
  }
  const unitCost = Number(input.unitCost);
  if (!Number.isFinite(unitCost) || unitCost <= 0 || unitCost > 1000000) {
    return { ok: false, field: "unitCost", reason: "Unit FOB cost must be greater than 0 and at most 1,000,000." };
  }
  const freight = Number(input.freight ?? 0);
  if (!Number.isFinite(freight) || freight < 0 || freight > 1000000) {
    return { ok: false, field: "freight", reason: "Freight must be between 0 and 1,000,000." };
  }
  const insurance = Number(input.insurance ?? 0);
  if (!Number.isFinite(insurance) || insurance < 0 || insurance > 1000000) {
    return { ok: false, field: "insurance", reason: "Insurance must be between 0 and 1,000,000." };
  }
  const retailPrice = input.retailPrice === undefined || input.retailPrice === null || input.retailPrice === ""
    ? null
    : Number(input.retailPrice);
  if (retailPrice !== null && (!Number.isFinite(retailPrice) || retailPrice <= 0 || retailPrice > 10000000)) {
    return { ok: false, field: "retailPrice", reason: "Retail price per unit must be greater than 0." };
  }
  return {
    ok: true,
    normalized: {
      hs: hsEntry.hs,
      hsEntry,
      origin,
      destination,
      corridor,
      currency,
      quantity,
      unitCost,
      freight,
      insurance,
      retailPrice,
      productNote: String(input.productNote || "").trim().slice(0, 140),
    },
  };
}

export function computeLandedCost(input, fx = SNAPSHOT_FX) {
  const checked = validateShipmentInput(input);
  if (!checked.ok) return checked;

  const { hsEntry, origin, destination, corridor, currency, quantity, unitCost, freight, insurance, retailPrice, productNote } = checked.normalized;
  const fobInput = round2(unitCost * quantity);
  const cifInput = round2(fobInput + freight + insurance);
  const fobUsd = convertCurrency(fobInput, currency, "USD", fx);
  const cifUsd = convertCurrency(cifInput, currency, "USD", fx);
  const fobDest = convertCurrency(fobInput, currency, corridor.currency, fx);
  const cifDest = convertCurrency(cifInput, currency, corridor.currency, fx);

  // Intra-EU / domestic preference handling
  const isDomestic = origin === destination || (origin === "DE" && destination === "EU");
  const isCusma = destination === "CA" && (origin === "US" || origin === "MX");
  const isUsMca = destination === "US" && origin === "MX";

  const dutyDeMinimisLocal = isCusma ? corridor.cusmaDutyDeMinimisLocal : corridor.dutyDeMinimisLocal;
  const taxDeMinimisLocal = isCusma ? corridor.cusmaTaxDeMinimisLocal : corridor.taxDeMinimisLocal;

  // De minimis tests on intrinsic (FOB) or customs value in destination currency
  const jpKnitCarveOut = destination === "JP" && (hsEntry.hs === "6110.20" || hsEntry.hs === "6109.10" || hsEntry.hs === "6404.11");
  const usCnBlocked = destination === "US" && origin === "CN" && corridor.cnDeMinimisExcluded && hsEntry.usCnSurcharge > 0;
  const dutyBasisDest = corridor.valuationBasis === "FOB" ? fobDest : cifDest;
  const dutyBasisInput = corridor.valuationBasis === "FOB" ? fobInput : cifInput;

  const dutyExemptByDeMinimis = !isDomestic && !usCnBlocked && !jpKnitCarveOut && dutyDeMinimisLocal > 0 && fobDest <= dutyDeMinimisLocal;
  const taxExemptByDeMinimis = !isDomestic && !usCnBlocked && !jpKnitCarveOut && taxDeMinimisLocal > 0 && fobDest <= taxDeMinimisLocal;

  const baseMfnRate = (isDomestic || isUsMca) ? 0 : (hsEntry.mfn[destination] ?? 0);
  const surchargeRate = (destination === "US" && origin === "CN") ? hsEntry.usCnSurcharge : 0;
  const effectiveMfnRate = dutyExemptByDeMinimis ? 0 : baseMfnRate;
  const effectiveSurchargeRate = dutyExemptByDeMinimis ? 0 : surchargeRate;

  const mfnDutyInput = round2(dutyBasisInput * effectiveMfnRate);
  const surchargeDutyInput = round2(dutyBasisInput * effectiveSurchargeRate);
  const totalDutyInput = round2(mfnDutyInput + surchargeDutyInput);

  const rawTaxRate = hsEntry.reducedTax ? corridor.reducedTaxRate : corridor.standardTaxRate;
  const effectiveTaxRate = (isDomestic || taxExemptByDeMinimis) ? 0 : rawTaxRate;
  const taxBaseInput = corridor.taxIncludesDuty ? round2(cifInput + totalDutyInput) : cifInput;
  const importTaxInput = round2(taxBaseInput * effectiveTaxRate);

  // Formal vs informal customs processing / brokerage estimate
  const isFormal = !isDomestic && cifUsd > corridor.formalThresholdUsd;
  let mpfUsd = 0;
  if (destination === "US" && !isDomestic && !dutyExemptByDeMinimis && isFormal) {
    mpfUsd = Math.min(corridor.mpfMaxUsd, Math.max(corridor.mpfMinUsd, fobUsd * corridor.mpfRate));
  }
  const brokerageUsd = isDomestic
    ? 0
    : (dutyExemptByDeMinimis && destination !== "EU" && destination !== "UK")
      ? 0
      : (isFormal ? corridor.brokerageFormalUsd : corridor.brokerageInformalUsd);
  const feesInput = round2(convertCurrency(mpfUsd + brokerageUsd, "USD", currency, fx));

  const landedTotalInput = round2(cifInput + totalDutyInput + importTaxInput + feesInput);
  const landedUnitInput = round2(landedTotalInput / quantity);
  const landedTotalCents = Math.round(landedTotalInput * 100);
  const taxAndDutyTotal = round2(totalDutyInput + importTaxInput + feesInput);
  const effectiveOverheadPct = fobInput > 0 ? round2((taxAndDutyTotal / fobInput) * 100) : 0;

  let deMinimisStatus = "DUTIABLE";
  if (isDomestic) deMinimisStatus = "DOMESTIC_OR_SINGLE_MARKET";
  else if (dutyExemptByDeMinimis && taxExemptByDeMinimis) deMinimisStatus = "FULLY_EXEMPT";
  else if (dutyExemptByDeMinimis) deMinimisStatus = "DUTY_EXEMPT_VAT_APPLIES";
  else if (usCnBlocked && fobDest <= dutyDeMinimisLocal) deMinimisStatus = "CN_SURCHARGE_EXCLUDED";

  let margin = null;
  if (retailPrice !== null) {
    const grossRevenue = round2(retailPrice * quantity);
    const netProfit = round2(grossRevenue - landedTotalInput);
    const unitProfit = round2(retailPrice - landedUnitInput);
    const marginPct = grossRevenue > 0 ? round2((netProfit / grossRevenue) * 100) : 0;
    margin = {
      retailUnitPrice: retailPrice,
      retailUnitPriceFormatted: formatMoney(retailPrice, currency),
      grossRevenue,
      grossRevenueFormatted: formatMoney(grossRevenue, currency),
      unitProfit,
      unitProfitFormatted: formatMoney(unitProfit, currency),
      netProfit,
      netProfitFormatted: formatMoney(netProfit, currency),
      marginPct,
      marginHealth: marginPct >= 35 ? "HEALTHY" : marginPct >= 15 ? "TIGHT" : "AT_RISK",
    };
  }

  return {
    ok: true,
    shipment: {
      hs: hsEntry.hs,
      productCategory: hsEntry.name,
      sector: hsEntry.sector,
      productNote,
      origin,
      destination,
      destinationName: corridor.name,
      currency,
      quantity,
      unitCost,
      freight,
      insurance,
      recallWatch: hsEntry.recallWatch,
    },
    fx: {
      date: fx?.date || SNAPSHOT_FX.date,
      source: fx?.source || SNAPSHOT_FX.source,
      destinationCurrency: corridor.currency,
      cifInDestinationCurrency: round2(cifDest),
      cifInDestinationFormatted: formatMoney(cifDest, corridor.currency),
      fobInDestinationCurrency: round2(fobDest),
      fobInDestinationFormatted: formatMoney(fobDest, corridor.currency),
    },
    deMinimis: {
      status: deMinimisStatus,
      dutyThresholdFormatted: formatMoney(dutyDeMinimisLocal, corridor.currency),
      taxThresholdFormatted: formatMoney(taxDeMinimisLocal, corridor.currency),
      entryMode: isDomestic ? "Domestic / Single Market" : isFormal ? "Formal Commercial Entry" : "Informal / Express Entry",
      note: usCnBlocked && fobDest <= dutyDeMinimisLocal
        ? "CN-origin shipment carries Section 301 / surcharge tariff and is modeled as excluded from US $800 de minimis."
        : jpKnitCarveOut
          ? "Japan excludes knit apparel and leather footwear from the JPY 10,000 de minimis exemption."
          : corridor.ruleNote,
    },
    breakdown: {
      fob: fobInput,
      fobFormatted: formatMoney(fobInput, currency),
      freightAndInsurance: round2(freight + insurance),
      freightAndInsuranceFormatted: formatMoney(round2(freight + insurance), currency),
      cif: cifInput,
      cifFormatted: formatMoney(cifInput, currency),
      valuationBasis: corridor.valuationBasis,
      mfnRatePct: round2(effectiveMfnRate * 100),
      mfnDuty: mfnDutyInput,
      mfnDutyFormatted: formatMoney(mfnDutyInput, currency),
      surchargeRatePct: round2(effectiveSurchargeRate * 100),
      surchargeDuty: surchargeDutyInput,
      surchargeDutyFormatted: formatMoney(surchargeDutyInput, currency),
      totalDuty: totalDutyInput,
      totalDutyFormatted: formatMoney(totalDutyInput, currency),
      taxName: corridor.taxName,
      taxRatePct: round2(effectiveTaxRate * 100),
      taxBase: taxBaseInput,
      importTax: importTaxInput,
      importTaxFormatted: formatMoney(importTaxInput, currency),
      brokerageAndMpf: feesInput,
      brokerageAndMpfFormatted: formatMoney(feesInput, currency),
      landedTotal: landedTotalInput,
      landedTotalCents,
      landedTotalFormatted: formatMoney(landedTotalInput, currency),
      landedUnitCost: landedUnitInput,
      landedUnitFormatted: formatMoney(landedUnitInput, currency),
      effectiveDutyTaxFeesPctOfFob: effectiveOverheadPct,
    },
    margin,
    citation: {
      hsCitation: hsEntry.citation,
      authority: corridor.authority,
      authorityUrl: corridor.authorityUrl,
      disclaimer: "Planning estimate from published 2026 MFN/Section 301 schedules and ECB reference rates; not binding customs advice or a formal CBP/HMRC/TARIC entry.",
    },
  };
}

export function compareCorridors(input, fx = SNAPSHOT_FX) {
  const results = [];
  for (const dest of Object.keys(CORRIDORS)) {
    const q = computeLandedCost({ ...input, destination: dest }, fx);
    if (!q.ok) return q;
    results.push({
      destination: dest,
      destinationName: CORRIDORS[dest].name,
      deMinimisStatus: q.deMinimis.status,
      mfnRatePct: q.breakdown.mfnRatePct,
      surchargeRatePct: q.breakdown.surchargeRatePct,
      taxRatePct: q.breakdown.taxRatePct,
      totalDutyFormatted: q.breakdown.totalDutyFormatted,
      importTaxFormatted: q.breakdown.importTaxFormatted,
      brokerageFormatted: q.breakdown.brokerageAndMpfFormatted,
      landedTotal: q.breakdown.landedTotal,
      landedTotalFormatted: q.breakdown.landedTotalFormatted,
      landedUnitFormatted: q.breakdown.landedUnitFormatted,
      overheadPct: q.breakdown.effectiveDutyTaxFeesPctOfFob,
      marginPct: q.margin ? q.margin.marginPct : null,
    });
  }
  results.sort((a, b) => a.landedTotal - b.landedTotal);
  return {
    ok: true,
    hs: normalizeHs(input.hs),
    origin: String(input.origin).toUpperCase(),
    currency: String(input.currency || "USD").toUpperCase(),
    quantity: Number(input.quantity),
    fxDate: fx?.date || SNAPSHOT_FX.date,
    cheapestCorridor: results[0].destination,
    mostExpensiveCorridor: results[results.length - 1].destination,
    spreadFormatted: formatMoney(round2(results[results.length - 1].landedTotal - results[0].landedTotal), String(input.currency || "USD").toUpperCase()),
    corridors: results,
  };
}

export async function fetchLiveEcbFx() {
  const url = "https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR,GBP,JPY,CAD,AUD,CNY";
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`ECB FX endpoint answered ${resp.status}`);
  const data = await resp.json();
  if (!data?.rates?.EUR) throw new Error("Unexpected FX payload");
  return {
    base: "USD",
    date: data.date,
    source: "Live ECB daily reference rate via api.frankfurter.dev",
    live: true,
    rates: { USD: 1.0, ...data.rates },
  };
}

export function canonicalJson(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(",")}}`;
}

export async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function sealDossierPayload(quote, meta) {
  const payload = {
    schema: "dutyclear/clearance-dossier/v1",
    sealedAt: meta.sealedAt,
    shipperReference: meta.shipperReference,
    shipment: quote.shipment,
    fx: quote.fx,
    deMinimis: quote.deMinimis,
    breakdown: quote.breakdown,
    margin: quote.margin,
    citation: quote.citation,
    privacyBoundary: {
      slyDataExcludedFromDigestAndModel: true,
      excludedFields: ["supplier_name", "internal_sku"],
      hasLocalPrivateVaultRef: Boolean(meta.hasLocalPrivateVaultRef),
    },
  };
  const canonical = canonicalJson(payload);
  const sha256 = await sha256Hex(canonical);
  return {
    sealId: `DC-${sha256.slice(0, 12).toUpperCase()}`,
    sha256,
    canonical,
    payload,
  };
}

export async function verifyDossierSeal(canonicalText, expectedSha256) {
  const computed = await sha256Hex(canonicalText);
  return {
    valid: computed === expectedSha256,
    computedSha256: computed,
    expectedSha256,
  };
}
