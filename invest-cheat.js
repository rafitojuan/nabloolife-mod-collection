/* [mod] Investment Insider & Manipulator for NaBlooLife (Insider Roleplay Edition)
 *
 * Mod menu melayang (FAB 💹) khusus sistem Investment bawaan NaBlooLife.
 * 3 Tab Roleplay:
 *   1. Insider — Scanner 100% akurat (Top Gainer & Crash Alert + tombol Trade langsung)
 *   2. Market  — Whale Pump & Dump (Flash Crash, Pump harga live, Rig return tahun depan, Revive aset mati)
 *   3. Shield  — Offshore Tax Shield (hapus jejak audit / 0% pajak), kontrol Financial Advisor & Anti-Default Bonds
 *
 * Tanpa spawn uang/unit gratis — tetap trading pakai modal sendiri lewat UI game asli.
 * Kompatibel dengan Mod Loader APK mobile & desktop; aman berdampingan dengan cheat.js & futbol-cheat.js.
 */
(() => {
  "use strict";

  if (window.FL_INVEST_CHEAT) return;

  const VERSION = "1.0.0";
  const POS_STORAGE_KEY = "nl_ic_fab_pos_v1";
  const MARKET_TYPES = ["stocks", "crypto", "penny", "funds"];
  const DEFAULT_TAX_RATE = 0.111;
  const DEFAULT_NEWS_ACC = 0.65;

  // ------------------------------------------------------------------ helpers
  const clamp = (v, min, max) => Math.max(min, Math.min(max, Number(v) || 0));
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const getState = () => (typeof state !== "undefined" && state ? state : window.state || null);

  function fmtMoney(n) {
    const num = Number(n) || 0;
    if (typeof usd === "function") {
      try {
        return usd(Math.round(num));
      } catch {
        // fallback below
      }
    }
    const sign = num < 0 ? "-" : "";
    return sign + "$" + Math.round(Math.abs(num)).toLocaleString("en-US");
  }

  function fmtPrice(p) {
    const num = Number(p) || 0;
    if (num === 0) return "$0";
    if (num < 0.001) return "$" + num.toFixed(6);
    if (num < 1) return "$" + num.toFixed(4);
    if (num < 100) return "$" + num.toFixed(2);
    return "$" + Math.round(num).toLocaleString("en-US");
  }

  function fmtPct(r) {
    const pct = (Number(r) || 0) * 100;
    const sign = pct >= 0 ? "+" : "";
    if (Math.abs(pct) >= 100) return `${sign}${Math.round(pct)}%`;
    return `${sign}${pct.toFixed(1)}%`;
  }

  function getInv(autoInit = false) {
    const st = getState();
    if (!st) return null;
    if (window.INVEST && typeof window.INVEST.state === "function") {
      if (st.inv || autoInit) {
        try {
          return window.INVEST.state();
        } catch {
          // fallback
        }
      }
    }
    return st.inv || null;
  }

  function getCatalog(inv) {
    const items = [];
    const seen = new Set();
    const heldSet = new Set((inv && Array.isArray(inv.hold) ? inv.hold : []).filter((h) => h && !h.bond).map((h) => h.id));
    if (window.INVEST && typeof window.INVEST.list === "function") {
      MARKET_TYPES.forEach((type) => {
        try {
          const list = window.INVEST.list(type) || [];
          list.forEach((a) => {
            if (!a || !a.id || seen.has(a.id)) return;
            seen.add(a.id);
            const sec = inv && inv.sec ? inv.sec[a.id] : null;
            if (!sec) return;
            items.push({
              id: a.id,
              name: a.name || a.id,
              tick: a.tick || a.id,
              type: a.type || type,
              asset: a,
              sec,
            });
          });
        } catch {
          // ignore
        }
      });
    }
    // Include extra sec entries only if currently held or dead (for Revive), or if INVEST.list is unavailable
    const hasListApi = !!(window.INVEST && typeof window.INVEST.list === "function");
    if (inv && inv.sec) {
      Object.keys(inv.sec).forEach((id) => {
        if (seen.has(id)) return;
        const sec = inv.sec[id];
        if (!sec || typeof sec !== "object") return;
        if (hasListApi && !sec.dead && !heldSet.has(id)) return;
        let name = id;
        let tick = id;
        let type = sec.state ? "crypto" : "stocks";
        if (window.INVEST && typeof window.INVEST.coinInfo === "function") {
          try {
            const ci = window.INVEST.coinInfo(id);
            if (ci && ci.name) {
              name = ci.name;
              tick = ci.tick || id;
            }
          } catch {
            // ignore
          }
        }
        items.push({ id, name, tick, type, asset: null, sec });
      });
    }
    return items;
  }

  function getHeldIds(inv) {
    const map = new Map();
    if (!inv || !Array.isArray(inv.hold)) return map;
    inv.hold.forEach((h) => {
      if (!h || h.bond || !h.id) return;
      const sec = inv.sec && inv.sec[h.id];
      const val = sec ? (Number(h.units) || 0) * (Number(sec.price) || 0) : 0;
      const cur = map.get(h.id) || { units: 0, cost: 0, value: 0 };
      cur.units += Number(h.units) || 0;
      cur.cost += Number(h.cost) || 0;
      cur.value += val;
      map.set(h.id, cur);
    });
    return map;
  }

  function getPortfolioWorth(inv) {
    if (window.INVEST && typeof window.INVEST.worth === "function") {
      try {
        return Number(window.INVEST.worth()) || 0;
      } catch {
        // fallback
      }
    }
    if (!inv || !Array.isArray(inv.hold)) return 0;
    return inv.hold.reduce((sum, h) => {
      if (!h) return sum;
      if (h.bond) return sum + (Number(h.cost) || 0);
      const sec = inv.sec && inv.sec[h.id];
      return sum + (sec ? (Number(h.units) || 0) * (Number(sec.price) || 0) : 0);
    }, 0);
  }

  function applyLivePrice(sec, newPrice, isCrypto) {
    const minP = isCrypto ? 1e-6 : 0.01;
    const p = Math.max(minP, Number(newPrice) || minP);
    sec.dead = false;
    sec.prevDay = sec.price || p;
    sec.price = p;
    sec.anchor = p;
    sec.walk = 0;
    if (Array.isArray(sec.hist)) {
      sec.hist.push(p);
      const maxLen = isCrypto ? 720 : 60;
      if (sec.hist.length > maxLen) sec.hist = sec.hist.slice(-maxLen);
    } else {
      sec.hist = [sec.prevDay, p];
    }
  }

  function applyNextReturn(sec, retRatio, isCrypto) {
    const r = clamp(retRatio, -0.95, 20);
    sec.dead = false;
    sec.next = r;
    if (isCrypto) {
      sec.nstate = r >= 2 ? "mania" : r >= 0.25 ? "rally" : r <= -0.4 ? "crash" : "normal";
    }
  }

  function refreshGameUI() {
    if (typeof renderStats === "function") {
      try {
        renderStats();
      } catch {
        // ignore
      }
    }
  }

  function boot() {
    if (!document.body || !getState()) {
      return setTimeout(boot, 80);
    }
    try {
      init();
    } catch (e) {
      console.warn("[invest-cheat] init error", e);
    }
  }

  function init() {
    if (document.getElementById("icFab")) return;

    let activeTab = "insider";
    let insiderFilter = "ALL";
    let marketFilter = "ALL";
    let marketSearch = "";
    let selectedAssetId = null;
    let autoTaxShield = false;
    let savedTaxRate =
      window.INVEST && window.INVEST.CFG && typeof window.INVEST.CFG.taxRate === "number"
        ? window.INVEST.CFG.taxRate
        : DEFAULT_TAX_RATE;
    let savedNewsAcc =
      window.INVEST && window.INVEST.CFG && typeof window.INVEST.CFG.newsAccuracy === "number"
        ? window.INVEST.CFG.newsAccuracy
        : DEFAULT_NEWS_ACC;

    // Auto-clear tax evasion trail while Auto-Shield is active
    setInterval(() => {
      if (!autoTaxShield) return;
      const inv = getInv(false);
      if (inv && Array.isArray(inv.evaded) && inv.evaded.length) {
        inv.evaded = [];
      }
    }, 1500);

    // ------------------------------------------------------------------ styles
    const style = document.createElement("style");
    style.id = "icCheatCss";
    style.textContent = `
      #icFab {
        position: fixed; z-index: var(--z-safe, 9990);
        right: 14px; bottom: calc(214px + env(safe-area-inset-bottom, 0px));
        width: 50px; height: 50px; border-radius: 50%;
        border: 2px solid rgba(245, 158, 11, .75);
        background: linear-gradient(145deg, #2d2310, #161209); color: #fff;
        font-size: 22px; line-height: 46px; text-align: center; padding: 0;
        cursor: grab; box-shadow: 0 4px 16px rgba(0,0,0,.58), inset 0 1px 0 rgba(255,255,255,.15);
        touch-action: none; user-select: none; transition: transform .12s ease;
        display: flex; align-items: center; justify-content: center;
      }
      #icFab:active { transform: scale(.92); }
      #icBackdrop {
        position: fixed; inset: 0; z-index: var(--z-modal-back, 9994);
        background: rgba(0,0,0,.6); display: none; backdrop-filter: blur(2px);
      }
      #icPanel {
        position: fixed; z-index: var(--z-modal, 9995); left: 50%; top: 50%;
        transform: translate(-50%, -50%); width: min(378px, 94vw);
        max-height: calc(85vh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px));
        display: none; flex-direction: column;
        background: #11151c; color: #eef2f7; border-radius: 16px;
        border: 1px solid #2b3240;
        box-shadow: 0 16px 46px rgba(0,0,0,.76); overflow: hidden;
        font-family: system-ui, -apple-system, sans-serif;
      }
      #icPanel * { box-sizing: border-box; }
      #icPanel .ic-head {
        display: flex; align-items: center; justify-content: space-between;
        padding: 12px 14px 10px; background: linear-gradient(180deg, #231d12, #171510);
        border-bottom: 1px solid #392f1c; cursor: grab; touch-action: none;
      }
      #icPanel .ic-head:active { cursor: grabbing; }
      #icPanel .ic-title {
        display: flex; align-items: center; gap: 7px;
        font-weight: 800; font-size: 14.5px; letter-spacing: .02em; color: #fef3c7;
      }
      #icPanel .ic-badge {
        font-size: 10px; font-weight: 800; padding: 2px 6px; border-radius: 999px;
        background: rgba(245, 158, 11, .18); color: #fbbf24; border: 1px solid rgba(251, 191, 36, .35);
      }
      #icPanel .ic-close {
        width: 32px; height: 32px; border-radius: 50%; border: none;
        background: #2b313e; color: #fff; font-size: 15px; cursor: pointer;
        display: flex; align-items: center; justify-content: center;
      }
      #icPanel .ic-summary {
        padding: 8px 13px; background: #0d1016; border-bottom: 1px solid #212835;
        font-size: 11.5px; color: #9aa7ba; display: flex; align-items: center;
        justify-content: space-between; gap: 8px; flex-wrap: wrap;
      }
      #icPanel .ic-summary strong { color: #f8fafc; }
      #icPanel .ic-mini-btn {
        padding: 4px 8px; border-radius: 7px; border: 1px solid #59441d;
        background: #2a2111; color: #fcd34d; font-size: 11px; font-weight: 700; cursor: pointer;
      }
      #icPanel .ic-tabs {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px;
        padding: 8px 10px; background: #11151c; border-bottom: 1px solid #212835;
      }
      #icPanel .ic-tab {
        border: none; cursor: pointer; padding: 8px 4px; border-radius: 9px;
        background: #1b212c; color: #94a3b8; font-size: 11.5px; font-weight: 800;
        text-transform: uppercase; letter-spacing: .04em; transition: all .12s ease;
      }
      #icPanel .ic-tab.active {
        background: linear-gradient(135deg, #f59e0b, #d97706); color: #1f1402;
      }
      #icPanel .ic-body {
        padding: 11px 13px 16px; overflow-y: auto; -webkit-overflow-scrolling: touch; flex: 1;
      }
      #icPanel .ic-sec-title {
        font-size: 10.5px; font-weight: 800; text-transform: uppercase;
        letter-spacing: .07em; color: #fbbf24; margin: 12px 0 7px;
      }
      #icPanel .ic-sec-title:first-child { margin-top: 2px; }
      #icPanel .ic-chips {
        display: flex; gap: 5px; flex-wrap: wrap; margin-bottom: 8px;
      }
      #icPanel .ic-chip {
        padding: 5px 9px; border-radius: 999px; border: 1px solid #2c3545;
        background: #181e28; color: #94a3b8; font-size: 11px; font-weight: 700; cursor: pointer;
      }
      #icPanel .ic-chip.active {
        background: #332711; border-color: #f59e0b; color: #fde68a;
      }
      #icPanel .ic-grid {
        display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-bottom: 8px;
      }
      #icPanel .ic-grid-3 {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-bottom: 8px;
      }
      #icPanel .ic-btn {
        display: flex; align-items: center; justify-content: center; gap: 5px;
        width: 100%; min-height: 38px; padding: 8px 9px; border-radius: 9px;
        border: 1px solid #2b3444; background: #1c2330; color: #f1f5f9;
        cursor: pointer; font-size: 12px; font-weight: 700; text-align: center;
        transition: background .12s ease, transform .08s ease;
      }
      #icPanel .ic-btn:active { transform: scale(.97); background: #293346; }
      #icPanel .ic-btn.up {
        background: linear-gradient(135deg, #059669, #047857); border-color: #10b981; color: #ecfdf5;
      }
      #icPanel .ic-btn.dn {
        background: linear-gradient(135deg, #b91c1c, #991b1b); border-color: #ef4444; color: #fef2f2;
      }
      #icPanel .ic-btn.gold {
        background: linear-gradient(135deg, #b45309, #92400e); border-color: #f59e0b; color: #fffbeb;
      }
      #icPanel .ic-btn.on {
        background: #13392a; border-color: #10b981; color: #6ee7b7;
      }
      #icPanel .ic-btn.wide { grid-column: 1 / -1; }
      #icPanel .ic-list {
        border: 1px solid #232b38; border-radius: 10px; background: #0d1117;
        overflow: hidden; margin-bottom: 8px;
      }
      #icPanel .ic-list.scroll { max-height: 185px; overflow-y: auto; }
      #icPanel .ic-item {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 8px 10px; border-bottom: 1px solid #1a212e; font-size: 12px;
      }
      #icPanel .ic-item:last-child { border-bottom: none; }
      #icPanel .ic-item.pick { cursor: pointer; }
      #icPanel .ic-item.pick:active { background: #1a2332; }
      #icPanel .ic-item.sel { background: #261f10; border-left: 3px solid #f59e0b; }
      #icPanel .ic-item.warn-hold { background: #2b1317; border-left: 3px solid #ef4444; }
      #icPanel .ic-meta { font-size: 10.5px; color: #8c9bb0; margin-top: 2px; }
      #icPanel .ic-right {
        display: flex; align-items: center; gap: 6px; flex-shrink: 0;
      }
      #icPanel .ic-pct {
        font-size: 11.5px; font-weight: 800; padding: 3px 6px; border-radius: 6px;
        white-space: nowrap;
      }
      #icPanel .ic-pct.pos { background: rgba(16, 185, 129, .16); color: #34d399; }
      #icPanel .ic-pct.neg { background: rgba(239, 68, 68, .16); color: #f87171; }
      #icPanel .ic-trade-btn {
        padding: 5px 8px; border-radius: 7px; border: 1px solid #354358;
        background: #1f2937; color: #e2e8f0; font-size: 11px; font-weight: 700; cursor: pointer;
      }
      #icPanel .ic-trade-btn:active { background: #334155; }
      #icPanel .ic-card {
        padding: 10px 11px; border-radius: 10px; background: #161c26;
        border: 1px solid #2a3444; margin-bottom: 8px;
      }
      #icPanel .ic-row {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 7px 10px; border-radius: 9px; background: #171d27;
        border: 1px solid #242d3c; margin-bottom: 6px;
      }
      #icPanel .ic-row-lbl { font-size: 12px; font-weight: 700; color: #cbd5e1; }
      #icPanel .ic-step { display: flex; align-items: center; gap: 4px; }
      #icPanel .ic-step button {
        min-width: 30px; height: 28px; border-radius: 7px; border: 1px solid #2d3849;
        background: #232c3b; color: #fff; font-size: 11px; font-weight: 800; cursor: pointer;
        padding: 0 6px;
      }
      #icPanel .ic-val {
        font-size: 12px; font-weight: 800; color: #fbbf24; padding: 3px 7px;
        border-radius: 6px; background: #0e131a; border: 1px solid #2a3342;
        min-width: 40px; text-align: center;
      }
      #icPanel .ic-input {
        width: 100%; padding: 9px 10px; border-radius: 9px;
        border: 1px solid #303a4c; background: #0d1118; color: #fff;
        font-size: 13px; margin-bottom: 7px; outline: none;
      }
      #icPanel .ic-note {
        font-size: 11px; color: #8392a6; line-height: 1.45; margin: 5px 0 2px;
      }
      #icPanel .ic-warn {
        padding: 10px 11px; border-radius: 10px; background: #261d10;
        border: 1px solid #78350f; color: #fde68a; font-size: 12px;
        line-height: 1.45; margin-bottom: 10px;
      }
      #icToast {
        padding: 8px 12px; background: #261d0f; border-top: 1px solid #6b4e18;
        color: #fde68a; font-size: 11.5px; font-weight: 700; display: none; text-align: center;
      }
      #icAskBackdrop {
        position: fixed; inset: 0; z-index: var(--z-modal-top, 9998);
        background: rgba(0,0,0,.62); display: none;
      }
      #icAsk {
        position: fixed; z-index: calc(var(--z-modal-top, 9998) + 1); left: 50%; top: 50%;
        transform: translate(-50%, -50%); width: min(295px, 88vw);
        background: #191f2a; color: #fff; border-radius: 14px; padding: 15px;
        border: 1px solid #344054; box-shadow: 0 12px 36px rgba(0,0,0,.78);
        font-family: system-ui, sans-serif; display: none;
      }
      #icAsk .ica-label { font-size: 13px; font-weight: 700; margin-bottom: 8px; }
      #icAsk input {
        width: 100%; box-sizing: border-box; padding: 9px 10px; border-radius: 9px;
        border: 1px solid #3b4a62; background: #0d1218; color: #fff; font-size: 16px;
        margin-bottom: 10px;
      }
      #icAsk .ica-row { display: flex; gap: 8px; }
      #icAsk .ica-row button {
        flex: 1; padding: 9px; border-radius: 9px; border: none; cursor: pointer;
        font-size: 13px; font-weight: 700;
      }
      #icAsk .ica-cancel { background: #2b3444; color: #fff; }
      #icAsk .ica-ok { background: #f59e0b; color: #1c1202; }
      @media (pointer: coarse) {
        #icPanel .ic-close { width: 40px; height: 40px; }
        #icPanel .ic-btn { min-height: 42px; }
      }
    `;
    document.head.appendChild(style);

    // ------------------------------------------------------------------ prompt modal
    const askBackdrop = document.createElement("div");
    askBackdrop.id = "icAskBackdrop";
    const askBox = document.createElement("div");
    askBox.id = "icAsk";
    askBox.innerHTML = `
      <div class="ica-label"></div>
      <input type="text" />
      <div class="ica-row">
        <button class="ica-cancel" type="button">Batal</button>
        <button class="ica-ok" type="button">Terapkan</button>
      </div>
    `;
    document.body.appendChild(askBackdrop);
    document.body.appendChild(askBox);
    const askLabel = askBox.querySelector(".ica-label");
    const askInput = askBox.querySelector("input");
    let askResolve = null;

    function closeAsk(val) {
      askBox.style.display = "none";
      askBackdrop.style.display = "none";
      if (askResolve) {
        const fn = askResolve;
        askResolve = null;
        fn(val);
      }
    }
    askBox.querySelector(".ica-cancel").addEventListener("click", () => closeAsk(null));
    askBox.querySelector(".ica-ok").addEventListener("click", () => closeAsk(askInput.value));
    askBackdrop.addEventListener("click", () => closeAsk(null));
    askInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") closeAsk(askInput.value);
      if (e.key === "Escape") closeAsk(null);
    });

    function ask(label, defVal, mode = "decimal") {
      askLabel.textContent = label;
      askInput.setAttribute("inputmode", mode);
      askInput.value = defVal == null ? "" : String(defVal);
      askBackdrop.style.display = "block";
      askBox.style.display = "block";
      fitModals();
      setTimeout(() => {
        askInput.focus();
        askInput.select();
      }, 15);
      return new Promise((res) => (askResolve = res));
    }

    // ------------------------------------------------------------------ FAB & Panel
    const fab = document.createElement("button");
    fab.id = "icFab";
    fab.type = "button";
    fab.setAttribute("aria-label", "Investment Insider Menu");
    fab.innerHTML = `<span aria-hidden="true">💹</span>`;

    try {
      const saved = JSON.parse(localStorage.getItem(POS_STORAGE_KEY) || "null");
      if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.top)) {
        fab.style.left = `${clamp(saved.left, 4, Math.max(4, innerWidth - 54))}px`;
        fab.style.top = `${clamp(saved.top, 4, Math.max(4, innerHeight - 54))}px`;
        fab.style.right = "auto";
        fab.style.bottom = "auto";
      }
    } catch {
      // ignore
    }

    const backdrop = document.createElement("div");
    backdrop.id = "icBackdrop";

    const panel = document.createElement("div");
    panel.id = "icPanel";
    panel.innerHTML = `
      <div class="ic-head">
        <div class="ic-title">💹 Market Insider <span class="ic-badge">ROLEPLAY v${VERSION}</span></div>
        <button class="ic-close" type="button" aria-label="Tutup">✕</button>
      </div>
      <div class="ic-summary"></div>
      <div class="ic-tabs">
        <button class="ic-tab active" type="button" data-tab="insider">Insider</button>
        <button class="ic-tab" type="button" data-tab="market">Market</button>
        <button class="ic-tab" type="button" data-tab="shield">Shield</button>
      </div>
      <div class="ic-body"></div>
      <div id="icToast"></div>
    `;

    const summaryEl = panel.querySelector(".ic-summary");
    const tabsEl = panel.querySelector(".ic-tabs");
    const bodyEl = panel.querySelector(".ic-body");
    const toastEl = panel.querySelector("#icToast");
    let toastTimer = null;

    function toast(msg) {
      toastEl.textContent = msg;
      toastEl.style.display = "block";
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toastEl.style.display = "none";
      }, 2600);
    }

    function fitModals() {
      const vv = window.visualViewport;
      const h = vv ? vv.height : innerHeight;
      const y0 = vv ? vv.offsetTop : 0;
      const maxH = Math.max(180, h - 24) + "px";
      panel.style.maxHeight = maxH;
      if (!panel.style.left) panel.style.top = `${y0 + h / 2}px`;
      askBox.style.maxHeight = maxH;
      if (!askBox.style.left) askBox.style.top = `${y0 + h / 2}px`;
    }
    if (window.visualViewport) window.visualViewport.addEventListener("resize", fitModals);

    function openPanel() {
      backdrop.style.display = "block";
      panel.style.display = "flex";
      fitModals();
      renderTab();
    }

    function closePanel() {
      backdrop.style.display = "none";
      panel.style.display = "none";
    }

    panel.querySelector(".ic-close").addEventListener("click", closePanel);
    backdrop.addEventListener("click", closePanel);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && panel.style.display !== "none" && askBox.style.display === "none") closePanel();
    });

    tabsEl.querySelectorAll(".ic-tab").forEach((t) => {
      t.addEventListener("click", () => {
        activeTab = t.dataset.tab;
        tabsEl.querySelectorAll(".ic-tab").forEach((x) => x.classList.toggle("active", x === t));
        renderTab();
      });
    });

    // ------------------------------------------------------------------ UI builders
    function el(tag, cls, html) {
      const d = document.createElement(tag);
      if (cls) d.className = cls;
      if (html != null) d.innerHTML = html;
      return d;
    }

    function secTitle(parent, text) {
      parent.appendChild(el("div", "ic-sec-title", esc(text)));
    }

    function mkBtn(parent, label, onClick, cls = "") {
      const b = el("button", `ic-btn ${cls}`.trim());
      b.type = "button";
      b.textContent = label;
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        onClick();
      });
      parent.appendChild(b);
      return b;
    }

    function openAssetTrade(item) {
      if (!item || !item.asset || !window.INVEST || typeof window.INVEST.investCard !== "function") {
        toast("Buka menu Assets → Investments untuk trading aset ini.");
        return;
      }
      closePanel();
      try {
        window.INVEST.investCard(item.asset);
      } catch (e) {
        console.warn("[invest-cheat] investCard", e);
        if (typeof window.INVEST.open === "function") window.INVEST.open();
      }
    }

    function renderSummary() {
      const st = getState();
      const inv = getInv(false);
      summaryEl.innerHTML = "";
      const cash = st ? Number(st.money) || 0 : 0;
      if (!inv) {
        summaryEl.appendChild(el("span", "", `Cash: <strong>${esc(fmtMoney(cash))}</strong> · Pasar belum aktif`));
        const b = el("button", "ic-mini-btn", "Aktifkan Pasar");
        b.type = "button";
        b.addEventListener("click", () => {
          getInv(true);
          renderTab();
          toast("✅ Data pasar investasi dimuat!");
        });
        summaryEl.appendChild(b);
        return;
      }
      const worth = getPortfolioWorth(inv);
      const evCount = Array.isArray(inv.evaded) ? inv.evaded.length : 0;
      summaryEl.appendChild(
        el(
          "span",
          "",
          `Port: <strong>${esc(fmtMoney(worth))}</strong> · Cash: ${esc(fmtMoney(cash))}${evCount ? ` · ⚠️ Tax: ${evCount}` : ""}`,
        ),
      );
      if (window.INVEST && typeof window.INVEST.open === "function") {
        const b = el("button", "ic-mini-btn", "Buka Invest");
        b.type = "button";
        b.addEventListener("click", () => {
          closePanel();
          window.INVEST.open();
        });
        summaryEl.appendChild(b);
      }
    }

    // ------------------------------------------------------------------ TAB 1: INSIDER (ORACLE)
    function renderInsiderTab(inv) {
      if (!inv) {
        bodyEl.appendChild(
          el(
            "div",
            "ic-warn",
            "Pasar investasi belum diinisialisasi di kehidupan ini. Tap <b>Aktifkan Pasar</b> di atas atau buka <b>Assets → Investments</b>.",
          ),
        );
        return;
      }

      const chips = el("div", "ic-chips");
      [
        ["ALL", "Semua"],
        ["stocks", "Stocks"],
        ["crypto", "Crypto"],
        ["penny", "Penny"],
        ["funds", "Funds"],
      ].forEach(([val, lbl]) => {
        const c = el("button", `ic-chip${insiderFilter === val ? " active" : ""}`, lbl);
        c.type = "button";
        c.addEventListener("click", () => {
          insiderFilter = val;
          renderTab();
        });
        chips.appendChild(c);
      });
      bodyEl.appendChild(chips);

      const all = getCatalog(inv).filter((x) => !x.sec.dead && (insiderFilter === "ALL" || x.type === insiderFilter));
      const heldMap = getHeldIds(inv);

      // 1) Holding crash warnings first!
      const riskyHolds = all
        .filter((x) => heldMap.has(x.id) && (Number(x.sec.next) || 0) <= -0.15)
        .sort((a, b) => (Number(a.sec.next) || 0) - (Number(b.sec.next) || 0));

      if (riskyHolds.length) {
        secTitle(bodyEl, `🚨 Peringatan Holding Bakal Anjlok (${riskyHolds.length})`);
        const box = el("div", "ic-list");
        riskyHolds.forEach((x) => {
          const h = heldMap.get(x.id);
          const row = el("div", "ic-item warn-hold");
          const stateBadge = x.sec.nstate ? ` · ${String(x.sec.nstate).toUpperCase()}` : "";
          row.innerHTML = `
            <div>
              <strong>${esc(x.name)}</strong> <span class="ic-meta">(${esc(x.tick)})</span>
              <div class="ic-meta">Holding: ${esc(fmtMoney(h.value))} · Harga: ${esc(fmtPrice(x.sec.price))}${esc(stateBadge)}</div>
            </div>
          `;
          const right = el("div", "ic-right");
          right.appendChild(el("span", "ic-pct neg", esc(fmtPct(x.sec.next))));
          if (x.asset) {
            const tb = el("button", "ic-trade-btn", "Jual ↗");
            tb.type = "button";
            tb.addEventListener("click", () => openAssetTrade(x));
            right.appendChild(tb);
          }
          row.appendChild(right);
          box.appendChild(row);
        });
        bodyEl.appendChild(box);
      }

      // 2) Top Bullish Insider Picks
      const gainers = all
        .filter((x) => (Number(x.sec.next) || 0) > 0)
        .sort((a, b) => (Number(b.sec.next) || 0) - (Number(a.sec.next) || 0))
        .slice(0, 10);

      secTitle(bodyEl, "🚀 Bocoran Top Gainer Tahun Depan (100% Akurat)");
      if (!gainers.length) {
        bodyEl.appendChild(el("div", "ic-note", "Tidak ada aset naik di kategori ini."));
      } else {
        const box = el("div", "ic-list");
        gainers.forEach((x) => {
          const isHeld = heldMap.has(x.id);
          const row = el("div", "ic-item");
          const stateBadge = x.sec.nstate ? ` · ${String(x.sec.nstate).toUpperCase()}` : "";
          row.innerHTML = `
            <div>
              <strong>${esc(x.name)}</strong>${isHeld ? " 💼" : ""}
              <div class="ic-meta">${esc(x.type.toUpperCase())} · ${esc(fmtPrice(x.sec.price))}${esc(stateBadge)}</div>
            </div>
          `;
          const right = el("div", "ic-right");
          right.appendChild(el("span", "ic-pct pos", esc(fmtPct(x.sec.next))));
          if (x.asset) {
            const tb = el("button", "ic-trade-btn", "Trade ↗");
            tb.type = "button";
            tb.addEventListener("click", () => openAssetTrade(x));
            right.appendChild(tb);
          }
          row.appendChild(right);
          box.appendChild(row);
        });
        bodyEl.appendChild(box);
      }

      // 3) Worst Crashes / Failed alerts
      const losers = all
        .filter((x) => (Number(x.sec.next) || 0) < -0.15)
        .sort((a, b) => (Number(a.sec.next) || 0) - (Number(b.sec.next) || 0))
        .slice(0, 6);

      secTitle(bodyEl, "⚠️ Aset Bakal Crash / Rug-Pull");
      if (!losers.length) {
        bodyEl.appendChild(el("div", "ic-note", "Tidak ada crash besar terdeteksi di kategori ini."));
      } else {
        const box = el("div", "ic-list");
        losers.forEach((x) => {
          const row = el("div", "ic-item");
          const stateBadge = x.sec.nstate ? ` · ${String(x.sec.nstate).toUpperCase()}` : "";
          row.innerHTML = `
            <div>
              <strong>${esc(x.name)}</strong>
              <div class="ic-meta">${esc(x.type.toUpperCase())} · ${esc(fmtPrice(x.sec.price))}${esc(stateBadge)}</div>
            </div>
          `;
          const right = el("div", "ic-right");
          right.appendChild(el("span", "ic-pct neg", esc(fmtPct(x.sec.next))));
          row.appendChild(right);
          box.appendChild(row);
        });
        bodyEl.appendChild(box);
      }

      // 4) Financial News accuracy boost
      if (window.INVEST && window.INVEST.CFG) {
        secTitle(bodyEl, "Jaringan Informan (Financial News)");
        const acc100 = window.INVEST.CFG.newsAccuracy >= 0.99;
        const g = el("div", "ic-grid");
        mkBtn(
          g,
          acc100 ? "📰 Akurasi Koran: 100% (ON)" : "📰 Upgrade Koran ke 100%",
          () => {
            if (acc100) {
              window.INVEST.CFG.newsAccuracy = savedNewsAcc;
              toast(`Akurasi Financial News dikembalikan ke ${Math.round(savedNewsAcc * 100)}%.`);
            } else {
              window.INVEST.CFG.newsAccuracy = 1.0;
              toast("✅ Financial News sekarang 100% akurat mulai tahun depan!");
            }
            renderTab();
          },
          (acc100 ? "on " : "gold ") + "wide",
        );
        bodyEl.appendChild(g);
      }
    }

    // ------------------------------------------------------------------ TAB 2: MARKET (PUMP & DUMP)
    function renderMarketTab(inv) {
      if (!inv) {
        bodyEl.appendChild(el("div", "ic-warn", "Aktifkan pasar dulu di bar atas untuk mulai manipulasi market."));
        return;
      }

      // Macro Market Health
      secTitle(bodyEl, "Sentimen Pasar Makro");
      [
        ["stockHealth", "Stock Market Health"],
        ["bondHealth", "Bond Market Health"],
      ].forEach(([key, label]) => {
        const cur = Math.round(Number(inv[key]) || 50);
        const row = el("div", "ic-row");
        row.appendChild(el("span", "ic-row-lbl", label));
        const step = el("div", "ic-step");
        const bLow = el("button", "", "10");
        bLow.type = "button";
        bLow.addEventListener("click", () => {
          inv[key] = 10;
          refreshGameUI();
          renderTab();
          toast(`📉 ${label} ditekan ke 10 (Bearish)`);
        });
        const vEl = el("span", "ic-val", String(cur));
        const bMid = el("button", "", "50");
        bMid.type = "button";
        bMid.addEventListener("click", () => {
          inv[key] = 50;
          refreshGameUI();
          renderTab();
          toast(`${label} = 50 (Netral)`);
        });
        const bMax = el("button", "", "99");
        bMax.type = "button";
        bMax.addEventListener("click", () => {
          inv[key] = 99;
          refreshGameUI();
          renderTab();
          toast(`🚀 ${label} didongkrak ke 99 (Bullish)!`);
        });
        step.append(bLow, vEl, bMid, bMax);
        row.appendChild(step);
        bodyEl.appendChild(row);
      });

      // Asset Picker for Whale Ops
      secTitle(bodyEl, "Pilih Target Aset (Pump & Dump)");
      const heldMap = getHeldIds(inv);
      const catalog = getCatalog(inv);
      const liveAssets = catalog.filter((x) => !x.sec.dead);

      if (!selectedAssetId || !liveAssets.some((x) => x.id === selectedAssetId)) {
        const firstHeld = liveAssets.find((x) => heldMap.has(x.id));
        selectedAssetId = firstHeld ? firstHeld.id : liveAssets[0] ? liveAssets[0].id : null;
      }

      const chips = el("div", "ic-chips");
      [
        ["ALL", "Semua"],
        ["HELD", `Holdings (${heldMap.size})`],
        ["stocks", "Stocks"],
        ["crypto", "Crypto"],
        ["penny", "Penny"],
        ["funds", "Funds"],
      ].forEach(([val, lbl]) => {
        const c = el("button", `ic-chip${marketFilter === val ? " active" : ""}`, lbl);
        c.type = "button";
        c.addEventListener("click", () => {
          marketFilter = val;
          renderTab();
        });
        chips.appendChild(c);
      });
      bodyEl.appendChild(chips);

      const search = el("input", "ic-input");
      search.type = "search";
      search.placeholder = "Cari ticker / nama (BTC, AAPL, Tesla...)";
      search.value = marketSearch;
      search.addEventListener("input", () => {
        marketSearch = search.value;
        populateList();
      });
      bodyEl.appendChild(search);

      const listEl = el("div", "ic-list scroll");
      bodyEl.appendChild(listEl);

      const deckEl = el("div", "");
      bodyEl.appendChild(deckEl);

      function populateList() {
        listEl.innerHTML = "";
        const q = marketSearch.trim().toLowerCase();
        const filtered = liveAssets
          .filter((x) => {
            if (marketFilter === "HELD" && !heldMap.has(x.id)) return false;
            if (marketFilter !== "ALL" && marketFilter !== "HELD" && x.type !== marketFilter) return false;
            if (!q) return true;
            return (
              x.name.toLowerCase().includes(q) ||
              x.tick.toLowerCase().includes(q) ||
              x.id.toLowerCase().includes(q)
            );
          })
          .slice(0, 50);

        if (!filtered.length) {
          listEl.appendChild(el("div", "ic-item", "Tidak ada aset cocok."));
          return;
        }
        filtered.forEach((x) => {
          const isSel = x.id === selectedAssetId;
          const isHeld = heldMap.has(x.id);
          const row = el("div", `ic-item pick${isSel ? " sel" : ""}`);
          const nextNum = Number(x.sec.next) || 0;
          row.innerHTML = `
            <div>
              <strong>${esc(x.name)}</strong>${isHeld ? " 💼" : ""}
              <div class="ic-meta">${esc(x.tick)} · ${esc(fmtPrice(x.sec.price))}</div>
            </div>
            <span class="ic-pct ${nextNum >= 0 ? "pos" : "neg"}">Next: ${esc(fmtPct(nextNum))}</span>
          `;
          row.addEventListener("click", () => {
            selectedAssetId = x.id;
            populateList();
            renderDeck();
          });
          listEl.appendChild(row);
        });
      }

      function renderDeck() {
        deckEl.innerHTML = "";
        const item = liveAssets.find((x) => x.id === selectedAssetId);
        if (!item) return;

        const sec = item.sec;
        const isCrypto = item.type === "crypto";
        const held = heldMap.get(item.id);

        const card = el("div", "ic-card");
        card.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px">
            <div>
              <strong style="font-size:13.5px;color:#fef3c7">${esc(item.name)}</strong>
              <div class="ic-meta">Harga: <b style="color:#fff">${esc(fmtPrice(sec.price))}</b> · Tahun depan: <b>${esc(fmtPct(sec.next))}</b>${held ? ` · Kamu pegang ${esc(fmtMoney(held.value))}` : ""}</div>
            </div>
          </div>
        `;
        if (item.asset) {
          mkBtn(card, `⚡ Buka Trade ${item.tick} (Beli / Jual) ↗`, () => openAssetTrade(item), "gold wide");
        }

        const lblLive = el("div", "ic-sec-title", "Manipulasi Harga Live (Seketika)");
        card.appendChild(lblLive);
        const gLive = el("div", "ic-grid-3");
        mkBtn(
          gLive,
          "📉 Crash -80%",
          () => {
            applyLivePrice(sec, sec.price * 0.2, isCrypto);
            refreshGameUI();
            renderTab();
            toast(`📉 ${item.tick} flash crash -80% ke ${fmtPrice(sec.price)} — saatnya serok!`);
          },
          "dn",
        );
        mkBtn(
          gLive,
          "📉 Dip -40%",
          () => {
            applyLivePrice(sec, sec.price * 0.6, isCrypto);
            refreshGameUI();
            renderTab();
            toast(`📉 ${item.tick} turun -40% ke ${fmtPrice(sec.price)}`);
          },
          "dn",
        );
        mkBtn(
          gLive,
          "📈 Pump 2x",
          () => {
            applyLivePrice(sec, sec.price * 2, isCrypto);
            refreshGameUI();
            renderTab();
            toast(`📈 ${item.tick} dipump 2x ke ${fmtPrice(sec.price)}!`);
          },
          "up",
        );
        mkBtn(
          gLive,
          "🚀 Moon 5x",
          () => {
            applyLivePrice(sec, sec.price * 5, isCrypto);
            refreshGameUI();
            renderTab();
            toast(`🚀 ${item.tick} dipump 5x ke ${fmtPrice(sec.price)}!`);
          },
          "up",
        );
        mkBtn(
          gLive,
          "🌕 Whale 10x",
          () => {
            applyLivePrice(sec, sec.price * 10, isCrypto);
            refreshGameUI();
            renderTab();
            toast(`🌕 ${item.tick} dipump 10x ke ${fmtPrice(sec.price)}!`);
          },
          "up",
        );
        mkBtn(gLive, "✏️ Harga…", async () => {
          const raw = await ask(`Set harga live ${item.name} ($):`, sec.price);
          if (raw === null) return;
          const n = parseFloat(raw);
          if (!Number.isFinite(n) || n <= 0) return;
          applyLivePrice(sec, n, isCrypto);
          refreshGameUI();
          renderTab();
          toast(`✅ Harga ${item.tick} diset ke ${fmtPrice(sec.price)}`);
        });
        card.appendChild(gLive);

        const lblNext = el("div", "ic-sec-title", "Rig Return Tahun Depan (Saat Age Up)");
        card.appendChild(lblNext);
        const gNext = el("div", "ic-grid-3");
        mkBtn(
          gNext,
          "Rig +150%",
          () => {
            applyNextReturn(sec, 1.5, isCrypto);
            renderTab();
            toast(`✅ ${item.tick} di-rig +150% untuk tahun depan!`);
          },
          "up",
        );
        mkBtn(
          gNext,
          "Mania +400%",
          () => {
            applyNextReturn(sec, 4.0, isCrypto);
            renderTab();
            toast(`🚀 ${item.tick} di-rig MANIA +400% tahun depan!`);
          },
          "up",
        );
        mkBtn(
          gNext,
          "Crash -75%",
          () => {
            applyNextReturn(sec, -0.75, isCrypto);
            renderTab();
            toast(`📉 ${item.tick} di-rig CRASH -75% tahun depan!`);
          },
          "dn",
        );
        mkBtn(
          gNext,
          "✏️ Custom % Tahun Depan…",
          async () => {
            const raw = await ask(`Set return tahun depan ${item.tick} (%, mis. 250 atau -60):`, Math.round((sec.next || 0) * 100));
            if (raw === null) return;
            const pct = parseFloat(raw);
            if (!Number.isFinite(pct)) return;
            applyNextReturn(sec, pct / 100, isCrypto);
            renderTab();
            toast(`✅ Return tahun depan ${item.tick} = ${fmtPct(sec.next)}`);
          },
          "wide",
        );
        card.appendChild(gNext);

        if (isCrypto) {
          card.appendChild(
            el(
              "div",
              "ic-note",
              "Tips Kripto Historis (≤2026): saat Age Up game memakai histori harga nyata. Gunakan tombol <b>Crash/Pump Live</b> sebelum beli/jual untuk efek instan.",
            ),
          );
        }
        deckEl.appendChild(card);
      }

      populateList();
      renderDeck();

      // Revive dead/failed assets
      const deadList = catalog.filter((x) => x.sec && x.sec.dead);
      if (deadList.length) {
        secTitle(bodyEl, `⚡ Revive Aset Bangkrut (${deadList.length})`);
        const dBox = el("div", "ic-list scroll");
        deadList.slice(0, 20).forEach((x) => {
          const row = el("div", "ic-item");
          row.innerHTML = `<div><strong>${esc(x.name)}</strong><div class="ic-meta">${esc(x.tick)} · FAILED</div></div>`;
          const rb = el("button", "ic-trade-btn", "Revive");
          rb.type = "button";
          rb.addEventListener("click", () => {
            applyLivePrice(x.sec, x.type === "crypto" ? 1 : 5, x.type === "crypto");
            x.sec.nstate = "recovery";
            x.sec.next = 0.5;
            refreshGameUI();
            renderTab();
            toast(`⚡ ${x.name} dihidupkan kembali!`);
          });
          row.appendChild(rb);
          dBox.appendChild(row);
        });
        bodyEl.appendChild(dBox);
      }
    }

    // ------------------------------------------------------------------ TAB 3: SHIELD (TAX, ADVISOR, BONDS)
    function renderShieldTab(inv) {
      if (!inv) {
        bodyEl.appendChild(el("div", "ic-warn", "Aktifkan pasar dulu di bar atas untuk mengakses Tax Shield & Advisor."));
        return;
      }

      const evaded = Array.isArray(inv.evaded) ? inv.evaded : [];
      const auditChance = Math.min(60, evaded.length * 12);
      const evadedTax = evaded.reduce((s, e) => s + (Number(e.tax) || 0), 0);
      const taxZero = window.INVEST && window.INVEST.CFG && window.INVEST.CFG.taxRate === 0;

      secTitle(bodyEl, "Tax Shield & Anti-Audit");
      const taxCard = el("div", "ic-card");
      taxCard.innerHTML = `
        <div style="font-size:12px;margin-bottom:8px;line-height:1.5">
          Riwayat Mangkir Pajak (7 thn): <strong>${evaded.length} kasus</strong><br>
          Peluang Kena Audit/Penjara: <strong style="color:${auditChance ? "#f87171" : "#34d399"}">${auditChance}%</strong>
          ${evadedTax ? ` · Pajak Tertunggak: <strong>${esc(fmtMoney(evadedTax))}</strong>` : ""}
        </div>
      `;
      const gTax = el("div", "ic-grid");
      mkBtn(
        gTax,
        evaded.length ? `🧹 Hapus ${evaded.length} Jejak Audit` : "🧹 Jejak Audit Bersih (0)",
        () => {
          inv.evaded = [];
          renderTab();
          toast("✅ Semua catatan tax evasion dihapus! Risiko audit = 0%.");
        },
        (evaded.length ? "gold " : "on ") + "wide",
      );
      mkBtn(
        gTax,
        autoTaxShield ? "🛡️ Auto-Wipe Audit: ON" : "🛡️ Auto-Wipe Audit: OFF",
        () => {
          autoTaxShield = !autoTaxShield;
          if (autoTaxShield) inv.evaded = [];
          renderTab();
          toast(autoTaxShield ? "✅ Auto-Wipe Audit aktif — aman pilih 'Don't report'!" : "Auto-Wipe Audit dimatikan.");
        },
        autoTaxShield ? "on" : "",
      );
      if (window.INVEST && window.INVEST.CFG) {
        mkBtn(
          gTax,
          taxZero ? "🏝️ Tax Haven 0%: ON" : "🏝️ Tax Haven 0%: OFF",
          () => {
            if (taxZero) {
              window.INVEST.CFG.taxRate = savedTaxRate;
              toast(`Pajak profit kembali normal (${(savedTaxRate * 100).toFixed(1)}%).`);
            } else {
              window.INVEST.CFG.taxRate = 0;
              toast("🏝️ Offshore Tax Haven aktif — pajak jual profit = $0!");
            }
            renderTab();
          },
          taxZero ? "on" : "",
        );
      }
      taxCard.appendChild(gTax);
      bodyEl.appendChild(taxCard);

      // Financial Advisor
      secTitle(bodyEl, "Financial Advisor");
      if (inv.adv && inv.adv.p) {
        const adv = inv.adv;
        const advCard = el("div", "ic-card");
        advCard.innerHTML = `
          <div style="font-size:12px;margin-bottom:8px;line-height:1.5">
            Advisor: <strong>${esc(adv.p.first)} ${esc(adv.p.last)}</strong><br>
            Komisi (Fee): <strong>${((Number(adv.fee) || 0) * 100).toFixed(1)}%</strong> · Relasi: <strong>${Math.round(Number(adv.p.rel) || 0)}%</strong> · Cash Kelolaan: <strong>${esc(fmtMoney(adv.cash || 0))}</strong>
          </div>
        `;
        const gAdv = el("div", "ic-grid");
        mkBtn(
          gAdv,
          "💸 Nolkan Komisi (0%)",
          () => {
            adv.fee = 0;
            renderTab();
            toast("✅ Komisi Financial Advisor diset 0%!");
          },
          adv.fee === 0 ? "on" : "",
        );
        mkBtn(
          gAdv,
          "🤝 Max Relasi & Anti-Resign",
          () => {
            adv.p.rel = 100;
            adv.warn = 0;
            adv.lowYears = 0;
            renderTab();
            toast("✅ Relasi Advisor 100% & bebas resign!");
          },
          "up",
        );
        advCard.appendChild(gAdv);
        bodyEl.appendChild(advCard);
      } else {
        const gNoAdv = el("div", "ic-grid");
        mkBtn(
          gNoAdv,
          "👔 Buka Menu Financial Advisor",
          () => {
            if (window.INVEST && typeof window.INVEST.openAdvisor === "function") {
              closePanel();
              window.INVEST.openAdvisor();
            } else {
              toast("Buka Assets → Investments → Financial Advisor.");
            }
          },
          "wide",
        );
        bodyEl.appendChild(gNoAdv);
      }

      // Bonds Protection
      const bonds = (inv.hold || []).filter((h) => h && h.bond);
      secTitle(bodyEl, `Obligasi / Bonds (${bonds.length} aktif)`);
      if (!bonds.length) {
        bodyEl.appendChild(el("div", "ic-note", "Belum ada bond aktif. Beli bond di menu Investments jika ingin proteksi anti-default."));
      } else {
        const gBond = el("div", "ic-grid");
        mkBtn(
          gBond,
          "🛡️ Anti-Default Semua Bond",
          () => {
            bonds.forEach((b) => {
              if (b.bond) b.bond.def = 0;
            });
            renderTab();
            toast(`✅ Risiko default ${bonds.length} bond diset 0%!`);
          },
          "up wide",
        );
        mkBtn(
          gBond,
          "⚡ Percepat Jatuh Tempo (Tahun Depan)",
          () => {
            const st = getState();
            const nextAge = (Number(st && st.age) || 18) + 1;
            bonds.forEach((b) => {
              b.mat = Math.min(Number(b.mat) || nextAge, nextAge);
            });
            renderTab();
            toast("✅ Semua bond akan jatuh tempo saat Age Up berikutnya!");
          },
          "gold wide",
        );
        bodyEl.appendChild(gBond);
      }
    }

    function renderTab() {
      renderSummary();
      bodyEl.innerHTML = "";
      const inv = getInv(false);
      if (activeTab === "insider") renderInsiderTab(inv);
      else if (activeTab === "market") renderMarketTab(inv);
      else if (activeTab === "shield") renderShieldTab(inv);
    }

    // ------------------------------------------------------------------ mount & drag
    document.body.appendChild(backdrop);
    document.body.appendChild(panel);
    document.body.appendChild(fab);

    fab.addEventListener("click", () => {
      if (fab.dataset.dragged === "1") {
        fab.dataset.dragged = "0";
        return;
      }
      if (panel.style.display === "none" || !panel.style.display) openPanel();
      else closePanel();
    });

    const DRAG_THRESHOLD = 8;
    let tracking = false,
      dragging = false,
      startX = 0,
      startY = 0,
      offX = 0,
      offY = 0;

    fab.addEventListener("pointerdown", (e) => {
      tracking = true;
      dragging = false;
      fab.dataset.dragged = "0";
      startX = e.clientX;
      startY = e.clientY;
      const r = fab.getBoundingClientRect();
      offX = e.clientX - r.left;
      offY = e.clientY - r.top;
      try {
        fab.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    });
    fab.addEventListener("pointermove", (e) => {
      if (!tracking) return;
      if (!dragging) {
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (dx * dx + dy * dy < DRAG_THRESHOLD * DRAG_THRESHOLD) return;
        dragging = true;
        fab.dataset.dragged = "1";
        fab.style.cursor = "grabbing";
      }
      const left = clamp(e.clientX - offX, 4, Math.max(4, innerWidth - 54));
      const top = clamp(e.clientY - offY, 4, Math.max(4, innerHeight - 54));
      fab.style.left = `${left}px`;
      fab.style.top = `${top}px`;
      fab.style.right = "auto";
      fab.style.bottom = "auto";
    });
    const endFabDrag = () => {
      if (dragging) {
        try {
          localStorage.setItem(
            POS_STORAGE_KEY,
            JSON.stringify({ left: parseFloat(fab.style.left), top: parseFloat(fab.style.top) }),
          );
        } catch {
          // ignore
        }
      }
      tracking = false;
      dragging = false;
      fab.style.cursor = "grab";
    };
    fab.addEventListener("pointerup", endFabDrag);
    fab.addEventListener("pointercancel", endFabDrag);

    const panelHead = panel.querySelector(".ic-head");
    let pTrack = false,
      pDrag = false,
      pStartX = 0,
      pStartY = 0,
      pOffX = 0,
      pOffY = 0;

    panelHead.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".ic-close")) return;
      pTrack = true;
      pDrag = false;
      pStartX = e.clientX;
      pStartY = e.clientY;
      const r = panel.getBoundingClientRect();
      pOffX = e.clientX - r.left;
      pOffY = e.clientY - r.top;
      try {
        panelHead.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    });
    panelHead.addEventListener("pointermove", (e) => {
      if (!pTrack) return;
      if (!pDrag) {
        const dx = e.clientX - pStartX;
        const dy = e.clientY - pStartY;
        if (dx * dx + dy * dy < DRAG_THRESHOLD * DRAG_THRESHOLD) return;
        pDrag = true;
        const r = panel.getBoundingClientRect();
        panel.style.transform = "none";
        panel.style.left = `${r.left}px`;
        panel.style.top = `${r.top}px`;
      }
      const left = clamp(e.clientX - pOffX, 4, Math.max(4, innerWidth - panel.offsetWidth - 4));
      const top = clamp(e.clientY - pOffY, 4, Math.max(4, innerHeight - panel.offsetHeight - 4));
      panel.style.left = `${left}px`;
      panel.style.top = `${top}px`;
    });
    const endPanelDrag = () => {
      pTrack = false;
      pDrag = false;
    };
    panelHead.addEventListener("pointerup", endPanelDrag);
    panelHead.addEventListener("pointercancel", endPanelDrag);

    window.FL_INVEST_CHEAT = {
      version: VERSION,
      open: openPanel,
      close: closePanel,
      refresh: renderTab,
    };

    console.log(`[invest-cheat] v${VERSION} loaded`);
  }

  boot();
})();
