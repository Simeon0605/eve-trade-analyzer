/* EVE Trade Analyzer – Frontend-Logik
   Daten: ESI + Fuzzwork (via lokaler Proxy), KI: NVIDIA NIM (DeepSeek) */
"use strict";

/* ================= Konstanten ================= */

const REGIONS = [
  { id: 10000002, name: "The Forge (Jita)",       station: 60003760, stationName: "Jita 4-4 (Cal. Navy FP)" },
  { id: 10000043, name: "Domain (Amarr)",         station: 60008494, stationName: "Amarr VIII (Oris)" },
  { id: 10000032, name: "Sinq Laison (Dodixie)",  station: 60011866, stationName: "Dodixie IX – Moon 20" },
  { id: 10000030, name: "Heimatar (Rens)",        station: 60004588, stationName: "Rens VI – Moon 8" },
  { id: 10000042, name: "Metropolis (Hek)",       station: 60005686, stationName: "Hek VIII – Moon 12" },
];

// Verifizierte Typ-IDs (via Fuzzwork typeid API geprüft)
const CURATED = {
  "Tritanium":34,"Pyerite":35,"Mexallon":36,"Isogen":37,"Nocxium":38,"Zydrine":39,"Megacyte":40,"Morphite":11399,
  "Veldspar":1230,"Scordite":1228,"Plagioclase":18,"Omber":1227,"Kernite":20,"Jaspet":1226,"Hemorphite":1231,
  "Hedbergite":21,"Gneiss":1229,"Dark Ochre":1232,"Crokite":1225,"Bistot":1223,"Arkonor":22,"Mercoxit":11396,"Spodumain":19,
  "Heavy Water":16272,"Liquid Ozone":16273,"Strontium Clathrates":16275,"Helium Isotopes":16274,
  "Hydrogen Isotopes":17889,"Nitrogen Isotopes":17888,"Oxygen Isotopes":17887,
  "PLEX":44992,"Skill Extractor":40519,"Large Skill Injector":40520,
  "Rifter":587,"Merlin":603,"Kestrel":602,"Atron":608,"Incursus":594,"Punisher":597,"Breacher":598,"Slasher":585,
  "Catalyst":16240,"Thrasher":16242,"Coercer":16236,"Cormorant":16238,"Dragoon":32874,"Algos":32872,
  "Tormentor":591,"Executioner":589,"Inquisitor":590,"Griffin":584,"Bantam":582,"Condor":583,"Imicus":607,
  "Maulus":609,"Velator":606,"Magnate":29248,"Probe":586,"Heron":605,"Buzzard":11192,"Cheetah":11182,
  "Caracal":621,"Moa":623,"Omen":2006,"Maller":624,"Stabber":622,"Thorax":627,"Vexor":626,"Rupture":629,
  "Bellicose":630,"Blackbird":632,"Celestis":633,"Exequror":634,"Augoror":625,"Osprey":620,"Scythe":631,"Arbitrator":628,
  "Ferox":16227,"Cyclone":16231,"Hurricane":24702,"Drake":24698,"Myrmidon":24700,"Brutix":16229,
  "Dominix":645,"Armageddon":643,"Apocalypse":642,"Abaddon":24692,"Hyperion":24690,"Megathron":641,
  "Raven":638,"Scorpion":640,"Typhoon":644,"Tempest":639,"Rokh":24688,"Maelstrom":24694,
  "Prophecy":16233,"Harbinger":24696,"Talos":4308,"Naga":4306,"Tornado":4310,"Oracle":4302,
  "Venture":32880,"Procurer":17480,"Retriever":17478,"Covetor":17476,"Skiff":22546,"Mackinaw":22548,
  "Hulk":22544,"Orca":28606,"Rorqual":28352,"Porpoise":42244,
  "Badger":648,"Iteron Mark V":657,"Tayra":649,"Nereus":650,"Hoarder":651,"Mammoth":652,"Wreathe":653,
  "Sigil":19744,"Bestower":1944,"Crane":12729,"Bustard":12731,"Prowler":12735,"Prorator":12733,
  "Dramiel":17932,"Daredevil":17928,"Succubus":17924,"Cruor":17926,"Worm":17930,"Gila":17715,
  "Rattlesnake":17918,"Bhaalgorn":17920,"Machariel":17738,"Vindicator":17740,"Nightmare":17736,"Paladin":28659,
  "Cynabal":17720,"Ashimmu":17922,"Phantasm":17718,"Orthrus":33818,"Stratios":33470,"Astero":33468,"Nestor":33472,
  "Harpy":11381,"Hawk":11379,"Ishkur":12042,"Enyo":12044,"Wolf":11371,"Jaguar":11400,"Ishtar":12005,
  "Cerberus":11993,"Eagle":12011,"Vagabond":11999,"Muninn":12015,"Sleipnir":22444,"Deimos":12023,"Phobos":12021,
  "Hecate":35683,"Jackdaw":34828,"Svipul":34562,"Confessor":34317,"Tengu":29984,"Loki":29990,"Legion":29986,
  "Proteus":29988,"Nemesis":11377,"Manticore":12032,"Purifier":12038,"Hound":12034,
  "Damage Control II":2048,"Warp Core Stabilizer II":11640,"Medium Shield Extender II":3831,
  "Large Shield Extender II":3841,"Multispectrum Shield Hardener II":2281,"Medium Armor Repairer II":3530,
  "Large Armor Repairer II":3540,"1MN Afterburner II":438,"5MN Microwarpdrive II":440,"50MN Microwarpdrive II":12076,
  "Warp Scrambler II":448,"Warp Disruptor II":3244,"Stasis Webifier II":527,"Drone Damage Amplifier II":4405,
  "Ballistic Control System II":22291,"Heat Sink II":2364,"Gyrostabilizer II":519,"Co-Processor II":3888,
  "Expanded Cargohold II":1319,"Nanofiber Internal Structure II":2605,"Inertial Stabilizers II":1405,
  "Omnidirectional Tracking Link II":24438,"Drone Navigation Computer II":24417,
  "Medium Hyperspatial Velocity Optimizer II":31167,
  "Spike M":12805,"Scorch M":12818,"Barrage M":12773,"Hail M":12777,"Javelin M":12801,
};

const DEFAULT_MODEL = "deepseek-ai/deepseek-v3.1";
const ORDER_PAGE_CAP = 20;          // max. Order-Seiten pro Item/Region (1000 Orders pro Seite)
const SCAN_HISTORY_CAP = 80;        // max. History-Requests pro Scan (für Volumenfilter)
const SCAN_CONCURRENCY = 6;

// Bevorzugte Haltedauer für die KI-Beratung
const HORIZONS = {
  flip: "Sofort-Flip (innerhalb Stunden)",
  intraday: "heute (1 Tag)",
  days: "2–3 Tage",
  week: "1 Woche oder länger",
};

// Kompaktes Antwortformat für ALLE KI-Antworten
const TIP_RULES = `ANTWORTFORMAT (PFLICHT, keine Ausnahmen):
- Maximal 5 nummerierte Stichpunkte, jeder max. 1 Zeile
- Jeder Punkt = eine klare Handlungsanweisung MIT ZAHLEN, z. B.: "1. Kauf 10.000 Tritanium zu 3,90 ISK, verkauf zu 4,15 ISK → Gewinn ~2.300 ISK nach Gebühren"
- Keine Einleitung, kein Fazit, kein Fließtext, keine Wiederholung der Rohdaten
- Wenn keine Chance: einziger Punkt "Abwarten – <Grund in max. 3 Wörtern>"`;

/* ================= State ================= */

const state = {
  regionId: Number(localStorage.getItem("et_region")) || REGIONS[0].id,
  stationId: Number(localStorage.getItem("et_station")) || REGIONS[0].station,
  key: localStorage.getItem("et_key") || "",
  model: localStorage.getItem("et_model") || "",
  broker: Number(localStorage.getItem("et_broker") ?? 3),
  tax: Number(localStorage.getItem("et_tax") ?? 4),
  budget: localStorage.getItem("et_budget") || "",
  horizon: localStorage.getItem("et_horizon") || "intraday",
  recent: JSON.parse(localStorage.getItem("et_recent") || "[]"),
  custom: JSON.parse(localStorage.getItem("et_custom") || "[]"),
  currentItem: null,        // {id, name}
  itemData: null,           // {history, asks, bids, ...}
  arbitrage: null,
  scanResults: [],
  chart: null,
};

const esiMemo = new Map();  // clientseitiger Memory-Cache für Orders/History

/* ================= Utils ================= */

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function fmt(n) {
  if (n == null || !isFinite(n)) return "–";
  const abs = Math.abs(n);
  if (abs >= 1e12) return (n / 1e12).toFixed(2) + " T";
  if (abs >= 1e9) return (n / 1e9).toFixed(2) + " B";
  if (abs >= 1e6) return (n / 1e6).toFixed(2) + " M";
  if (abs >= 1e4) return (n / 1e3).toFixed(1) + " K";
  if (abs >= 100) return n.toFixed(1);
  return n.toFixed(2);
}

function fmtInt(n) {
  if (n == null || !isFinite(n)) return "–";
  return Math.round(n).toLocaleString("de-DE");
}

function toast(msg, isErr = false) {
  let el = $("#toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.style.cssText = "position:fixed;bottom:18px;right:18px;z-index:200;background:#1a2438;border:1px solid var(--border);border-radius:8px;padding:10px 14px;max-width:380px;box-shadow:0 4px 20px rgba(0,0,0,.5)";
    document.body.appendChild(el);
  }
  el.style.borderColor = isErr ? "var(--red)" : "var(--border)";
  el.innerHTML = esc(msg);
  el.classList.remove("hidden");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.add("hidden"), 5000);
}

