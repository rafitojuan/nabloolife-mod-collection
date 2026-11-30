/* [mod] Currency Formatter & FX Polish for NaBlooLife
 *
 * Merapikan tampilan mata uang di seluruh game:
 *   - Patch kurs Eurozone (26 negara €) ke FL_FX.RATES agar tidak fallback 1:1
 *   - Perbaiki bug tanda minus bawaan ($-5,000 -> -$5,000) & hapus desimal pada mata uang non-sen (Rp, ¥, ₩, ₫)
 *   - 4 Mode Format: Compact (K/M/B/T/Q/Qi/Sx), Compact M+ (tanpa K), Indonesia (Rb/Jt/M/T/Q), & Full Digits
 *   - Pilihan jumlah desimal (0/1/2, otomatis hilangkan .00), pemisah ribuan (Auto/Koma/Titik), & Override Mata Uang
 *   - Terintegrasi langsung di Main Menu ("Currency Format") tanpa tombol melayang tambahan
 *
 * Standalone .js compatible with mobile APK & desktop Mod Loader.
 */
(() => {
  "use strict";

  if (window.FL_CUR_FMT) return;

  const VERSION = "1.0.0";
  const STORAGE_KEY = "nl_cur_fmt_v1";

  const EUROZONE = [
    "at", "be", "cy", "de", "ee", "es", "fi", "fr", "gr", "hr", "ie", "it",
    "lt", "lu", "lv", "mt", "nl", "pt", "si", "sk", "ad", "mc", "sm", "va", "me", "xk",
  ];

  const DOT_LOCALES = new Set([
    "id", "de", "es", "it", "nl", "pt", "br", "ar", "cl", "co", "dk", "no", "tr", "vn", "be", "at", "gr", "hr", "si", "rs", "ro",
  ]);

  const NO_DEC_COUNTRIES = new Set([
    "id", "jp", "kr", "vn", "ir", "lb", "sy", "cl", "co", "py", "ug", "tz", "mg", "rw", "kh", "la", "mm", "gn", "km", "so",
  ]);

  const OVERRIDE_PRESETS = [
    { id: "auto", label: "Auto (Follow Country)", sym: "", rate: null },
    { id: "us", label: "US Dollar ($)", sym: "$", rate: 1 },
    { id: "id", label: "Indonesian Rupiah (Rp)", sym: "Rp ", rate: 15800 },
    { id: "de", label: "Euro (€)", sym: "€", rate: 0.92 },
    { id: "gb", label: "British Pound (£)", sym: "£", rate: 0.79 },
    { id: "jp", label: "Japanese Yen (¥)", sym: "¥", rate: 156 },
    { id: "sg", label: "Singapore Dollar (S$)", sym: "S$", rate: 1.34 },
    { id: "my", label: "Malaysian Ringgit (RM)", sym: "RM ", rate: 4.7 },
    { id: "kr", label: "South Korean Won (₩)", sym: "₩", rate: 1330 },
  ];

  const SUFFIX_INTL = [
    [1e21, "Sx"],
    [1e18, "Qi"],
    [1e15, "Q"],
    [1e12, "T"],
    [1e9, "B"],
    [1e6, "M"],
    [1e3, "K"],
  ];

  const SUFFIX_ID = [
    [1e18, "Ktn"],
    [1e15, "Kdr"],
    [1e12, "T"],
    [1e9, "M"],
    [1e6, "Jt"],
    [1e3, "Rb"],
  ];

  // ------------------------------------------------------------------ config
  const DEFAULT_CFG = {
    mode: "compact_k", // "compact_k" | "compact_m" | "indo" | "full"
    decimals: 2,       // 0 | 1 | 2
    sep: "auto",       // "auto" | "comma" | "dot"
    override: "auto",  // "auto" | country code in OVERRIDE_PRESETS
  };

  function loadCfg() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (raw && typeof raw === "object") {
        return { ...DEFAULT_CFG, ...raw };
      }
    } catch {
      // ignore
    }
    return { ...DEFAULT_CFG };
  }

  let cfg = loadCfg();
  function saveCfg() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch {
      // ignore
    }
  }

  // ------------------------------------------------------------------ helpers
  const st = () => (typeof state !== "undefined" && state ? state : window.state || null);
  const isOldEraNow = () => {
    const s = st();
    return (typeof isOldEra === "function" && isOldEra()) || (s && s.era === "1800s");
  };

  function patchEurozoneRates() {
    if (window.FL_FX && window.FL_FX.RATES) {
      EUROZONE.forEach((cc) => {
        if (!window.FL_FX.RATES[cc]) window.FL_FX.RATES[cc] = 0.92;
      });
    }
  }

  function activeCountry() {
    if (cfg.override && cfg.override !== "auto") return cfg.override;
    const s = st();
    return (s && s.country) || "us";
  }

  function activeSymbol() {
    if (cfg.override && cfg.override !== "auto") {
      const p = OVERRIDE_PRESETS.find((x) => x.id === cfg.override);
      if (p && p.sym) return p.sym;
    }
    if (typeof cur === "function") {
      try {
        return cur();
      } catch {
        // fallback
      }
    }
    const C = typeof CURRENCY !== "undefined" ? CURRENCY : window.CURRENCY;
    return (C && C[activeCountry()]) || "$";
  }

  function activeRate() {
    if (isOldEraNow()) return 1;
    if (cfg.override && cfg.override !== "auto") {
      const p = OVERRIDE_PRESETS.find((x) => x.id === cfg.override);
      if (p && p.rate) return p.rate;
    }
    if (window.FL_FX && typeof window.FL_FX.rate === "function") {
      return window.FL_FX.rate(activeCountry());
    }
    return 1;
  }

  function useDotThousands() {
    if (cfg.sep === "dot") return true;
    if (cfg.sep === "comma") return false;
    if (cfg.mode === "indo") return true;
    return DOT_LOCALES.has(activeCountry());
  }

  function isZeroDecimalCurrency() {
    const cc = activeCountry();
    if (NO_DEC_COUNTRIES.has(cc)) return true;
    if (window.FL_FX && typeof window.FL_FX.info === "function") {
      try {
        return !!window.FL_FX.info(cc).whole;
      } catch {
        // ignore
      }
    }
    return false;
  }

  function formatNumberRaw(absLocal) {
    const dotTh = useDotThousands();
    const decSep = dotTh ? "," : ".";
    const thSep = dotTh ? "." : ",";
    const decPlaces = Math.max(0, Math.min(2, Number(cfg.decimals) || 0));

    const addThousands = (intStr) => intStr.replace(/\B(?=(\d{3})+(?!\d))/g, thSep);

    if (cfg.mode === "full") {
      const whole = isZeroDecimalCurrency() || Math.abs(absLocal - Math.round(absLocal)) < 1e-6;
      if (whole || decPlaces === 0) {
        return addThousands(String(Math.round(absLocal)));
      }
      const fixed = absLocal.toFixed(decPlaces).split(".");
      const frac = fixed[1].replace(/0+$/, "");
      return frac ? `${addThousands(fixed[0])}${decSep}${frac}` : addThousands(fixed[0]);
    }

    const table = cfg.mode === "indo" ? SUFFIX_ID : SUFFIX_INTL;
    const minThreshold = cfg.mode === "compact_m" ? 1e6 : 1e3;

    if (absLocal >= minThreshold) {
      for (const [div, suf] of table) {
        if (absLocal >= div) {
          const scaled = absLocal / div;
          // Trim trailing zeros so 1.00B -> 1B, 1.50B -> 1.5B, 1.25B -> 1.25B
          const fixed = scaled.toFixed(decPlaces);
          const clean = decPlaces > 0 ? fixed.replace(/\.?0+$/, "") : fixed;
          return (dotTh ? clean.replace(".", decSep) : clean) + suf;
        }
      }
    }

    // Below threshold: clean integer (or 2 decimals for small non-whole currencies)
    const whole = isZeroDecimalCurrency() || Math.abs(absLocal - Math.round(absLocal)) < 1e-6;
    if (whole || absLocal >= 100) {
      return addThousands(String(Math.round(absLocal)));
    }
    const fixed = absLocal.toFixed(Math.min(2, Math.max(1, decPlaces))).split(".");
    const frac = fixed[1].replace(/0+$/, "");
    return frac ? `${addThousands(fixed[0])}${decSep}${frac}` : addThousands(fixed[0]);
  }

  // Format from USD amount (game internal unit) -> formatted number WITHOUT symbol (for fmtCompact)
  function formatCompactValue(usdVal) {
    const base = Number(usdVal) || 0;
    const rate = activeRate();
    const local = rate === 1 ? base : base * rate;
    const sign = local < 0 ? "-" : "";
    return sign + formatNumberRaw(Math.abs(local));
  }

  // Format from USD amount -> full currency string WITH symbol and proper negative sign placement
  function formatMoney(usdVal) {
    const base = Number(usdVal) || 0;
    const rate = activeRate();
    const local = rate === 1 ? base : base * rate;
    const sign = local < 0 ? "-" : "";
    return sign + activeSymbol() + formatNumberRaw(Math.abs(local));
  }

  // Format an ALREADY-LOCAL number (e.g. parsed from DOM text emitted by game's const usd())
  function formatLocalNumber(localVal, symbolOverride) {
    const sign = localVal < 0 ? "-" : "";
    const sym = symbolOverride || activeSymbol();
    return sign + sym + formatNumberRaw(Math.abs(localVal));
  }

  // ------------------------------------------------------------------ DOM rewriter for lexical const usd() outputs
  const origTextMap = new WeakMap();
  const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "INPUT", "TEXTAREA", "SELECT", "OPTION", "CODE", "PRE"]);

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function parseGameNumber(numStr, suf) {
    const cleaned = numStr.replace(/,/g, "");
    const n = parseFloat(cleaned);
    if (!Number.isFinite(n)) return null;
    const mult = { K: 1e3, M: 1e6, B: 1e9, T: 1e12, Q: 1e15, Qi: 1e18, Sx: 1e21 }[suf || ""] || 1;
    return n * mult;
  }

  function getGameSymbolNow() {
    if (typeof cur === "function") {
      try {
        return cur();
      } catch {
        // fallback
      }
    }
    const s = st();
    const C = typeof CURRENCY !== "undefined" ? CURRENCY : window.CURRENCY;
    return (s && C && C[s.country]) || "$";
  }

  function getGameRateNow() {
    if (isOldEraNow()) return 1;
    const s = st();
    if (window.FL_FX && typeof window.FL_FX.rate === "function") {
      return window.FL_FX.rate((s && s.country) || "us");
    }
    return 1;
  }

  function rewriteMoneyString(rawText) {
    const gameSym = getGameSymbolNow();
    const symTrim = gameSym.trim();
    if (!symTrim || !rawText.includes(symTrim)) return rawText;

    // Matches: -Rp 1,000,000 | Rp -5,000 | $1.25B | $-500 | €10,000.50
    const symPat = escapeRegex(symTrim);
    const re = new RegExp(`(-)?${symPat}\\s*(-)?(\\d{1,3}(?:,\\d{3})*(?:\\.\\d+)?|\\d+(?:\\.\\d+)?)(Q|T|B|M|K)?\\b`, "g");

    const gameRate = getGameRateNow();
    const targetRate = activeRate();
    const ratio = gameRate > 0 ? targetRate / gameRate : 1;

    return rawText.replace(re, (full, sign1, sign2, numStr, suf) => {
      const parsed = parseGameNumber(numStr, suf);
      if (parsed === null) return full;
      const isNeg = !!(sign1 || sign2);
      const localVal = (isNeg ? -parsed : parsed) * ratio;
      return formatLocalNumber(localVal);
    });
  }

  function processTextNode(node) {
    if (!node || node.nodeType !== 3) return;
    const parent = node.parentElement;
    if (!parent || SKIP_TAGS.has(parent.tagName)) return;
    if (parent.closest && parent.closest("#money, #cash, #fcPanel, #icPanel, #cheatPanel")) return;

    const current = node.nodeValue || "";
    if (!current || !/\d/.test(current)) return;

    let base = origTextMap.get(node);
    if (base == null) {
      base = current;
      origTextMap.set(node, base);
    }
    const next = rewriteMoneyString(base);
    if (next !== current) {
      node.nodeValue = next;
    }
  }

  function scanElement(root) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      processTextNode(n);
    }
  }

  function updateHeaderBalances() {
    const s = st();
    if (!s) return;
    const bankVal = typeof bankTotal === "function" ? bankTotal() : Number(s.money) || 0;
    const cashVal = Number(s.cash) || 0;

    const mEl = document.getElementById("money");
    if (mEl) {
      mEl.textContent = formatMoney(bankVal);
      mEl.classList.toggle("zero", !bankVal);
    }
    const cEl = document.getElementById("cash");
    if (cEl) {
      cEl.textContent = formatMoney(cashVal);
      cEl.classList.toggle("zero", !cashVal);
    }
    const profAmts = document.querySelectorAll("#sProfile .money .amt");
    if (profAmts[0]) profAmts[0].textContent = formatMoney(bankVal);
    if (profAmts[1]) profAmts[1].textContent = formatMoney(cashVal);
  }

  function refreshAllVisible() {
    patchEurozoneRates();
    updateHeaderBalances();
    ["sList", "log", "ev"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) scanElement(el);
    });
  }

  // ------------------------------------------------------------------ native Settings UI (in Main Menu)
  function modeLabel(m) {
    return (
      {
        compact_k: "Compact (K / M / B / T / Q)",
        compact_m: "Compact M+ (M / B / T / Q)",
        indo: "Indonesia (Rb / Jt / M / T)",
        full: "Full Digits (No Abbreviation)",
      }[m] || m
    );
  }

  function openSettingsScreen() {
    const listEl = typeof sList !== "undefined" ? sList : document.getElementById("sList");
    const titleEl = typeof sTitle !== "undefined" ? sTitle : document.getElementById("sTitle");
    const subEl = typeof sSub !== "undefined" ? sSub : document.getElementById("sSub");
    const backEl = typeof sBack !== "undefined" ? sBack : document.getElementById("sBack");
    if (!listEl) return;

    if (typeof play === "function") {
      try {
        play("choice");
      } catch {
        // ignore
      }
    }
    if (titleEl) titleEl.textContent = "CURRENCY FORMAT";
    if (subEl) subEl.style.display = "none";
    if (backEl) {
      backEl.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
      backEl.onclick = () => {
        if (typeof openMainMenu === "function") openMainMenu();
        else {
          const scr = document.getElementById("screen");
          scr && scr.classList.remove("open");
        }
      };
    }

    const sampleValues = [-5000, 12500, 1500000, 1000000000, 2450000000000];
    const previewText = sampleValues.map((v) => formatLocalNumber(v)).join(" · ");
    const curOv = OVERRIDE_PRESETS.find((p) => p.id === cfg.override) || OVERRIDE_PRESETS[0];

    const row = (id, ico, title, desc, checked) =>
      `<div class="row sm" data-cf="${id}" data-nosort="1"><img src="${ico}"><div class="t"><b>${title}</b><span>${desc}</span></div>${
        checked != null ? `<span style="font-weight:800;font-size:13px;color:${checked ? "#2ea043" : "#777"}">${checked ? "✓" : ""}</span>` : ""
      }</div>`;

    listEl.innerHTML =
      `<div class="sec">Live Preview (${activeSymbol().trim()} · Rate ${activeRate()}x)</div>` +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left;font-weight:700;line-height:1.5">${previewText}</div>` +
      `<div class="sec">Format Style</div>` +
      row("mode_compact_k", "emoji/1f4b5.png", "Compact (K / M / B / T / Q)", "1,000,000,000 → 1B · 25,000 → 25K", cfg.mode === "compact_k") +
      row("mode_compact_m", "emoji/1f4b0.png", "Compact M+ (No K)", "1,000,000,000 → 1B · 25,000 → 25,000", cfg.mode === "compact_m") +
      row("mode_indo", "flags/id.png", "Indonesian Style (Rb / Jt / M / T)", "1.000.000.000 → 1M · 1.500.000 → 1,5Jt", cfg.mode === "indo") +
      row("mode_full", "emoji/1f4cb.png", "Full Digits", "Always show full numbers (1,000,000,000)", cfg.mode === "full") +
      `<div class="sec">Precision & Separator</div>` +
      row("dec_cycle", "emoji/1f4cf.png", `Max Decimals: ${cfg.decimals}`, "Tap to cycle 0 / 1 / 2 (trailing zeros auto-trimmed)") +
      row("sep_cycle", "emoji/1f4dd.png", `Separator: ${cfg.sep === "auto" ? "Auto" : cfg.sep === "dot" ? "Dot (1.000,5)" : "Comma (1,000.5)"}`, "Tap to cycle Auto / Comma / Dot") +
      `<div class="sec">Display Currency</div>` +
      row("ov_cycle", "emoji/1f310.png", `Currency: ${curOv.label}`, "Tap to cycle Auto (Country) / USD / IDR / EUR / GBP / JPY / SGD / MYR / KRW");

    const bind = (id, fn) => {
      const el = listEl.querySelector(`[data-cf="${id}"]`);
      if (el) {
        el.onclick = () => {
          fn();
          saveCfg();
          refreshAllVisible();
          openSettingsScreen();
        };
      }
    };

    bind("mode_compact_k", () => (cfg.mode = "compact_k"));
    bind("mode_compact_m", () => (cfg.mode = "compact_m"));
    bind("mode_indo", () => (cfg.mode = "indo"));
    bind("mode_full", () => (cfg.mode = "full"));
    bind("dec_cycle", () => (cfg.decimals = (Number(cfg.decimals) + 1) % 3));
    bind("sep_cycle", () => {
      const order = ["auto", "comma", "dot"];
      cfg.sep = order[(order.indexOf(cfg.sep) + 1) % order.length];
    });
    bind("ov_cycle", () => {
      const idx = OVERRIDE_PRESETS.findIndex((p) => p.id === cfg.override);
      cfg.override = OVERRIDE_PRESETS[(idx + 1) % OVERRIDE_PRESETS.length].id;
    });

    listEl.scrollTop = 0;
  }

  // ------------------------------------------------------------------ install hooks
  function install() {
    patchEurozoneRates();

    // 1. Wrap renderStats & syncProfile + replace window.fmtCompact
    const origRender = window.renderStats;
    if (typeof origRender === "function") {
      window.renderStats = function () {
        const res = origRender.apply(this, arguments);
        try {
          window.fmtCompact = formatCompactValue;
          updateHeaderBalances();
        } catch (e) {
          console.warn("[currency-format] renderStats", e);
        }
        return res;
      };
    }

    const origSyncProfile = window.syncProfile;
    if (typeof origSyncProfile === "function") {
      window.syncProfile = function () {
        const res = origSyncProfile.apply(this, arguments);
        try {
          updateHeaderBalances();
        } catch {
          // ignore
        }
        return res;
      };
    }

    window.fmtCompact = formatCompactValue;

    // 2. Hook openMainMenu to add native "Currency Format" settings row
    const origMainMenu = window.openMainMenu;
    if (typeof origMainMenu === "function") {
      window.openMainMenu = function () {
        const res = origMainMenu.apply(this, arguments);
        try {
          const listEl = typeof sList !== "undefined" ? sList : document.getElementById("sList");
          if (listEl && !document.getElementById("cfMenuRow")) {
            const rowHtml =
              `<div class="row" id="cfMenuRow" data-nosort="1"><img src="ui/gear.png">` +
              `<div class="t"><b>Currency Format</b><span>${modeLabel(cfg.mode)} · ${activeSymbol().trim()}</span></div>` +
              (typeof CHEV !== "undefined" ? CHEV : "") +
              `</div>`;
            const mlRow = document.getElementById("mlRow");
            if (mlRow) mlRow.insertAdjacentHTML("afterend", rowHtml);
            else listEl.insertAdjacentHTML("afterbegin", rowHtml);
            const rEl = document.getElementById("cfMenuRow");
            if (rEl) rEl.onclick = openSettingsScreen;
          }
        } catch (e) {
          console.warn("[currency-format] menu hook", e);
        }
        return res;
      };
    }

    // 3. Lightweight MutationObserver for DOM text generated by lexical const usd()
    let rafPending = false;
    const dirtyRoots = new Set();
    const flush = () => {
      rafPending = false;
      dirtyRoots.forEach((root) => scanElement(root));
      dirtyRoots.clear();
    };
    const obs = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === "childList" && m.addedNodes.length) {
          dirtyRoots.add(m.target);
        } else if (m.type === "characterData" && m.target.parentElement) {
          // Only update original text if a game script overwrote it externally
          const curVal = m.target.nodeValue || "";
          const prevBase = origTextMap.get(m.target);
          if (prevBase != null && rewriteMoneyString(prevBase) !== curVal) {
            origTextMap.set(m.target, curVal);
            dirtyRoots.add(m.target.parentElement);
          }
        }
      }
      if (dirtyRoots.size && !rafPending) {
        rafPending = true;
        requestAnimationFrame(flush);
      }
    });

    ["sList", "log", "ev"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el, { childList: true, subtree: true, characterData: true });
    });

    refreshAllVisible();

    window.FL_CUR_FMT = {
      version: VERSION,
      open: openSettingsScreen,
      format: formatMoney,
      formatCompact: formatCompactValue,
      formatLocal: formatLocalNumber,
      config: () => ({ ...cfg }),
      setConfig: (patch) => {
        cfg = { ...cfg, ...(patch || {}) };
        saveCfg();
        refreshAllVisible();
      },
      refresh: refreshAllVisible,
    };

    console.log(`[currency-format] v${VERSION} loaded`);
  }

  function boot() {
    if (!document.body || !st()) return setTimeout(boot, 80);
    try {
      install();
    } catch (e) {
      console.warn("[currency-format] init error", e);
    }
  }

  boot();
})();