/* Mini-Markdown -> HTML (Escaping zuerst!) */
function md2html(md) {
  let t = esc(md);

  // Code-Blöcke
  t = t.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) =>
    `<pre style="background:var(--bg2);padding:10px;border-radius:6px;overflow:auto"><code>${code}</code></pre>`);

  const lines = t.split("\n");
  const out = [];
  let inList = null;      // "ul" | "ol" | "table"
  let tableHeaderDone = false;

  const closeList = () => {
    if (inList === "ul") out.push("</ul>");
    else if (inList === "ol") out.push("</ol>");
    else if (inList === "table") out.push("</tbody></table>");
    inList = null; tableHeaderDone = false;
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    let m;

    if ((m = line.match(/^(#{1,4})\s+(.*)$/))) {
      closeList();
      const lvl = Math.min(m[1].length + 1, 5);
      out.push(`<h${lvl}>${m[2]}</h${lvl}>`);
    } else if (/^\|.*\|$/.test(line)) {
      const cells = line.slice(1, -1).split("|").map((c) => c.trim());
      if (/^[\s:|-]+$/.test(line)) continue; // Trennzeile
      if (inList !== "table") {
        closeList();
        inList = "table";
        out.push('<table><thead><tr>' + cells.map((c) => `<th>${inline(c)}</th>`).join("") + "</tr></thead><tbody>");
        tableHeaderDone = true;
      } else {
        out.push("<tr>" + cells.map((c) => `<td>${inline(c)}</td>`).join("") + "</tr>");
      }
    } else if ((m = line.match(/^\s*[-*]\s+(.*)$/))) {
      if (inList !== "ul") { closeList(); out.push("<ul>"); inList = "ul"; }
      out.push(`<li>${inline(m[1])}</li>`);
    } else if ((m = line.match(/^\s*\d+[.)]\s+(.*)$/))) {
      if (inList !== "ol") { closeList(); out.push("<ol>"); inList = "ol"; }
      out.push(`<li>${inline(m[1])}</li>`);
    } else if (line.trim() === "") {
      closeList();
    } else {
      closeList();
      out.push(`<p>${inline(line)}</p>`);
    }
  }
  closeList();
  return out.join("\n");

  function inline(s) {
    return s
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
      .replace(/\*([^*]+)\*/g, "<i>$1</i>");
  }
}

/* ================= API ================= */

async function apiEsi(path, params = {}, opts = {}) {
  const qs = new URLSearchParams(params).toString();
  const cacheKey = path + "?" + qs;
  const cached = esiMemo.get(cacheKey);
  if (cached && Date.now() - cached.t < 5 * 60 * 1000) return cached.v;

  let lastErr = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch("/api/esi/" + path + (qs ? "?" + qs : ""), {
        method: opts.method || "GET",
        headers: opts.body ? { "Content-Type": "application/json" } : undefined,
        body: opts.body ? JSON.stringify(opts.body) : undefined,
      });
      if (r.status === 404) return null;
      if (r.status === 420 || r.status === 429 || r.status >= 500) {
        await new Promise((res) => setTimeout(res, 1500 * (attempt + 1)));
        lastErr = new Error(`ESI ${r.status}`);
        continue;
      }
      if (!r.ok) throw new Error(`ESI ${r.status}: ${await r.text().catch(() => "")}`);
      const v = await r.json();
      esiMemo.set(cacheKey, { t: Date.now(), v });
      return v;
    } catch (e) {
      lastErr = e;
      await new Promise((res) => setTimeout(res, 800));
    }
  }
  throw lastErr || new Error("ESI fehlgeschlagen");
}

async function apiFuzzAggregates(typeIds) {
  const chunks = [];
  for (let i = 0; i < typeIds.length; i += 150) chunks.push(typeIds.slice(i, i + 150));
  const results = await Promise.all(chunks.map((chunk) =>
    fetch(`/api/fuzz/aggregates?station=${state.stationId}&types=${chunk.join(",")}`).then((r) => {
      if (!r.ok) throw new Error("Fuzzwork " + r.status);
      return r.json();
    })
  ));
  return Object.assign({}, ...results);
}

/* Namen für unbekannte IDs auflösen (Bulk, 500er-Chunks) */
async function resolveNames(ids) {
  const need = ids.filter((id) => !(id in nameCache));
  for (let i = 0; i < need.length; i += 500) {
    const chunk = need.slice(i, i + 500);
    try {
      const res = await apiEsi("universe/names", {}, { method: "POST", body: chunk });
      if (Array.isArray(res)) res.forEach((x) => { nameCache[x.id] = x.name; });
    } catch (e) { console.warn("Namensauflösung fehlgeschlagen", e); }
  }
  return Object.fromEntries(ids.map((id) => [id, nameCache[id] || `#${id}`]));
}
const nameCache = Object.fromEntries(Object.entries(CURATED).map(([n, id]) => [id, n]));

/* ================= Gebühren / Kennzahlen ================= */

function feeFactor() {
  return 1 - state.tax / 100 - state.broker / 100;
}

function flipMetrics(ask, bid) {
  const profit = bid * feeFactor() - ask;
  const roi = ask > 0 ? (profit / ask) * 100 : 0;
  const spread = ask > 0 ? ((ask - bid) / ask) * 100 : 0;
  return { profit, roi, spread };
}

/* Station-Trading: Kauf über Buy-Order, Verkauf als (unterbietende) Sell-Order */
function stationMetrics(buyCost, sellAt) {
  const profit = sellAt * feeFactor() - buyCost;
  const roi = buyCost > 0 ? (profit / buyCost) * 100 : 0;
  const margin = buyCost > 0 ? ((sellAt - buyCost) / buyCost) * 100 : 0;
  return { profit, roi, spread: margin };
}

/* ================= Init ================= */

function initRegionSelects() {
  const rs = $("#regionSelect");
  rs.innerHTML = REGIONS.map((r) => `<option value="${r.id}">${esc(r.name)}</option>`).join("");
  rs.value = state.regionId;
  fillStationSelect();
  rs.addEventListener("change", () => {
    state.regionId = Number(rs.value);
    localStorage.setItem("et_region", state.regionId);
    fillStationSelect();
    state.currentItem = null;
    $("#itemView").classList.add("hidden");
    $("#itemEmpty").classList.remove("hidden");
  });
}

function fillStationSelect() {
  const region = REGIONS.find((r) => r.id === state.regionId) || REGIONS[0];
  const ss = $("#stationSelect");
  ss.innerHTML = `<option value="${region.station}">${esc(region.stationName)}</option>`;
  ss.value = region.station;
  state.stationId = region.station;
  localStorage.setItem("et_station", state.stationId);
}

function initTabs() {
  $$(".tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".tab").forEach((b) => b.classList.toggle("active", b === btn));
      $$(".tab-page").forEach((p) => p.classList.toggle("active", p.id === "tab-" + btn.dataset.tab));
    });
  });
  $("#btnScanToAi").addEventListener("click", () => showTab("ai"));
}

function showTab(name) {
  $$(".tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
  $$(".tab-page").forEach((p) => p.classList.toggle("active", p.id === "tab-" + name));
  window.scrollTo({ top: 0 });
}

function updateApiStatus() {
  const el = $("#apiStatus");
  if (state.key) {
    el.textContent = "● Key gesetzt";
    el.className = "api-status ok";
  } else {
    el.textContent = "● kein Key";
    el.className = "api-status bad";
  }
  $("#btnAiItem").disabled = !state.key;
  $("#btnAiScan").disabled = !state.key;
  $("#btnAiStrategy").disabled = !state.key;
}

/* ================= Item-Suche ================= */

let searchTimer = null;
function initSearch() {
  const input = $("#itemSearch");
  const box = $("#searchResults");
  input.addEventListener("input", () => {
    clearTimeout(searchTimer);
    const q = input.value.trim();
    if (q.length < 2) { box.classList.add("hidden"); return; }
    searchTimer = setTimeout(async () => {
      try {
        // 1) lokal: kuratierte Liste + eigene Items (Substring-Suche)
        const rows = localSearch(q);
        // 2) ESI universe/ids (exakte Namen) als Ergänzung
        try {
          for (const r of await esiSearch(q)) {
            if (!rows.some((x) => x.id === r.id)) rows.push(r);
          }
        } catch (_) { /* ESI-Fehler ignorieren, lokale Treffer reichen */ }
        const ql = q.toLowerCase();
        rows.sort((a, b) => searchScore(a.name, ql) - searchScore(b.name, ql));
        if (!rows.length) { box.classList.add("hidden"); return; }
        box.innerHTML = rows.slice(0, 20).map((r) =>
          `<div data-id="${r.id}" data-name="${esc(r.name)}"><span>${esc(r.name)}</span><span class="id">#${r.id}</span></div>`
        ).join("");
        box.classList.remove("hidden");
        box._exact = rows[0].name.toLowerCase() === ql;
      } catch (e) {
        toast("Suche fehlgeschlagen: " + e.message, true);
      }
    }, 350);
  });
  box.addEventListener("click", (e) => {
    const row = e.target.closest("[data-id]");
    if (!row) return;
    box.classList.add("hidden");
    input.value = "";
    selectItem(Number(row.dataset.id), row.dataset.name);
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".searchbar")) box.classList.add("hidden");
  });
}

/* Relevanz: exakt < Wortanfang < enthält */
function searchScore(name, ql) {
  const n = (name || "").toLowerCase();
  if (n === ql) return 0;
  if (n.startsWith(ql)) return 1;
  return 2;
}

function localSearch(q) {
  const ql = q.toLowerCase();
  return scanTypeList().filter((t) => (t.name || "").toLowerCase().includes(ql)).slice(0, 30);
}

/* ESI /search/ wurde entfernt – Ersatz: POST /universe/ids/ (exakte Namen) */
async function esiSearch(q) {
  const res = await apiEsi("universe/ids", {}, { method: "POST", body: [q] });
  return (res && res.inventory_types) || [];
}

function pushRecent(id, name) {
  state.recent = [{ id, name }, ...state.recent.filter((x) => x.id !== id)].slice(0, 10);
  localStorage.setItem("et_recent", JSON.stringify(state.recent));
  renderRecent();
}

function renderRecent() {
  const el = $("#recentChips");
  if (!state.recent.length) { el.innerHTML = ""; return; }
  el.innerHTML = state.recent.map((r) => `<span class="chip" data-id="${r.id}" data-name="${esc(r.name)}">${esc(r.name)}</span>`).join("");
}
$("#recentChips") && $("#recentChips").addEventListener("click", (e) => {
  const chip = e.target.closest("[data-id]");
  if (chip) selectItem(Number(chip.dataset.id), chip.dataset.name);
});

/* ================= Item-Analyse ================= */

async function selectItem(typeId, name) {
  state.currentItem = { id: typeId, name: name || null };
  $("#itemEmpty").classList.add("hidden");
  $("#itemView").classList.remove("hidden");
  $("#itemName").textContent = name || `Item #${typeId}`;
  $("#itemType").textContent = `Type-ID ${typeId}`;
  $("#arbitrageBox").innerHTML = '<span class="muted">„Berechnen“ klicken.</span>';
  state.arbitrage = null;
  pushRecent(typeId, name || `#${typeId}`);

  $("#metricCards").innerHTML = '<div class="muted">Lade Marktdaten…</div>';
  renderOrderTables([], []);

  try {
    const [history, orders] = await Promise.all([
      apiEsi(`markets/${state.regionId}/history/`, { type_id: typeId }).then((h) => h || []),
      fetchAllOrders(state.regionId, typeId),
    ]);
    const asks = orders.filter((o) => !o.is_buy_order && o.volume_remain > 0).sort((a, b) => a.price - b.price);
    const bids = orders.filter((o) => o.is_buy_order && o.volume_remain > 0).sort((a, b) => b.price - a.price);
    state.itemData = { history, asks, bids };

    if (!name) {
      const names = await resolveNames([typeId]);
      state.currentItem.name = names[typeId];
      $("#itemName").textContent = names[typeId];
      pushRecent(typeId, names[typeId]);
    }
    renderMetrics(history, asks, bids);
    renderChart(history);
    renderOrderTables(asks, bids);
  } catch (e) {
    $("#metricCards").innerHTML = `<div class="muted">Fehler beim Laden: ${esc(e.message)}</div>`;
  }
}

async function fetchAllOrders(regionId, typeId) {
  const out = [];
  for (let page = 1; page <= ORDER_PAGE_CAP; page++) {
    let res;
    try {
      res = await apiEsi(`markets/${regionId}/orders/`, { order_type: "all", type_id: typeId, page });
    } catch (e) {
      break; // z. B. Seitenzahl über Maximum (400) -> ende der Pagination
    }
    if (!Array.isArray(res) || res.length === 0) break;
    out.push(...res);
    if (res.length < 1000) break;
  }
  return out;
}

function renderMetrics(history, asks, bids) {
  const bestAsk = asks.length ? asks[0].price : null;
  const bestBid = bids.length ? bids[0].price : null;
  const m = bestAsk != null && bestBid != null ? flipMetrics(bestAsk, bestBid) : null;

  const last30 = history.slice(-30);
  const vol7 = history.slice(-7).reduce((s, d) => s + d.volume, 0) / Math.min(7, history.length);
  const avg30 = last30.length ? last30.reduce((s, d) => s + d.average, 0) / last30.length : null;
  const first = history.length > 7 ? history[history.length - 8].average : null;
  const last = history.length ? history[history.length - 1].average : null;
  const trend = first ? ((last - first) / first) * 100 : null;

  const cards = [
    { lbl: "Höchstgebot (Bid)", val: fmt(bestBid), cls: "green" },
    { lbl: "Günstigstes Angebot (Ask)", val: fmt(bestAsk), cls: "red" },
    { lbl: "Spread", val: m ? m.spread.toFixed(2) + " %" : "–", cls: "" },
    { lbl: "Flip-Gewinn/Stück", val: m ? fmt(m.profit) : "–", cls: m && m.profit > 0 ? "green" : "red" },
    { lbl: "Flip-ROI", val: m ? m.roi.toFixed(2) + " %" : "–", cls: m && m.roi > 0 ? "green" : "red" },
    { lbl: "Ø Preis 30 T", val: fmt(avg30), cls: "" },
    { lbl: "Ø Volumen/Tag (7 T)", val: fmtInt(vol7), cls: "gold" },
    { lbl: "Trend 7 T", val: trend != null ? (trend >= 0 ? "▲ " : "▼ ") + Math.abs(trend).toFixed(1) + " %" : "–", cls: trend >= 0 ? "green" : "red" },
  ];
  $("#metricCards").innerHTML = cards.map((c) =>
    `<div class="card"><div class="lbl">${c.lbl}</div><div class="val ${c.cls}">${c.val}</div></div>`
  ).join("");
}

function renderChart(history) {
  const cv = $("#priceChart");
  if (!cv) return;
  if (!window.Chart) { cv.replaceWith(Object.assign(document.createElement("div"), { textContent: "Chart.js konnte nicht geladen werden (CDN offline?)" })); return; }
  if (state.chart) state.chart.destroy();

  const labels = history.map((d) => d.date);
  Chart.defaults.color = "#8296b3";
  Chart.defaults.borderColor = "#26324a";

  state.chart = new Chart(cv, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Hoch", data: history.map((d) => d.highest), borderColor: "rgba(52,211,153,.25)",
          backgroundColor: "rgba(52,211,153,.08)", fill: "+1", pointRadius: 0, borderWidth: 1, tension: .15, yAxisID: "y",
        },
        {
          label: "Tief", data: history.map((d) => d.lowest), borderColor: "rgba(248,113,113,.25)",
          pointRadius: 0, borderWidth: 1, tension: .15, yAxisID: "y",
        },
        {
          label: "Ø Preis", data: history.map((d) => d.average), borderColor: "#38bdf8",
          pointRadius: 0, borderWidth: 2, tension: .15, yAxisID: "y",
        },
        {
          label: "Volumen", data: history.map((d) => d.volume), type: "bar",
          backgroundColor: "rgba(245,196,81,.35)", yAxisID: "y1", borderWidth: 0,
        },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { labels: { boxWidth: 12 } },
        tooltip: { callbacks: { label: (ctx) => `${ctx.dataset.label}: ${ctx.dataset.yAxisID === "y1" ? fmtInt(ctx.parsed.y) : fmt(ctx.parsed.y)} ISK` } },
      },
      scales: {
        x: { ticks: { maxTicksLimit: 12, maxRotation: 0 } },
        y: { position: "left", ticks: { callback: (v) => fmt(v) } },
        y1: { position: "right", grid: { drawOnChartArea: false }, ticks: { callback: (v) => fmt(v) } },
      },
    },
  });
}

function locationLabel(locId) {
  const region = REGIONS.find((r) => r.id === state.regionId);
  if (locId === state.stationId) return "★ gewählte Station";
  if (region && locId === region.station) return region.stationName;
  return String(locId);
}

function renderOrderTables(asks, bids) {
  const fill = (tbody, rows) => {
    $(tbody).querySelector("tbody").innerHTML = rows.slice(0, 8).map((o) =>
      `<tr><td>${fmt(o.price)}</td><td>${fmtInt(o.volume_remain)}</td><td class="muted">${esc(locationLabel(o.location_id))}</td></tr>`
    ).join("") || '<tr><td colspan="3" class="muted">keine Orders</td></tr>';
  };
  fill("#askTable", asks);
  fill("#bidTable", bids);
}

/* ================= Arbitrage ================= */

async function runArbitrage() {
  if (!state.currentItem) { toast("Erst ein Item auswählen", true); return; }
  const box = $("#arbitrageBox");
  box.innerHTML = '<span class="muted">Lade Orders aus allen Hubs…</span>';
  const typeId = state.currentItem.id;
  try {
    const perRegion = await Promise.all(REGIONS.map(async (r) => {
      const orders = await fetchAllOrders(r.id, typeId);
      const asks = orders.filter((o) => !o.is_buy_order && o.volume_remain > 0).map((o) => o.price);
      const bids = orders.filter((o) => o.is_buy_order && o.volume_remain > 0).map((o) => o.price);
      return { region: r, ask: asks.length ? Math.min(...asks) : null, bid: bids.length ? Math.max(...bids) : null };
    }));

    const routes = [];
    for (const buy of perRegion) {
      for (const sell of perRegion) {
        if (buy === sell || buy.ask == null || sell.bid == null) continue;
        const m = flipMetrics(buy.ask, sell.bid);
        routes.push({ buy, sell, ...m });
      }
    }
    routes.sort((a, b) => b.profit - a.profit);
    state.arbitrage = { item: state.currentItem, routes: routes.slice(0, 12) };

    box.innerHTML = `<table class="tbl"><thead><tr><th>Kauf</th><th>Verkauf</th><th>Kaufpreis</th><th>Verkaufspreis</th><th>Gewinn/Stück</th><th>ROI</th></tr></thead><tbody>` +
      routes.slice(0, 12).map((r) =>
        `<tr><td>${esc(r.buy.region.name)}</td><td>${esc(r.sell.region.name)}</td><td>${fmt(r.buy.ask)}</td><td>${fmt(r.sell.bid)}</td><td class="${r.profit > 0 ? "" : "muted"}" style="color:${r.profit > 0 ? "var(--green)" : ""}">${fmt(r.profit)}</td><td>${r.roi.toFixed(1)} %</td></tr>`
      ).join("") + "</tbody></table>";
  } catch (e) {
    box.innerHTML = `<span class="muted">Fehler: ${esc(e.message)}</span>`;
  }
}

/* ================= Scanner ================= */

function scanTypeList() {
  const list = Object.entries(CURATED).map(([name, id]) => ({ id, name }));
  for (const c of state.custom) if (!list.some((x) => x.id === c.id)) list.push(c);
  return list;
}

async function runScan() {
  const btn = $("#btnScan");
  btn.disabled = true;
  $("#btnScanToAi").disabled = true;
  const prog = $("#scanProgress");
  prog.classList.remove("hidden");
  const setProg = (pct, txt) => {
    $("#scanBar").style.width = pct + "%";
    $("#scanText").textContent = txt;
  };

  try {
    const types = scanTypeList();
    setProg(3, `Lade ${types.length} Items von der Station…`);
    const agg = await apiFuzzAggregates(types.map((t) => t.id));
    const nameById = Object.fromEntries(types.map((t) => [t.id, t.name]));

    const minRoi = Number($("#fMinRoi").value) || 0;
    const maxPriceRaw = $("#fMaxPrice").value;
    const maxPrice = maxPriceRaw === "" ? Infinity : Number(maxPriceRaw) * 1e6;

    let rows = [];
    for (const [idStr, a] of Object.entries(agg)) {
      const id = Number(idStr);
      // Station-Trading: Kauf über Buy-Order (Gebot), Verkauf als Sell-Order
      const buyAt = a.buy ? Number(a.buy.percentile) : null;    // Preis, zu dem das eigene Gebot gefüllt wird
      const sellAt = a.sell ? Number(a.sell.percentile) : null; // Preis der eigenen (unterbietenden) Sell-Order
      if (!buyAt || !sellAt || buyAt <= 0 || buyAt > maxPrice) continue;
      const m = stationMetrics(buyAt, sellAt);
      if (m.roi < minRoi) continue;
      rows.push({
        id, name: nameById[id] || `#${id}`,
        buyAt, sellAt,
        roi: m.roi, spread: m.spread, profit: m.profit,
        stationVol: a.buy ? Number(a.buy.volume) || 0 : 0,      // Nachfrage-Seite (Buy-Order-Volumen)
        volDay: null, dayProfit: null,
      });
    }
    rows.sort((a, b) => b.roi - a.roi);

    // Volumen (letzte 7 Tage) für die Top-Kandidaten laden, dann neu bewerten
    const cand = rows.slice(0, SCAN_HISTORY_CAP);
    setProg(10, `Volumen für ${cand.length} Kandidaten…`);
    let done = 0;
    const workers = Array.from({ length: SCAN_CONCURRENCY }, async () => {
      while (cand.length) {
        const row = cand.shift();
        try {
          const h = await apiEsi(`markets/${state.regionId}/history/`, { type_id: row.id });
          if (Array.isArray(h) && h.length) {
            const d7 = h.slice(-7);
            row.volDay = d7.reduce((s, x) => s + x.volume, 0) / d7.length;
          } else {
            row.volDay = 0;
          }
        } catch (e) { row.volDay = null; }
        done++;
        setProg(10 + (done / Math.max(1, SCAN_HISTORY_CAP)) * 88, `Volumen ${done}/${SCAN_HISTORY_CAP}…`);
      }
    });
    await Promise.all(workers);

    const minVol = Number($("#fMinVol").value) || 0;
    rows = rows.filter((r) => r.volDay == null || r.volDay >= minVol);
    for (const r of rows) r.dayProfit = r.volDay != null ? r.profit * Math.min(r.volDay, r.stationVol || Infinity) : null;

    sortScanRows();
    state.scanResults = rows;
    renderScan();
    setProg(100, `Fertig: ${rows.length} Treffer`);
    $("#btnScanToAi").disabled = rows.length === 0;
    if (!rows.length) $("#scanText").textContent = "Keine Treffer – Filter lockern?";
  } catch (e) {
    toast("Scan fehlgeschlagen: " + e.message, true);
    $("#scanText").textContent = "Fehler: " + e.message;
  } finally {
    btn.disabled = false;
    setTimeout(() => prog.classList.add("hidden"), 2500);
  }
}

function sortScanRows() {
  const key = $("#fSort").value;
  state.scanResults.sort((a, b) => {
    if (key === "dayProfit") return (b.dayProfit ?? -1) - (a.dayProfit ?? -1);
    if (key === "volume") return (b.volDay ?? -1) - (a.volDay ?? -1);
    return b[key] - a[key];
  });
}

function renderScan() {
  const tbody = $("#scanTable tbody");
  tbody.innerHTML = state.scanResults.slice(0, 200).map((r) =>
    `<tr class="clickable" data-id="${r.id}" data-name="${esc(r.name)}">
      <td>${esc(r.name)}</td>
      <td>${fmt(r.buyAt)}</td><td>${fmt(r.sellAt)}</td>
      <td>${r.spread.toFixed(1)} %</td>
      <td style="color:${r.profit > 0 ? "var(--green)" : "var(--red)"}">${fmt(r.profit)}</td>
      <td>${r.roi.toFixed(1)} %</td>
      <td>${r.volDay != null ? fmtInt(r.volDay) : "?"}</td>
      <td style="color:var(--accent2)">${r.dayProfit != null ? fmt(r.dayProfit) : "?"}</td>
    </tr>`
  ).join("");
  $("#scanMeta").textContent = state.scanResults.length ? `${state.scanResults.length} Treffer · Station: ${REGIONS.find((r) => r.id === state.regionId)?.stationName || ""}` : "";
}

/* ================= KI-Berater ================= */

async function nvChat(messages, maxTokens = 1800) {
  const r = await fetch("/api/nvidia/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": "Bearer " + state.key },
    body: JSON.stringify({
      model: state.model || DEFAULT_MODEL,
      messages,
      temperature: 0.5,
      top_p: 0.9,
      max_tokens: maxTokens,
      stream: false,
    }),
  });
  const text = await r.text();
  let data;
  try { data = JSON.parse(text); } catch { throw new Error(`HTTP ${r.status}: ${text.slice(0, 200)}`); }
  if (!r.ok) throw new Error(data.error?.message || data.error || `HTTP ${r.status}`);
  const msg = data.choices?.[0]?.message || {};
  const content = (msg.content || "").trim() || (msg.reasoning_content || "").trim();
  if (!content) throw new Error("Leere Antwort vom Modell");
  return content;
}

async function loadModels() {
  const info = $("#modelInfo");
  info.textContent = "lade…";
  try {
    const r = await fetch("/api/nvidia/models", { headers: { "Authorization": "Bearer " + state.key } });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error?.message || `HTTP ${r.status}`);
    const ids = (data.data || []).map((m) => m.id).sort();
    const deep = ids.filter((i) => /deepseek/i.test(i));
    const others = ids.filter((i) => !/deepseek/i.test(i));
    const sel = $("#modelSelect");
    const mk = (arr, label) => arr.length ? `<optgroup label="${label}">` + arr.map((i) => `<option value="${esc(i)}">${esc(i)}</option>`).join("") + "</optgroup>" : "";
    sel.innerHTML = mk(deep, "DeepSeek") + mk(others, "Andere Modelle") || '<option value="">keine Modelle gefunden</option>';
    // Standard: höchster DeepSeek (v… > r…), sonst Fallback
    const defaultM = deep.filter((d) => /deepseek-v/i.test(d)).sort().pop() || deep.sort().pop() || DEFAULT_MODEL;
    sel.value = state.model && ids.includes(state.model) ? state.model : defaultM;
    state.model = sel.value;
    localStorage.setItem("et_model", state.model);
    info.textContent = `${ids.length} Modelle · Standard: ${state.model}`;
    renderModelInfo();
  } catch (e) {
    info.textContent = "Fehler: " + e.message;
    toast("Modelle konnten nicht geladen werden: " + e.message, true);
  }
}

function renderModelInfo() {
  $("#modelInfo").textContent = state.model ? `Aktiv: ${state.model}` : "kein Modell gewählt";
}

function contextHeader() {
  const reg = REGIONS.find((r) => r.id === state.regionId);
  return `Kontext:\n- Region: ${reg.name}, Station: ${reg.stationName}\n- Gebührenannahme: Broker ${state.broker} %, Verkaufssteuer ${state.tax} %\n- Budget des Traders: ${state.budget || "unbegrenzt"}\n- Bevorzugte Haltedauer: ${HORIZONS[state.horizon] || state.horizon}\n- Datum: ${new Date().toISOString().slice(0, 10)}\n`;
}

async function aiAnalyzeItem() {
  if (!state.currentItem || !state.itemData) { toast("Erst ein Item im Tab „Item-Analyse“ öffnen", true); return; }
  const { id, name } = state.currentItem;
  const { history, asks, bids } = state.itemData;
  const bestAsk = asks.length ? asks[0].price : null;
  const bestBid = bids.length ? bids[0].price : null;
  const m = bestAsk && bestBid ? flipMetrics(bestAsk, bestBid) : null;
  const last30 = history.slice(-30);
  const vol7 = history.slice(-7).reduce((s, d) => s + d.volume, 0) / Math.min(7, history.length);
  const vol30 = last30.reduce((s, d) => s + d.volume, 0) / Math.max(1, last30.length);

  const ctx = {
    item: name, type_id: id,
    best_bid: bestBid, best_ask: bestAsk,
    flip: m ? { profit_per_unit: Math.round(m.profit * 100) / 100, roi_pct: Math.round(m.roi * 100) / 100, spread_pct: Math.round(m.spread * 100) / 100 } : null,
    avg_price_30d: +(last30.reduce((s, d) => s + d.average, 0) / Math.max(1, last30.length)).toFixed(4),
    volume_per_day_7d: Math.round(vol7),
    volume_per_day_30d: Math.round(vol30),
    price_7d_ago: history.length > 7 ? history[history.length - 8].average : null,
    price_now: history.length ? history[history.length - 1].average : null,
    top_asks: asks.slice(0, 5).map((o) => ({ price: o.price, volume: o.volume_remain })),
    top_bids: bids.slice(0, 5).map((o) => ({ price: o.price, volume: o.volume_remain })),
  };
  if (state.arbitrage && state.arbitrage.item.id === id) {
    ctx.arbitrage_top_routes = state.arbitrage.routes.slice(0, 6).map((r) => ({
      buy_region: r.buy.region.name, buy_price: r.buy.ask,
      sell_region: r.sell.region.name, sell_price: r.sell.bid,
      profit_per_unit: Math.round(r.profit * 100) / 100, roi_pct: Math.round(r.roi * 100) / 100,
    }));
  }

  const prompt = `${contextHeader()}\nMarktdaten als JSON:\n${JSON.stringify(ctx, null, 1)}\n\n${TIP_RULES}\nFokus: Station-Flip-Chance nach Gebühren, Preistrend, Liquidität, Arbitrage (falls vorhanden).`;
  await runAi([{ role: "user", content: prompt }]);
}

async function aiAnalyzeScan() {
  if (!state.scanResults.length) { toast("Erst einen Scan ausführen", true); return; }
  const top = state.scanResults.slice(0, 20).map((r) => ({
    item: r.name, buy: +r.buyAt.toFixed(2), sell: +r.sellAt.toFixed(2),
    roi_pct: +r.roi.toFixed(1), profit_per_unit: +r.profit.toFixed(2),
    volume_per_day: r.volDay != null ? Math.round(r.volDay) : null,
    est_day_profit: r.dayProfit != null ? Math.round(r.dayProfit) : null,
  }));
  const prompt = `${contextHeader()}\nScanner-Top 20 (Kauf via Buy-Order, Verkauf als Sell-Order, Gebühren eingerechnet):\n${JSON.stringify(top, null, 1)}\n\n${TIP_RULES}\nFokus: beste Trades für Budget und Haltedauer, konkrete Stückzahlen, was meiden.`;
  await runAi([{ role: "user", content: prompt }]);
}

async function aiStrategy() {
  const budget = $("#aiBudget").value.trim() || state.budget || "unbekannt";
  const topHint = state.scanResults.length
    ? `\nAktuelle Scanner-Top 5: ${state.scanResults.slice(0, 5).map((r) => `${r.name} (ROI ${r.roi.toFixed(1)} %, Gewinn/Stück ${fmt(r.profit)})`).join("; ")}`
    : "";
  const prompt = `${contextHeader()}\nBudget: ${budget}.${topHint}\n\n${TIP_RULES}\nFokus: passende Strategie für das Budget (High-Sec Station-Trading/Arbitrage), Item-Kategorien, Gebühren-/Skill-Optimierung.`;
  await runAi([{ role: "user", content: prompt }]);
}

async function runAi(messages) {
  const out = $("#aiOutput");
  const loading = $("#aiLoading");
  $$(".ai-actions button").forEach((b) => (b.disabled = true));
  loading.classList.remove("hidden");
  out.classList.add("muted");
  out.innerHTML = "";
  const t0 = Date.now();
  try {
    const answer = await nvChat(messages);
    out.innerHTML = md2html(answer);
    out.classList.remove("muted");
    $("#btnCopyAi").disabled = false;
    $("#btnCopyAi")._text = answer;
    renderModelInfo();
  } catch (e) {
    out.innerHTML = `<span style="color:var(--red)">Fehler: ${esc(e.message)}</span><br><span class="muted small">Key/Modell in den Einstellungen prüfen. Detail im Log (F12).</span>`;
    console.error(e);
  } finally {
    loading.classList.add("hidden");
    updateApiStatus();
    console.log(`KI-Antwort in ${(Date.now() - t0) / 1000}s`);
  }
}

/* ================= Live-Dashboard ================= */

const LIVE_POLL_MS = 60000;          // Orderbuch-Poll
const LIVE_TIP_EVERY_MS = 5 * 60000; // KI-Tipps mindestens alle 5 Min
const LIVE_MAX_POINTS = 90;          // Punkte pro Kurve (~90 Min)
const LIVE_COLORS = ["#5ea9ff", "#ffb45e", "#7fe08a"];

const live = { timer: null, items: [], series: [], chart: null, lastTipsAt: 0, busy: false };

function parseLiveItems(str) {
  return String(str || "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 3).map((tok) => {
    const n = Number(tok);
    if (n) return { id: n, name: Object.keys(CURATED).find((k) => CURATED[k] === n) || `#${tok}` };
    const lower = tok.toLowerCase();
    const id = CURATED[tok] ?? (state.custom.find((c) => (c.name || "").toLowerCase() === lower) || {}).id;
    return id ? { id, name: tok } : null;
  }).filter(Boolean);
}

function startLive() {
  const items = parseLiveItems($("#liveItems").value);
  if (!items.length) { toast("Mindestens ein gültiges Item angeben (Name oder Type-ID)", true); return; }
  stopLive(false);
  live.items = items;
  live.series = items.map((it) => ({ id: it.id, name: it.name, points: [] }));
  renderLiveChart();
  pollLive();
  live.timer = setInterval(pollLive, LIVE_POLL_MS);
  $("#btnLiveStart").disabled = true;
  $("#btnLiveStop").disabled = false;
}

function stopLive(clearUi = true) {
  if (live.timer) { clearInterval(live.timer); live.timer = null; }
  if (clearUi) {
    $("#btnLiveStart").disabled = false;
    $("#btnLiveStop").disabled = true;
    liveStatus("gestoppt");
  }
}

function liveStatus(txt) { const el = $("#liveStatus"); if (el) el.textContent = txt; }

async function pollLive() {
  const ids = live.items.map((i) => i.id);
  try {
    const agg = await apiFuzzAggregates(ids);
    const now = new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
    live.series.forEach((s) => {
      const a = agg[s.id];
      const ask = a && a.sell ? Number(a.sell.percentile) : null;
      const bid = a && a.buy ? Number(a.buy.percentile) : null;
      if (ask != null && bid != null && ask > 0 && bid > 0) s.points.push({ t: now, ask, bid });
      if (s.points.length > LIVE_MAX_POINTS) s.points.shift();
    });
    renderLiveTable();
    renderLiveChart();
    liveStatus(`zuletzt: ${now} · Poll alle 60 s`);
    if ($("#liveTips").checked && Date.now() - live.lastTipsAt >= LIVE_TIP_EVERY_MS) requestLiveTips();
  } catch (e) {
    liveStatus("Fehler: " + e.message);
  }
}

function renderLiveTable() {
  const tb = $("#liveTable tbody");
  if (!tb) return;
  tb.innerHTML = live.series.map((s) => {
    const p = s.points[s.points.length - 1];
    if (!p) return `<tr><td>${esc(s.name)}</td><td colspan="5" class="muted">keine Daten</td></tr>`;
    const m = stationMetrics(p.bid, p.ask);
    return `<tr><td>${esc(s.name)}</td><td>${fmt(p.bid)}</td><td>${fmt(p.ask)}</td><td>${m.spread.toFixed(1)} %</td><td class="${m.roi > 0 ? "" : "muted"}" style="color:${m.roi > 0 ? "var(--green)" : ""}">${m.roi.toFixed(1)} %</td><td>${s.points.length} Messungen</td></tr>`;
  }).join("");
}

function renderLiveChart() {
  const cv = $("#liveChart");
  if (!cv || !live.series.length) return;
  if (live.chart) { live.chart.destroy(); live.chart = null; }
  if (!live.series.some((s) => s.points.length)) return;
  const labels = live.series[0].points.map((p) => p.t);
  const datasets = [];
  live.series.forEach((s, i) => {
    const c = LIVE_COLORS[i % LIVE_COLORS.length];
    datasets.push({
      label: `${s.name} Ask`,
      data: s.points.map((p) => p.ask),
      borderColor: c, backgroundColor: c,
      pointRadius: 0, tension: 0.25, yAxisID: "y",
    });
    datasets.push({
      label: `${s.name} Bid`,
      data: s.points.map((p) => p.bid),
      borderColor: c, backgroundColor: c,
      borderDash: [6, 4], pointRadius: 0, tension: 0.25, yAxisID: "y",
    });
  });
  live.chart = new Chart(cv, {
    type: "line",
    data: { labels, datasets },
    options: {
      responsive: true, maintainAspectRatio: false, animation: false,
      scales: { y: { type: "logarithmic", title: { display: true, text: "ISK (log)" } } },
      plugins: { legend: { labels: { boxWidth: 12 } } },
    },
  });
}

async function requestLiveTips() {
  if (!state.key) {
    $("#liveTips").checked = false;
    toast("Kein NVIDIA-Key gesetzt – Einstellungen öffnen", true);
    return;
  }
  if (live.busy) return;
  if (!live.series.some((s) => s.points.length >= 2)) {
    $("#liveTipsOut").innerHTML = '<span class="muted">Sammle erst Live-Daten (mind. 2 Messungen)…</span>';
    return;
  }
  live.busy = true;
  live.lastTipsAt = Date.now();
  $("#liveTipsOut").innerHTML = '<span class="muted">Analysiere Live-Daten…</span>';
  const data = live.series.map((s) => {
    const last = s.points[s.points.length - 1];
    const first = s.points[0];
    return {
      item: s.name,
      bid_now: +last.bid.toFixed(2), ask_now: +last.ask.toFixed(2),
      bid_start: +first.bid.toFixed(2), ask_start: +first.ask.toFixed(2),
      spread_pct: +(((last.ask - last.bid) / last.ask) * 100).toFixed(1),
      messungen: s.points.length,
    };
  });
  const stName = REGIONS.find((r) => r.id === state.regionId)?.stationName || "";
  const prompt = `${contextHeader()}\nLIVE-Orderbuchdaten (Fuzzwork-Percentile, Station ${stName}, Preis in ISK):\n${JSON.stringify(data)}\n\n${TIP_RULES}\nBerücksichtige Budget und bevorzugte Haltedauer. Bei zu wenig Verlauf klar sagen, was fehlt.`;
  try {
    const answer = await nvChat([{ role: "user", content: prompt }], 700);
    $("#liveTipsOut").innerHTML = md2html(answer);
  } catch (e) {
    $("#liveTipsOut").innerHTML = `<span style="color:var(--red)">Fehler: ${esc(e.message)}</span>`;
  } finally {
    live.busy = false;
  }
}

function initLive() {
  $("#btnLiveStart").addEventListener("click", startLive);
  $("#btnLiveStop").addEventListener("click", () => stopLive());
  $("#btnLiveTipsNow").addEventListener("click", () => { live.lastTipsAt = 0; requestLiveTips(); });
  $("#liveItems").addEventListener("keydown", (e) => { if (e.key === "Enter") startLive(); });
}

/* ================= Einstellungen ================= */

function openSettings() {
  $("#setKey").value = state.key;
  $("#setBroker").value = state.broker;
  $("#setTax").value = state.tax;
  $("#setKeyStatus").textContent = "";
  $("#settingsModal").classList.remove("hidden");
}

function saveFees() {
  state.broker = Math.max(0, Number($("#setBroker").value) || 0);
  state.tax = Math.max(0, Number($("#setTax").value) || 0);
  localStorage.setItem("et_broker", state.broker);
  localStorage.setItem("et_tax", state.tax);
}

async function testKey() {
  const st = $("#setKeyStatus");
  const key = $("#setKey").value.trim();
  if (!key) { st.textContent = "Kein Key eingegeben."; st.className = "small bad"; return; }
  st.textContent = "Teste…";
  st.className = "small";
  try {
    const r = await fetch("/api/nvidia/models", { headers: { Authorization: "Bearer " + key } });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error?.message || `HTTP ${r.status}`);
    const n = (data.data || []).length;
    st.textContent = `✓ Key funktioniert (${n} Modelle verfügbar)`;
    st.className = "small ok";
  } catch (e) {
    st.textContent = "✗ " + e.message;
    st.className = "small bad";
  }
}

function initSettings() {
  $("#btnSettings").addEventListener("click", openSettings);
  $("#btnCloseSettings").addEventListener("click", () => $("#settingsModal").classList.add("hidden"));
  $("#btnSaveKey").addEventListener("click", () => {
    state.key = $("#setKey").value.trim();
    localStorage.setItem("et_key", state.key);
    saveFees();
    updateApiStatus();
    $("#settingsModal").classList.add("hidden");
    toast("Einstellungen gespeichert.");
  });
  $("#btnTestKey").addEventListener("click", testKey);
  $("#btnWipe").addEventListener("click", () => {
    for (const k of Object.keys(localStorage)) if (k.startsWith("et_")) localStorage.removeItem(k);
    location.reload();
  });
  $("#settingsModal").addEventListener("click", (e) => {
    if (e.target.id === "settingsModal") $("#settingsModal").classList.add("hidden");
  });
}

/* ================= Boot ================= */

function initAiPrefs() {
  $("#aiBudget").value = state.budget;
  $("#aiHorizon").value = state.horizon;
  $("#aiBudget").addEventListener("input", (e) => {
    state.budget = e.target.value.trim();
    localStorage.setItem("et_budget", state.budget);
  });
  $("#aiHorizon").addEventListener("change", (e) => {
    state.horizon = e.target.value;
    localStorage.setItem("et_horizon", state.horizon);
  });
}

/* ================= Dashboard (Multi-Hub Station Trading) ================= */

const DASHBOARD_CONCURRENCY = 8;
const DASHBOARD_HISTORY_CAP = 100;

async function runDashboardScan() {
  const btn = $("#btnDashboardScan");
  btn.disabled = true;
  const prog = $("#dashboardProgress");
  prog.classList.remove("hidden");
  const setProg = (pct, txt) => {
    $("#dashboardBar").style.width = pct + "%";
    $("#dashboardText").textContent = txt;
  };

  try {
    const types = scanTypeList();
    setProg(2, `Lade ${types.length} Items von allen 4 Hubs…`);

    // Aggregates für alle 4 Hubs parallel holen
    const hubData = await Promise.all(REGIONS.map(async (r) => {
      const agg = await apiFuzzAggregates(types.map((t) => t.id));
      return { region: r, agg };
    }));

    const nameById = Object.fromEntries(types.map((t) => [t.id, t.name]));

    const minRoi = Number($("#dMinRoi").value) || 0;
    const minVol = Number($("#dMinVol").value) || 0;
    const maxPrice = (Number($("#dMaxPrice").value) || 0) * 1e6;

    let rows = [];

    // Für jeden Hub und jedes Item Metriken berechnen
    for (const hub of hubData) {
      const { region, agg } = hub;
      for (const [idStr, a] of Object.entries(agg)) {
        const id = Number(idStr);
        const buyAt = a.buy ? Number(a.buy.percentile) : null;   // Kauf via Buy-Order
        const sellAt = a.sell ? Number(a.sell.percentile) : null; // Verkauf via Sell-Order
        if (!buyAt || !sellAt || buyAt <= 0 || buyAt > maxPrice) continue;
        const m = stationMetrics(buyAt, sellAt);
        if (m.roi < minRoi) continue;
        const stationVol = a.buy ? Number(a.buy.volume) || 0 : 0;
        rows.push({
          id, name: nameById[id] || `#${id}`, hub: region.name, hubId: region.id,
          buyAt, sellAt, roi: m.roi, spread: m.spread, profit: m.profit,
          stationVol, volDay: null, dayProfit: null,
        });
      }
    }

    // Volumen für Top-Kandidaten laden (parallel)
    const cand = rows.slice(0, DASHBOARD_HISTORY_CAP);
    setProg(15, `Volumen für ${cand.length} Kandidaten…`);
    let done = 0;
    const workers = Array.from({ length: DASHBOARD_CONCURRENCY }, async () => {
      while (cand.length) {
        const row = cand.shift();
        try {
          const h = await apiEsi(`markets/${row.hubId}/history/`, { type_id: row.id });
          if (Array.isArray(h) && h.length) {
            const d7 = h.slice(-7);
            row.volDay = d7.reduce((s, x) => s + x.volume, 0) / d7.length;
          } else { row.volDay = 0; }
        } catch { row.volDay = null; }
        done++;
        setProg(15 + (done / Math.max(1, DASHBOARD_HISTORY_CAP)) * 80, `Volumen ${done}/${DASHBOARD_HISTORY_CAP}…`);
      }
    });
    await Promise.all(workers);

    rows = rows.filter((r) => r.volDay == null || r.volDay >= minVol);
    for (const r of rows) r.dayProfit = r.volDay != null ? r.profit * Math.min(r.volDay, r.stationVol || Infinity) : null;

    // Nach Tagesgewinn sortieren
    rows.sort((a, b) => (b.dayProfit ?? -1) - (a.dayProfit ?? -1));

    state.dashboardResults = rows;
    renderDashboard();
    setProg(100, `Fertig: ${rows.length} Treffer`);
    if (!rows.length) $("#dashboardText").textContent = "Keine Treffer – Filter lockern?";
  } catch (e) {
    toast("Dashboard-Scan fehlgeschlagen: " + e.message, true);
    $("#dashboardText").textContent = "Fehler: " + e.message;
  } finally {
    btn.disabled = false;
    setTimeout(() => prog.classList.add("hidden"), 2500);
  }
}

function renderDashboard() {
  const tbody = $("#dashboardTable tbody");
  if (!tbody) return;
  tbody.innerHTML = (state.dashboardResults || []).slice(0, 300).map((r) =>
    `<tr class="clickable" data-id="${r.id}" data-name="${esc(r.name)}">
      <td>${esc(r.name)}</td><td>${esc(r.hub)}</td>
      <td>${fmt(r.buyAt)}</td><td>${fmt(r.sellAt)}</td>
      <td>${r.spread.toFixed(1)} %</td>
      <td style="color:${r.profit > 0 ? "var(--green)" : "var(--red)"}">${fmt(r.profit)}</td>
      <td>${r.roi.toFixed(1)} %</td>
      <td>${r.volDay != null ? fmtInt(r.volDay) : "?"}</td>
      <td style="color:var(--accent2)">${r.dayProfit != null ? fmt(r.dayProfit) : "?"}</td>
    </tr>`
  ).join("");
  $("#dashboardMeta").textContent = (state.dashboardResults || []).length ? `${state.dashboardResults.length} Treffer · 4 Hubs` : "";
}

function initDashboard() {
  $("#btnDashboardScan").addEventListener("click", runDashboardScan);
  $("#dashboardTable").addEventListener("click", (e) => {
    const row = e.target.closest("[data-id]");
    if (row) { selectItem(Number(row.dataset.id), row.dataset.name); showTab("item"); }
  });
}

/* ================= Trending (Hot / Falling) ================= */

const TRENDING_CONCURRENCY = 8;
const TRENDING_HISTORY_CAP = 120;

async function runTrending() {
  const btn = $("#btnTrendingScan");
  btn.disabled = true;
  const prog = $("#trendingProgress");
  prog.classList.remove("hidden");
  const setProg = (pct, txt) => {
    $("#trendingBar").style.width = pct + "%";
    $("#trendingText").textContent = txt;
  };

  try {
    const regionId = Number($("#tRegionSelect").value);
    const region = REGIONS.find((r) => r.id === regionId);
    const types = scanTypeList();
    const minVol = Number($("#tMinVol").value) || 0;

    setProg(2, `Lade History für ${types.length} Items (${region.name})…`);

    // History für alle Items parallel laden
    let done = 0;
    const results = [];
    const workers = Array.from({ length: TRENDING_CONCURRENCY }, async () => {
      while (types.length) {
        const t = types.shift();
        try {
          const h = await apiEsi(`markets/${regionId}/history/`, { type_id: t.id });
          if (Array.isArray(h) && h.length >= 8) { // brauchen mind. 8 Tage
            results.push({ item: t, history: h });
          }
        } catch { /* ignorieren */ }
        done++;
        if (done % 20 === 0) setProg(5 + (done / Math.max(1, TRENDING_HISTORY_CAP)) * 90, `History ${done}/${TRENDING_HISTORY_CAP}…`);
      }
    });
    await Promise.all(workers);

    // VWAP berechnen und Score
    const scored = [];
    for (const { item, history } of results) {
      // 30d VWAP (gewichtet mit Volumen)
      const last30 = history.slice(-30);
      const vol30 = last30.reduce((s, d) => s + d.volume, 0);
      const vwap30 = vol30 > 0 ? last30.reduce((s, d) => s + d.average * d.volume, 0) / vol30 : null;

      // 3d VWAP
      const last3 = history.slice(-3);
      const vol3 = last3.reduce((s, d) => s + d.volume, 0);
      const vwap3 = vol3 > 0 ? last3.reduce((s, d) => s + d.average * d.volume, 0) / vol3 : null;

      if (!vwap30 || !vwap3 || vwap30 === 0) continue;

      // Outlier-Filter: Tagespreise > 2.5× Median der 30d-Preise ausschließen
      const prices = history.slice(-30).map((d) => d.average).sort((a, b) => a - b);
      const median = prices[Math.floor(prices.length / 2)];
      const clean3 = history.slice(-3).filter((d) => d.average <= median * 2.5);
      if (clean3.length < 2) continue;

      const vwap3Clean = clean3.reduce((s, d) => s + d.average * d.volume, 0) / clean3.reduce((s, d) => s + d.volume, 0);
      const score = ((vwap3Clean / vwap30) - 1) * 100;

      // Volumen/Tag (7d)
      const vol7 = history.slice(-7).reduce((s, d) => s + d.volume, 0) / Math.min(7, history.length);
      if (vol7 < minVol) continue;

      scored.push({ item, vwap3: vwap3Clean, vwap30, score, volDay: vol7 });
    }

    // Hot: score > 0, Falling: score < 0
    const hot = scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score);
    const falling = scored.filter((s) => s.score < 0).sort((a, b) => a.score - b.score);

    state.trendingHot = hot.slice(0, 50);
    state.trendingFalling = falling.slice(0, 50);
    renderTrending();
    setProg(100, `Fertig: ${hot.length} Hot, ${falling.length} Falling`);
  } catch (e) {
    toast("Trending-Scan fehlgeschlagen: " + e.message, true);
    $("#trendingText").textContent = "Fehler: " + e.message;
  } finally {
    btn.disabled = false;
    setTimeout(() => prog.classList.add("hidden"), 2500);
  }
}

function renderTrending() {
  const renderTable = (tbodyId, data) => {
    const tbody = $(`#${tbodyId} tbody`);
    if (!tbody) return;
    tbody.innerHTML = data.map((s) =>
      `<tr class="clickable" data-id="${s.item.id}" data-name="${esc(s.item.name)}">
        <td>${esc(s.item.name)}</td>
        <td>${fmt(s.vwap3)}</td><td>${fmt(s.vwap30)}</td>
        <td style="color:${s.score > 0 ? "var(--green)" : "var(--red)"}">${s.score >= 0 ? "▲" : "▼"} ${Math.abs(s.score).toFixed(1)} %</td>
        <td>${fmtInt(s.volDay)}</td>
        <td>${s.score.toFixed(1)}</td>
      </tr>`
    ).join("");
  };
  renderTable("hotTable", state.trendingHot || []);
  renderTable("fallingTable", state.trendingFalling || []);

  // Click-Handler für beide Tabellen
  ["hotTable", "fallingTable"].forEach((id) => {
    $(`#${id}`).addEventListener("click", (e) => {
      const row = e.target.closest("[data-id]");
      if (row) { selectItem(Number(row.dataset.id), row.dataset.name); showTab("item"); }
    });
  });
}

function initTrending() {
  const sel = $("#tRegionSelect");
  sel.innerHTML = REGIONS.map((r) => `<option value="${r.id}">${esc(r.name)}</option>`).join("");
  sel.value = state.regionId;
  $("#btnTrendingScan").addEventListener("click", runTrending);
}

/* ================= Item Appraisal ================= */

// Einfacher Parser für EVE-Copy-Paste (Cargo/Hangar/Contract/Fit)
function parseAppraisalInput(text) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const items = [];
  let currentFitItem = null;

  for (const line of lines) {
    // Fit-Format: [Ship Name, Fit Name] oder [Ship Name]
    if (line.startsWith("[") && line.endsWith("]")) {
      currentFitItem = line.slice(1, -1).split(",")[0].trim();
      continue;
    }
    // Module in Fit: "Module Name, Meta Level" oder nur "Module Name"
    if (currentFitItem && line.startsWith("  ")) {
      const modName = line.trim().split(",")[0].trim();
      if (modName) items.push({ name: modName, qty: 1 });
      continue;
    }
    // Normales Format: "Item Name x 123" oder "Item Name × 123" oder "123 x Item Name"
    let m;
    if ((m = line.match(/^(.+?)\s*[x×]\s*([\d,.]+)$/i))) {
      items.push({ name: m[1].trim(), qty: parseFloat(m[2].replace(",", ".")) });
    } else if ((m = line.match(/^([\d,.]+)\s*[x×]\s*(.+)$/i))) {
      items.push({ name: m[2].trim(), qty: parseFloat(m[1].replace(",", ".")) });
    }
    // Falls nichts matcht: ignorieren
  }
  return items;
}

async function runAppraisal() {
  const text = $("#appraisalInput").value;
  const parsed = parseAppraisalInput(text);
  if (!parsed.length) { toast("Keine Items erkannt – Format prüfen (z. B. 'Tritanium x 50000')", true); return; }

  // Eindeutige Namen sammeln
  const uniqueNames = [...new Set(parsed.map((p) => p.name))];

  // Namen -> Type-IDs auflösen (lokal + ESI)
  const nameToId = {};
  for (const name of uniqueNames) {
    if (CURATED[name]) { nameToId[name] = CURATED[name]; continue; }
    // Custom items
    const custom = state.custom.find((c) => c.name.toLowerCase() === name.toLowerCase());
    if (custom) { nameToId[name] = custom.id; continue; }
    // ESI universe/ids (exakter Name)
    try {
      const res = await apiEsi("universe/ids", {}, { method: "POST", body: [name] });
      if (res && res.inventory_types && res.inventory_types.length) {
        nameToId[name] = res.inventory_types[0].id;
      }
    } catch { /* ignorieren */ }
  }

  const resolved = parsed.filter((p) => nameToId[p.name]);
  const missing = parsed.filter((p) => !nameToId[p.name]);
  if (missing.length) toast(`${missing.length} Items konnten nicht aufgelöst werden (z. B. ${missing[0].name})`, true);

  // Fuzzwork Aggregates für alle 4 Hubs parallel
  const ids = [...new Set(resolved.map((p) => nameToId[p.name]))];
  const hubData = await Promise.all(REGIONS.map(async (r) => {
    const agg = await apiFuzzAggregates(ids);
    return { region: r, agg };
  }));

  // Tabelle bauen
  let totalJitaBuy = 0;
  const rows = resolved.map((p) => {
    const id = nameToId[p.name];
    const hubCols = REGIONS.map((r) => {
      const h = hubData.find((x) => x.region.id === r.id);
      const a = h?.agg?.[id];
      const buy = a?.buy ? Number(a.buy.percentile) : null;
      const sell = a?.sell ? Number(a.sell.percentile) : null;
      if (r.id === 10000002 && buy) totalJitaBuy += buy * p.qty;
      return { buy, sell };
    });
    return { ...p, id, hubCols };
  });

  // Render
  const tbody = $("#appraisalTable tbody");
  tbody.innerHTML = rows.map((r) => {
    const hubCells = r.hubCols.map((h) =>
      `<td>${h.buy != null ? fmt(h.buy) : "–"}</td><td>${h.sell != null ? fmt(h.sell) : "–"}</td>`
    ).join("");
    const rowTotal = r.hubCols[0].buy ? fmt(r.hubCols[0].buy * r.qty) : "–";
    return `<tr><td>${esc(r.name)}</td><td>${fmtInt(r.qty)}</td>${hubCells}<td>${rowTotal}</td></tr>`;
  }).join("");

  $("#appraisalTotal").textContent = `Gesamtwert (Jita Buy): ${fmt(totalJitaBuy)} ISK  ·  ${rows.length} Items aufgelöst`;
  $("#appraisalMeta").textContent = `Stand: ${new Date().toLocaleString("de-DE")}`;
  $("#appraisalResult").classList.remove("hidden");
}

function initAppraisal() {
  $("#btnAppraisal").addEventListener("click", runAppraisal);
  $("#btnAppraisalClear").addEventListener("click", () => {
    $("#appraisalInput").value = "";
    $("#appraisalResult").classList.add("hidden");
  });
}

/* ================= Technical Indicators (RSI, MACD, Bollinger, S/R) ================= */

function calcRSI(prices, period = 14) {
  if (prices.length < period + 1) return null;
  let gains = 0, losses = 0;
  for (let i = 1; i <= period; i++) {
    const diff = prices[i] - prices[i - 1];
    if (diff >= 0) gains += diff; else losses -= diff;
  }
  let avgGain = gains / period, avgLoss = losses / period;
  const rsi = [];
  for (let i = period + 1; i < prices.length; i++) {
    const diff = prices[i] - prices[i - 1];
    const gain = diff >= 0 ? diff : 0;
    const loss = diff < 0 ? -diff : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    rsi.push(100 - 100 / (1 + rs));
  }
  return rsi; // Länge = prices.length - period - 1
}

function calcEMA(prices, period) {
  const k = 2 / (period + 1);
  const ema = [prices[0]];
  for (let i = 1; i < prices.length; i++) {
    ema.push(prices[i] * k + ema[i - 1] * (1 - k));
  }
  return ema;
}

function calcMACD(prices, fast = 12, slow = 26, signal = 9) {
  const emaFast = calcEMA(prices, fast);
  const emaSlow = calcEMA(prices, slow);
  const macdLine = emaFast.map((v, i) => v - emaSlow[i]);
  const signalLine = calcEMA(macdLine, signal);
  const histogram = macdLine.map((v, i) => v - signalLine[i]);
  return { macd: macdLine, signal: signalLine, histogram };
}

function calcBollinger(prices, period = 20, stdDev = 2) {
  const upper = [], middle = [], lower = [];
  for (let i = period - 1; i < prices.length; i++) {
    const slice = prices.slice(i - period + 1, i + 1);
    const mean = slice.reduce((s, v) => s + v, 0) / period;
    const std = Math.sqrt(slice.reduce((s, v) => s + (v - mean) ** 2, 0) / period);
    middle.push(mean);
    upper.push(mean + stdDev * std);
    lower.push(mean - stdDev * std);
  }
  return { upper, middle, lower, offset: period - 1 };
}

function findSupportResistance(prices, window = 20, threshold = 0.015) {
  // Einfache Peaks/Troughs Erkennung
  const highs = prices.map((_, i) => {
    if (i < window || i >= prices.length - window) return false;
    return prices[i] === Math.max(...prices.slice(i - window, i + window + 1));
  });
  const lows = prices.map((_, i) => {
    if (i < window || i >= prices.length - window) return false;
    return prices[i] === Math.min(...prices.slice(i - window, i + window + 1));
  });
  // Clustern zu Levels
  const levels = [];
  for (let i = 0; i < prices.length; i++) {
    if (highs[i] || lows[i]) {
      const price = prices[i];
      let found = levels.find((l) => Math.abs(l.price - price) / price < threshold);
      if (found) { found.count++; found.price = (found.price * (found.count - 1) + price) / found.count; }
      else levels.push({ price, count: 1, type: highs[i] ? "resistance" : "support" });
    }
  }
  return levels.filter((l) => l.count >= 2).sort((a, b) => b.count - a.count).slice(0, 5);
}

/* Chart mit Indicators rendern (ersetzt/erweitert renderChart) */
function renderChartWithIndicators(history) {
  const cv = $("#priceChart");
  if (!cv) return;
  if (!window.Chart) { cv.replaceWith(Object.assign(document.createElement("div"), { textContent: "Chart.js nicht geladen" })); return; }
  if (state.chart) state.chart.destroy();

  const labels = history.map((d) => d.date);
  const avg = history.map((d) => d.average);
  const high = history.map((d) => d.highest);
  const low = history.map((d) => d.lowest);

  // Indicators
  const rsi = calcRSI(avg);
  const { macd, signal, histogram } = calcMACD(avg);
  const { upper, middle, lower, offset } = calcBollinger(avg);
  const srLevels = findSupportResistance(avg);

  // RSI-Labels (später startend)
  const rsiLabels = labels.slice(14 + 1); // RSI braucht 15 Preise für ersten Wert
  // MACD-Labels
  const macdLabels = labels.slice(0); // gleiche Länge wie Preise
  // Bollinger-Labels
  const bbLabels = labels.slice(offset);

  Chart.defaults.color = "#8296b3";
  Chart.defaults.borderColor = "#26324a";

  // Haupt-Chart (Preis + Bollinger + S/R)
  const datasets = [
    {
      label: "Hoch", data: high, borderColor: "rgba(52,211,153,.25)",
      backgroundColor: "rgba(52,211,153,.08)", fill: "+1", pointRadius: 0, borderWidth: 1, tension: .15, yAxisID: "y",
    },
    {
      label: "Tief", data: low, borderColor: "rgba(248,113,113,.25)",
      pointRadius: 0, borderWidth: 1, tension: .15, yAxisID: "y",
    },
    {
      label: "Ø Preis", data: avg, borderColor: "#38bdf8",
      pointRadius: 0, borderWidth: 2, tension: .15, yAxisID: "y",
    },
    {
      label: "BB Upper", data: upper, borderColor: "rgba(245,196,81,.6)", borderDash: [4, 4],
      pointRadius: 0, borderWidth: 1, fill: false, yAxisID: "y",
    },
    {
      label: "BB Middle", data: middle, borderColor: "rgba(245,196,81,.8)", borderDash: [2, 2],
      pointRadius: 0, borderWidth: 1, fill: false, yAxisID: "y",
    },
    {
      label: "BB Lower", data: lower, borderColor: "rgba(245,196,81,.6)", borderDash: [4, 4],
      pointRadius: 0, borderWidth: 1, fill: "-1", backgroundColor: "rgba(245,196,81,.05)", yAxisID: "y",
    },
    {
      label: "Volumen", data: history.map((d) => d.volume), type: "bar",
      backgroundColor: "rgba(245,196,81,.35)", yAxisID: "y1", borderWidth: 0,
    },
  ];

  // S/R Lines als Annotation-Plugins (Chart.js 4)
  const annotations = {};
  srLevels.forEach((l, i) => {
    annotations[`sr${i}`] = {
      type: "line", mode: "horizontal", scale: "y",
      value: l.price,
      borderColor: l.type === "resistance" ? "rgba(248,113,113,.8)" : "rgba(52,211,153,.8)",
      borderWidth: 1, borderDash: [6, 3],
      label: { content: `${l.type === "resistance" ? "Widerstand" : "Support"} ~${fmt(l.price)}`, enabled: true, position: "center", backgroundColor: l.type === "resistance" ? "rgba(248,113,113,.9)" : "rgba(52,211,153,.9)", color: "white" },
    };
  });

  state.chart = new Chart(cv, {
    type: "line",
    data: { labels, datasets },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { labels: { boxWidth: 12 } },
        tooltip: { callbacks: { label: (ctx) => `${ctx.dataset.label}: ${ctx.dataset.yAxisID === "y1" ? fmtInt(ctx.parsed.y) : fmt(ctx.parsed.y)} ISK` } },
        annotation: { annotations },
      },
      scales: {
        x: { ticks: { maxTicksLimit: 12, maxRotation: 0 } },
        y: { position: "left", ticks: { callback: (v) => fmt(v) } },
        y1: { position: "right", grid: { drawOnChartArea: false }, ticks: { callback: (v) => fmt(v) } },
      },
    },
  });

  // RSI + MACD Mini-Charts unten drunter rendern (einfache Canvas-Drawings)
  renderMiniIndicators(rsiLabels, rsi, macdLabels, macd, signal, histogram);
}

function renderMiniIndicators(rsiLabels, rsi, macdLabels, macd, signal, histogram) {
  const container = $("#priceChart").parentElement;
  // Alten Mini-Container entfernen
  const old = container.querySelector(".mini-indicators");
  if (old) old.remove();

  const wrap = document.createElement("div");
  wrap.className = "mini-indicators";
  wrap.style.cssText = "display:flex;gap:16px;margin-top:12px;flex-wrap:wrap";
  wrap.innerHTML = `
    <canvas id="miniRSI" width="400" height="100" style="flex:1;min-width:280px;background:var(--bg2);border:1px solid var(--border);border-radius:6px"></canvas>
    <canvas id="miniMACD" width="400" height="100" style="flex:1;min-width:280px;background:var(--bg2);border:1px solid var(--border);border-radius:6px"></canvas>
  `;
  container.appendChild(wrap);

  const ctxR = $("#miniRSI").getContext("2d");
  const ctxM = $("#miniMACD").getContext("2d");

  // RSI zeichnen
  drawLineChart(ctxR, rsiLabels, [{ data: rsi, color: "#38bdf8", label: "RSI (14)" }], 0, 100, [30, 70]);
  // MACD zeichnen
  drawLineChart(ctxM, macdLabels, [
    { data: macd, color: "#38bdf8", label: "MACD" },
    { data: signal, color: "#f472b6", label: "Signal" },
  ], null, null, [0]);
  // Histogramm als Balken
  if (histogram.length) {
    const barW = ctxM.canvas.width / histogram.length;
    histogram.forEach((v, i) => {
      const x = i * barW;
      const h = Math.abs(v) * 50; // Skalierung
      const y = ctxM.canvas.height / 2;
      ctxM.fillStyle = v >= 0 ? "rgba(52,211,153,.7)" : "rgba(248,113,113,.7)";
      ctxM.fillRect(x, v >= 0 ? y - h : y, barW * 0.8, h);
    });
  }
}

function drawLineChart(ctx, labels, series, minY, maxY, hlines = []) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.font = "10px system-ui";
  ctx.fillStyle = "#8296b3";

  // Y-Skala
  const allVals = series.flatMap((s) => s.data);
  const yMin = minY != null ? minY : Math.min(...allVals);
  const yMax = maxY != null ? maxY : Math.max(...allVals);
  const yRange = yMax - yMin || 1;
  const yScale = (val) => h - ((val - yMin) / yRange) * h * 0.9 - h * 0.05;

  // Horizontale Linien
  hlines.forEach((y) => {
    const py = yScale(y);
    ctx.strokeStyle = "rgba(255,255,255,.1)";
    ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(w, py); ctx.stroke();
  });

  // Linien
  series.forEach((s) => {
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    s.data.forEach((v, i) => {
      const x = (i / Math.max(1, s.data.length - 1)) * w;
      const y = yScale(v);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    // Label
    ctx.fillStyle = s.color;
    ctx.fillText(s.label, 6, 14);
  });
}

/* ================= Init (erweitert) ================= */

function init() {
  initRegionSelects();
  initTabs();
  initSearch();
  initSettings();
  initAiPrefs();
  initLive();
  initDashboard();
  initTrending();
  initAppraisal();
  renderRecent();
  updateApiStatus();
  renderModelInfo();

  $("#stationSelect").addEventListener("change", (e) => {
    state.stationId = Number(e.target.value);
    localStorage.setItem("et_station", state.stationId);
  });
  $("#btnArbitrage").addEventListener("click", runArbitrage);
  $("#btnScan").addEventListener("click", runScan);
  $("#fSort").addEventListener("change", () => { sortScanRows(); renderScan(); });
  $("#scanTable").addEventListener("click", (e) => {
    const row = e.target.closest("[data-id]");
    if (row) { selectItem(Number(row.dataset.id), row.dataset.name); showTab("item"); }
  });
  $("#modelSelect").addEventListener("change", (e) => {
    state.model = e.target.value;
    localStorage.setItem("et_model", state.model);
    renderModelInfo();
  });
  $("#btnLoadModels").addEventListener("click", loadModels);
  $("#btnAiItem").addEventListener("click", aiAnalyzeItem);
  $("#btnAiScan").addEventListener("click", aiAnalyzeScan);
  $("#btnAiStrategy").addEventListener("click", aiStrategy);
  $("#btnCopyAi").addEventListener("click", () => {
    if ($("#btnCopyAi")._text) navigator.clipboard.writeText($("#btnCopyAi")._text).then(() => toast("In Zwischenablage kopiert."));
  });

  // renderChart durch Version mit Indicators ersetzen
  window.renderChart = renderChartWithIndicators;

  if (!window.Chart) console.warn("Chart.js nicht geladen – Charts deaktiviert.");
}

document.addEventListener("DOMContentLoaded", init);
