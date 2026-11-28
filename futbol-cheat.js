/* [mod] Football Career Cheat Menu for NaBlooLife
 *
 * Mod menu melayang (FAB ⚽) khusus Special Career: Football Career.
 * 4 Tab: Stats, Match & Kondisi, Klub & Kontrak, Karir & Trofi.
 *
 * Kompatibel dengan Mod Loader bawaan APK mobile & desktop (standalone .js).
 * Aman berdampingan dengan cheat.js bawaan (ID & CSS terisolasi).
 */
(() => {
  "use strict";

  if (window.FL_FUTBOL_CHEAT) return;

  const VERSION = "1.0.0";
  const POS_STORAGE_KEY = "nl_fc_fab_pos_v1";
  const ICON_BALL = "emoji/26bd.png";

  const POSITIONS = [
    { id: "ST", n: "Striker" },
    { id: "LW", n: "Left Winger" },
    { id: "RW", n: "Right Winger" },
    { id: "CAM", n: "Attacking Mid" },
    { id: "CM", n: "Central Mid" },
    { id: "CDM", n: "Defensive Mid" },
    { id: "FB", n: "Full Back" },
    { id: "CB", n: "Center Back" },
    { id: "GK", n: "Goalkeeper" },
  ];

  const ATTRS = [
    { id: "shooting", n: "Shooting" },
    { id: "passing", n: "Passing" },
    { id: "dribbling", n: "Dribbling" },
    { id: "pace", n: "Pace" },
    { id: "physical", n: "Physical" },
    { id: "defending", n: "Defending" },
    { id: "vision", n: "Vision" },
    { id: "reaction", n: "Reaction" },
    { id: "touch", n: "First Touch" },
  ];

  const FALLBACK_LEAGUES = [
    {
      id: "epl",
      name: "Premier League",
      country: "England",
      flag: "gb",
      rep: 93,
      cup: "FA Cup",
      cupLogo: "",
      logo: "",
      continental: "Champions League",
      conf: "UEFA",
      clubs: [
        { id: "manchester-city", name: "Manchester City", rep: 97, logo: "" },
        { id: "liverpool", name: "Liverpool", rep: 95, logo: "" },
        { id: "arsenal", name: "Arsenal", rep: 94, logo: "" },
        { id: "chelsea", name: "Chelsea", rep: 94, logo: "" },
        { id: "manchester-united", name: "Manchester United", rep: 93, logo: "" },
      ],
      tier2: [],
    },
    {
      id: "laliga",
      name: "LaLiga",
      country: "Spain",
      flag: "es",
      rep: 92,
      cup: "Copa del Rey",
      cupLogo: "",
      logo: "",
      continental: "Champions League",
      conf: "UEFA",
      clubs: [
        { id: "real-madrid", name: "Real Madrid", rep: 98, logo: "" },
        { id: "barcelona", name: "Barcelona", rep: 95, logo: "" },
        { id: "atletico-madrid", name: "Atlético Madrid", rep: 90, logo: "" },
      ],
      tier2: [],
    },
  ];

  const TROPHY_ART = [
    [/ballon d.?or|golden ball/i, "award-01-ballon-dor"],
    [/golden boot/i, "award-04-golden-boot"],
    [/golden glove/i, "award-05-golden-glove"],
    [/yashin/i, "award-07-yashin-trophy"],
    [/kopa/i, "award-06-kopa-trophy"],
    [/fair play/i, "award-12-fair-play"],
    [/young player/i, "award-10-uefa-young-player"],
    [/player of the season/i, "award-02-the-best"],
    [/conference league/i, "uefa-03-conference-league"],
    [/europa league/i, "uefa-02-europa-league"],
    [/super cup/i, "uefa-04-super-cup"],
    [/concacaf/i, "intl-06-club-world-cup"],
    [/libertadores/i, "intl-05-libertadores"],
    [/champions league/i, "uefa-01-champions-league"],
    [/women.*world cup/i, "intl-12-womens-world-cup"],
    [/world cup/i, "intl-01-world-cup"],
    [/european championship|\beuro\b/i, "intl-02-euro"],
    [/copa am|gold cup/i, "intl-03-copa-america"],
    [/africa/i, "intl-04-africa-cup"],
    [/olympic/i, "intl-08-olympic"],
    [/nations league/i, "intl-09-nations-league"],
  ];

  const NAT_ALIAS = { "United Kingdom": "England", USA: "United States" };

  // ------------------------------------------------------------------ helpers
  const clamp = (v, min, max) => Math.max(min, Math.min(max, Number(v) || 0));
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const getState = () => (typeof state !== "undefined" && state ? state : window.state || null);
  const gameYear = () => {
    const st = getState();
    return (Number(st && st.birthYear) || 2000) + (Number(st && st.age) || 0);
  };
  const fmtMoney = (n) => {
    const num = Math.round(Number(n) || 0);
    if (typeof usd === "function") {
      try {
        return usd(num);
      } catch {
        // fallback below
      }
    }
    return "$" + num.toLocaleString("en-US");
  };

  function trophyArt(name) {
    const n = String(name || "");
    const hit = TROPHY_ART.find(([re]) => re.test(n));
    return hit ? `trophies/${hit[1]}.png` : null;
  }

  function bornCode() {
    const st = getState();
    if (!st) return "";
    if (!st.birthCountry) st.birthCountry = (st.immigration && st.immigration.from) || st.country || "";
    return st.birthCountry;
  }

  function bornName() {
    const code = bornCode();
    const C = typeof COUNTRIES !== "undefined" ? COUNTRIES : window.COUNTRIES;
    const raw = (C && C[code] && C[code][0]) || String(code || "National Team");
    return NAT_ALIAS[raw] || raw;
  }

  function flagIcon() {
    const code = bornCode();
    return code ? `flags/${code}.png` : "emoji/1f5fa-fe0f.png";
  }

  function getLeagues() {
    const raw = window.FL_FUTBOL_DATA && Array.isArray(window.FL_FUTBOL_DATA.leagues)
      ? window.FL_FUTBOL_DATA.leagues
      : FALLBACK_LEAGUES;
    return raw.filter((l) => l && Array.isArray(l.clubs) && l.clubs.length);
  }

  function buildClubRef(league, club, division) {
    const div = division || 1;
    return {
      id: String((club && club.id) || (club && club.name) || "club")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-"),
      name: String((club && club.name) || "Unknown FC"),
      logo: (club && club.logo) || (div === 2 ? league.tier2Logo : league.logo) || ICON_BALL,
      rep: clamp((club && club.rep) || 70, 25, 99),
      division: div,
      lId: league.id || "epl",
      lName: div === 2 ? league.tier2Name || `${league.name} 2` : league.name,
      lLogo: league.logo || "",
      country: league.country || "",
      flag: league.flag || "",
      cup: league.cup || `${league.name} Cup`,
      cupLogo: league.cupLogo || league.logo || "",
      continental: league.continental || "Champions League",
      conf: league.conf || "UEFA",
    };
  }

  function estimateWage(club, skill, fame) {
    const rep = clamp(club && club.rep, 30, 99);
    const base = 90000 * Math.pow(1.085, rep - 60);
    const skillF = 0.45 + clamp(skill, 40, 99) / 55;
    const fameF = 1 + clamp(fame, 0, 100) / 70;
    const star =
      1 +
      (Math.max(0, skill - 85) / 10) * (rep >= 85 ? 1 : 0.35) +
      (fame > 70 ? (fame - 70) / 100 : 0) * (rep >= 85 ? 1 : 0);
    const infl = typeof window.inflFx === "function" ? window.inflFx() : 1;
    return Math.max(45000, Math.round((base * skillF * fameF * star * infl) / 10000) * 10000);
  }

  function ensureFutbol(autoInit = false) {
    const st = getState();
    if (!st) return null;
    if (!st.futbol || typeof st.futbol !== "object") {
      if (!autoInit) return null;
      st.futbol = {};
    }
    const f = st.futbol;
    if (f.v !== 1) f.v = 1;
    if (typeof f.active !== "boolean") f.active = false;
    if (typeof f.pro !== "boolean") f.pro = false;
    if (typeof f.youth !== "boolean") f.youth = !f.pro;
    if (!Number.isInteger(f.pos) || !POSITIONS[f.pos]) f.pos = 0;
    f.skill = clamp(f.skill == null ? 60 : f.skill, 1, 99);
    if (!f.attrs || typeof f.attrs !== "object") f.attrs = {};
    ATTRS.forEach((a) => {
      f.attrs[a.id] = clamp(f.attrs[a.id] == null ? f.skill : f.attrs[a.id], 1, 99);
    });
    f.fit = clamp(f.fit == null ? 80 : f.fit, 1, 99);
    f.fatigue = clamp(f.fatigue == null ? 10 : f.fatigue, 0, 100);
    f.fame = clamp(f.fame == null ? 0 : f.fame, 0, 100);
    f.form = clamp(f.form == null ? 60 : f.form, 0, 100);
    f.coachRel = clamp(f.coachRel == null ? 60 : f.coachRel, 0, 100);
    f.clubRel = clamp(f.clubRel == null ? 60 : f.clubRel, 0, 100);
    f.hype = clamp(f.hype == null ? 0 : f.hype, 0, 100);
    f.wage = Math.max(0, Number(f.wage) || 0);
    f.potential = clamp(f.potential == null ? 85 : f.potential, 55, 99);
    f.gifted = !!f.gifted;
    f.scouted = !!f.scouted;
    f.captain = !!f.captain;
    f.retired = !!f.retired;
    f.ban = Math.max(0, Number(f.ban) || 0);
    f.trainLeft = Number.isFinite(f.trainLeft) ? f.trainLeft : 4;
    if (!f.mods || typeof f.mods !== "object") f.mods = { atk: 0, def: 0, luck: 0 };
    f.mods.atk = Number(f.mods.atk) || 0;
    f.mods.def = Number(f.mods.def) || 0;
    f.mods.luck = Number(f.mods.luck) || 0;
    if (!f.contract || typeof f.contract !== "object") f.contract = { wage: f.wage, years: 0, release: 0 };
    if (!f.nat || typeof f.nat !== "object") f.nat = { called: false, caps: 0, goals: 0, debut: 0, hist: [] };
    if (!Array.isArray(f.nat.hist)) f.nat.hist = [];
    if (!f.career || typeof f.career !== "object") f.career = { apps: 0, goals: 0, assists: 0, seasons: 0 };
    if (!Array.isArray(f.trophies)) f.trophies = [];
    if (!Array.isArray(f.history)) f.history = [];
    return f;
  }

  function syncJob(f) {
    const st = getState();
    if (!st || !f) return;
    if (f.active && !f.retired && f.club) {
      const title = f.youth ? "Youth Player" : f.pro ? "Professional Footballer" : "Footballer";
      st.job = {
        t: title,
        c: "Football",
        emp: f.club.name,
        pay: f.wage || 0,
        icon: f.club.logo || ICON_BALL,
        football: true,
        perf: clamp(35 + f.skill * 0.45 + f.form * 0.2, 10, 99),
        yrs: Math.max(0, Number(f.contract && f.contract.years) || 0),
      };
    }
    if (typeof renderStats === "function") {
      try {
        renderStats();
      } catch (e) {
        console.warn("[futbol-cheat] renderStats", e);
      }
    }
    if (typeof window.FL_FUT_SYNC === "function") {
      try {
        window.FL_FUT_SYNC();
      } catch {
        // ignore
      }
    }
  }

  function isFutbolScreenOpen() {
    const scr = document.getElementById("screen");
    const ttl = typeof sTitle !== "undefined" ? sTitle : document.getElementById("sTitle");
    return !!(scr && scr.classList.contains("open") && ttl && /football/i.test(ttl.textContent || ""));
  }

  function boot() {
    if (!document.body || !getState()) {
      return setTimeout(boot, 80);
    }
    try {
      init();
    } catch (e) {
      console.warn("[futbol-cheat] init error", e);
    }
  }

  function init() {
    if (document.getElementById("fcFab")) return;

    let dirtyFutbolScreen = false;
    let activeTab = "stats";

    // ------------------------------------------------------------------ styles
    const style = document.createElement("style");
    style.id = "fcCheatCss";
    style.textContent = `
      #fcFab {
        position: fixed; z-index: var(--z-safe, 9990);
        right: 14px; bottom: calc(152px + env(safe-area-inset-bottom, 0px));
        width: 50px; height: 50px; border-radius: 50%; border: 2px solid rgba(52, 211, 153, .65);
        background: linear-gradient(145deg, #163b2a, #0e241a); color: #fff;
        font-size: 23px; line-height: 46px; text-align: center; padding: 0;
        cursor: grab; box-shadow: 0 4px 16px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.14);
        touch-action: none; user-select: none; transition: transform .12s ease;
        display: flex; align-items: center; justify-content: center;
      }
      #fcFab:active { transform: scale(.92); }
      #fcBackdrop {
        position: fixed; inset: 0; z-index: var(--z-modal-back, 9994);
        background: rgba(0,0,0,.58); display: none; backdrop-filter: blur(2px);
      }
      #fcPanel {
        position: fixed; z-index: var(--z-modal, 9995); left: 50%; top: 50%;
        transform: translate(-50%, -50%); width: min(370px, 94vw);
        max-height: calc(84vh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px));
        display: none; flex-direction: column;
        background: #141920; color: #eef2f6; border-radius: 16px;
        border: 1px solid #263140;
        box-shadow: 0 14px 44px rgba(0,0,0,.72); overflow: hidden;
        font-family: system-ui, -apple-system, sans-serif;
      }
      #fcPanel * { box-sizing: border-box; }
      #fcPanel .fc-head {
        display: flex; align-items: center; justify-content: space-between;
        padding: 12px 14px 10px; background: linear-gradient(180deg, #1b2824, #16201e);
        border-bottom: 1px solid #243832; cursor: grab; touch-action: none;
      }
      #fcPanel .fc-head:active { cursor: grabbing; }
      #fcPanel .fc-title {
        display: flex; align-items: center; gap: 8px;
        font-weight: 800; font-size: 15px; letter-spacing: .02em; color: #ecfdf5;
      }
      #fcPanel .fc-badge {
        font-size: 10px; font-weight: 800; padding: 2px 6px; border-radius: 999px;
        background: rgba(16, 185, 129, .2); color: #34d399; border: 1px solid rgba(52, 211, 153, .35);
      }
      #fcPanel .fc-close {
        width: 32px; height: 32px; border-radius: 50%; border: none;
        background: #27323f; color: #fff; font-size: 15px; cursor: pointer;
        display: flex; align-items: center; justify-content: center;
      }
      #fcPanel .fc-summary {
        padding: 8px 14px; background: #10151b; border-bottom: 1px solid #222c38;
        font-size: 11.5px; color: #9fb0c3; display: flex; align-items: center;
        justify-content: space-between; gap: 8px; flex-wrap: wrap;
      }
      #fcPanel .fc-summary strong { color: #f8fafc; }
      #fcPanel .fc-summary .fc-mini-btn {
        padding: 4px 8px; border-radius: 7px; border: 1px solid #2f4f44;
        background: #18362a; color: #6ee7b7; font-size: 11px; font-weight: 700; cursor: pointer;
      }
      #fcPanel .fc-tabs {
        display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px;
        padding: 8px 10px; background: #141920; border-bottom: 1px solid #222c38;
      }
      #fcPanel .fc-tab {
        border: none; cursor: pointer; padding: 8px 4px; border-radius: 9px;
        background: #1d242e; color: #94a3b8; font-size: 11.5px; font-weight: 800;
        text-transform: uppercase; letter-spacing: .03em; transition: all .12s ease;
      }
      #fcPanel .fc-tab.active {
        background: linear-gradient(135deg, #10b981, #059669); color: #052e1c;
      }
      #fcPanel .fc-body {
        padding: 12px 13px 16px; overflow-y: auto; -webkit-overflow-scrolling: touch; flex: 1;
      }
      #fcPanel .fc-sec-title {
        font-size: 10.5px; font-weight: 800; text-transform: uppercase;
        letter-spacing: .07em; color: #6ee7b7; margin: 12px 0 7px;
      }
      #fcPanel .fc-sec-title:first-child { margin-top: 2px; }
      #fcPanel .fc-grid {
        display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-bottom: 8px;
      }
      #fcPanel .fc-grid-3 {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-bottom: 8px;
      }
      #fcPanel .fc-btn {
        display: flex; align-items: center; justify-content: center; gap: 5px;
        width: 100%; min-height: 38px; padding: 8px 9px; border-radius: 9px;
        border: 1px solid #2a3444; background: #1f2733; color: #f1f5f9;
        cursor: pointer; font-size: 12px; font-weight: 700; text-align: center;
        transition: background .12s ease, transform .08s ease;
      }
      #fcPanel .fc-btn:active { transform: scale(.97); background: #2c384a; }
      #fcPanel .fc-btn.accent {
        background: linear-gradient(135deg, #059669, #047857); border-color: #10b981; color: #ecfdf5;
      }
      #fcPanel .fc-btn.gold {
        background: linear-gradient(135deg, #b45309, #92400e); border-color: #f59e0b; color: #fffbeb;
      }
      #fcPanel .fc-btn.danger {
        background: #3a1d24; border-color: #7f1d1d; color: #fecaca;
      }
      #fcPanel .fc-btn.on {
        background: #123c2c; border-color: #10b981; color: #6ee7b7;
      }
      #fcPanel .fc-btn.wide { grid-column: 1 / -1; }
      #fcPanel .fc-row {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 7px 10px; border-radius: 9px; background: #1a212b;
        border: 1px solid #242e3c; margin-bottom: 6px;
      }
      #fcPanel .fc-row-lbl {
        font-size: 12px; font-weight: 700; color: #cbd5e1;
      }
      #fcPanel .fc-row-val {
        font-size: 12px; font-weight: 800; color: #34d399; cursor: pointer;
        padding: 3px 7px; border-radius: 6px; background: #10171f; border: 1px solid #263445;
        min-width: 44px; text-align: center;
      }
      #fcPanel .fc-step {
        display: flex; align-items: center; gap: 4px;
      }
      #fcPanel .fc-step button {
        min-width: 30px; height: 28px; border-radius: 7px; border: 1px solid #2d394b;
        background: #242e3d; color: #fff; font-size: 11.5px; font-weight: 800; cursor: pointer;
        padding: 0 6px;
      }
      #fcPanel .fc-step button:active { background: #334358; }
      #fcPanel .fc-input, #fcPanel .fc-select {
        width: 100%; padding: 9px 10px; border-radius: 9px;
        border: 1px solid #303d50; background: #0f141a; color: #fff;
        font-size: 13px; margin-bottom: 7px; outline: none;
      }
      #fcPanel .fc-club-list {
        max-height: 210px; overflow-y: auto; border: 1px solid #242e3c;
        border-radius: 10px; background: #10151c; margin-bottom: 8px;
      }
      #fcPanel .fc-club-item {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 9px 10px; border-bottom: 1px solid #1b2430; cursor: pointer;
        font-size: 12px;
      }
      #fcPanel .fc-club-item:last-child { border-bottom: none; }
      #fcPanel .fc-club-item:active { background: #1c2938; }
      #fcPanel .fc-club-item.cur { background: #102a21; }
      #fcPanel .fc-club-meta { font-size: 10.5px; color: #8da0b5; }
      #fcPanel .fc-note {
        font-size: 11px; color: #8394a8; line-height: 1.45; margin: 6px 0 2px;
      }
      #fcPanel .fc-warn {
        padding: 10px 11px; border-radius: 10px; background: #251d14;
        border: 1px solid #78350f; color: #fde68a; font-size: 12px;
        line-height: 1.45; margin-bottom: 10px;
      }
      #fcToast {
        padding: 8px 12px; background: #0f2e22; border-top: 1px solid #1f5c43;
        color: #a7f3d0; font-size: 11.5px; font-weight: 700; display: none;
        text-align: center;
      }
      #fcAskBackdrop {
        position: fixed; inset: 0; z-index: var(--z-modal-top, 9998);
        background: rgba(0,0,0,.6); display: none;
      }
      #fcAsk {
        position: fixed; z-index: calc(var(--z-modal-top, 9998) + 1); left: 50%; top: 50%;
        transform: translate(-50%, -50%); width: min(295px, 88vw);
        background: #1a212b; color: #fff; border-radius: 14px; padding: 15px;
        border: 1px solid #303d50; box-shadow: 0 12px 36px rgba(0,0,0,.75);
        font-family: system-ui, sans-serif; display: none;
      }
      #fcAsk .fca-label { font-size: 13px; font-weight: 700; margin-bottom: 8px; }
      #fcAsk input {
        width: 100%; box-sizing: border-box; padding: 9px 10px; border-radius: 9px;
        border: 1px solid #384960; background: #0e1319; color: #fff; font-size: 16px;
        margin-bottom: 10px;
      }
      #fcAsk .fca-row { display: flex; gap: 8px; }
      #fcAsk .fca-row button {
        flex: 1; padding: 9px; border-radius: 9px; border: none; cursor: pointer;
        font-size: 13px; font-weight: 700;
      }
      #fcAsk .fca-cancel { background: #2a3444; color: #fff; }
      #fcAsk .fca-ok { background: #10b981; color: #052e1c; }
      @media (pointer: coarse) {
        #fcPanel .fc-close { width: 40px; height: 40px; }
        #fcPanel .fc-btn { min-height: 42px; }
      }
    `;
    document.head.appendChild(style);

    // ------------------------------------------------------------------ prompt modal
    const askBackdrop = document.createElement("div");
    askBackdrop.id = "fcAskBackdrop";
    const askBox = document.createElement("div");
    askBox.id = "fcAsk";
    askBox.innerHTML = `
      <div class="fca-label"></div>
      <input type="text" />
      <div class="fca-row">
        <button class="fca-cancel" type="button">Batal</button>
        <button class="fca-ok" type="button">Simpan</button>
      </div>
    `;
    document.body.appendChild(askBackdrop);
    document.body.appendChild(askBox);
    const askLabel = askBox.querySelector(".fca-label");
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
    askBox.querySelector(".fca-cancel").addEventListener("click", () => closeAsk(null));
    askBox.querySelector(".fca-ok").addEventListener("click", () => closeAsk(askInput.value));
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
    fab.id = "fcFab";
    fab.type = "button";
    fab.setAttribute("aria-label", "Football Cheat Menu");
    fab.innerHTML = `<span aria-hidden="true">⚽</span>`;

    // Restore saved FAB position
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
    backdrop.id = "fcBackdrop";

    const panel = document.createElement("div");
    panel.id = "fcPanel";
    panel.innerHTML = `
      <div class="fc-head">
        <div class="fc-title">⚽ Football Cheat <span class="fc-badge">v${VERSION}</span></div>
        <button class="fc-close" type="button" aria-label="Tutup">✕</button>
      </div>
      <div class="fc-summary"></div>
      <div class="fc-tabs">
        <button class="fc-tab active" type="button" data-tab="stats">Stats</button>
        <button class="fc-tab" type="button" data-tab="match">Match</button>
        <button class="fc-tab" type="button" data-tab="club">Klub</button>
        <button class="fc-tab" type="button" data-tab="career">Karir</button>
      </div>
      <div class="fc-body"></div>
      <div id="fcToast"></div>
    `;

    const summaryEl = panel.querySelector(".fc-summary");
    const tabsEl = panel.querySelector(".fc-tabs");
    const bodyEl = panel.querySelector(".fc-body");
    const toastEl = panel.querySelector("#fcToast");
    let toastTimer = null;

    function toast(msg) {
      toastEl.textContent = msg;
      toastEl.style.display = "block";
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toastEl.style.display = "none";
      }, 2400);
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

    function mutate(fn, msg, autoInit = false) {
      const f = ensureFutbol(autoInit);
      if (!f) {
        toast("Karier Football belum aktif. Mulai dulu di tab Klub / menu Football!");
        return false;
      }
      fn(f);
      syncJob(f);
      dirtyFutbolScreen = true;
      renderTab();
      if (msg) toast(msg);
      return true;
    }

    function openPanel() {
      dirtyFutbolScreen = false;
      backdrop.style.display = "block";
      panel.style.display = "flex";
      fitModals();
      renderTab();
    }

    function closePanel() {
      backdrop.style.display = "none";
      panel.style.display = "none";
      if (dirtyFutbolScreen && isFutbolScreenOpen() && window.FL_FUTBOL && typeof window.FL_FUTBOL.open === "function") {
        try {
          window.FL_FUTBOL.open();
        } catch (e) {
          console.warn("[futbol-cheat] refresh screen", e);
        }
      }
      dirtyFutbolScreen = false;
    }

    panel.querySelector(".fc-close").addEventListener("click", closePanel);
    backdrop.addEventListener("click", closePanel);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && panel.style.display !== "none" && askBox.style.display === "none") closePanel();
    });

    tabsEl.querySelectorAll(".fc-tab").forEach((t) => {
      t.addEventListener("click", () => {
        activeTab = t.dataset.tab;
        tabsEl.querySelectorAll(".fc-tab").forEach((x) => x.classList.toggle("active", x === t));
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
      parent.appendChild(el("div", "fc-sec-title", esc(text)));
    }

    function mkBtn(parent, label, onClick, cls = "") {
      const b = el("button", `fc-btn ${cls}`.trim());
      b.type = "button";
      b.textContent = label;
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        onClick();
      });
      parent.appendChild(b);
      return b;
    }

    function stepperRow(parent, label, valText, onMinus, onPlus, onMax, onTapVal) {
      const row = el("div", "fc-row");
      row.appendChild(el("span", "fc-row-lbl", esc(label)));
      const step = el("div", "fc-step");
      const bMin = el("button", "", "-5");
      bMin.type = "button";
      bMin.addEventListener("click", onMinus);
      const vBtn = el("span", "fc-row-val", esc(valText));
      vBtn.title = "Tap untuk input angka bebas";
      vBtn.addEventListener("click", onTapVal);
      const bAdd = el("button", "", "+5");
      bAdd.type = "button";
      bAdd.addEventListener("click", onPlus);
      const bMax = el("button", "", "MAX");
      bMax.type = "button";
      bMax.addEventListener("click", onMax);
      step.append(bMin, vBtn, bAdd, bMax);
      row.appendChild(step);
      parent.appendChild(row);
    }

    function renderSummary() {
      const f = ensureFutbol(false);
      summaryEl.innerHTML = "";
      if (!f || (!f.active && !f.retired)) {
        const span = el("span", "", "Belum ada karier Football aktif");
        summaryEl.appendChild(span);
        if (window.FL_FUTBOL && typeof window.FL_FUTBOL.open === "function") {
          const b = el("button", "fc-mini-btn", "Buka Football");
          b.type = "button";
          b.addEventListener("click", () => {
            closePanel();
            window.FL_FUTBOL.open();
          });
          summaryEl.appendChild(b);
        }
        return;
      }
      const pos = POSITIONS[f.pos] ? POSITIONS[f.pos].id : "ST";
      const club = f.club ? f.club.name : "Tanpa Klub";
      const status = f.retired ? "Retired" : f.youth ? "Youth" : "Pro";
      summaryEl.appendChild(
        el(
          "span",
          "",
          `<strong>${esc(pos)} · ${Math.round(f.skill)} OVR</strong> · ${esc(club)} · ${status} · 🏆 ${f.trophies.length}`,
        ),
      );
      if (f.injury) {
        summaryEl.appendChild(el("span", "", `🩹 ${f.injury.weeks}w`));
      }
    }

    // ------------------------------------------------------------------ TAB 1: STATS
    function renderStatsTab(f) {
      if (!f) {
        bodyEl.appendChild(
          el(
            "div",
            "fc-warn",
            "Karier Football belum dimulai. Mulai lewat <b>Occupation → Special Careers → Football Career</b>, atau buka tab <b>Klub</b> untuk langsung masuk klub Pro.",
          ),
        );
        return;
      }

      secTitle(bodyEl, "Preset Cepat");
      const gTop = el("div", "fc-grid");
      mkBtn(
        gTop,
        "⚡ GOD MODE (All 99)",
        () =>
          mutate((x) => {
            x.skill = 99;
            x.potential = 99;
            ATTRS.forEach((a) => (x.attrs[a.id] = 99));
            x.fit = 99;
            x.fatigue = 0;
            x.form = 100;
            x.fame = 100;
            x.hype = 100;
            x.coachRel = 100;
            x.clubRel = 100;
            x.gifted = true;
            x.captain = true;
            x.scouted = true;
            x.injury = null;
            x.ban = 0;
          }, "✅ GOD MODE aktif! Semua stat, atribut & kondisi max."),
        "accent wide",
      );
      mkBtn(gTop, "Max Skill & Atribut", () =>
        mutate((x) => {
          x.skill = 99;
          ATTRS.forEach((a) => (x.attrs[a.id] = 99));
        }, "✅ Skill & 9 atribut diset ke 99."),
      );
      mkBtn(gTop, "Max Potential (99)", () =>
        mutate((x) => {
          x.potential = 99;
          x.gifted = true;
        }, "✅ Potential 99 & Gifted aktif."),
      );
      bodyEl.appendChild(gTop);

      secTitle(bodyEl, "Overall & Potential");
      stepperRow(
        bodyEl,
        "Overall Skill (1–99)",
        `${Math.round(f.skill)}`,
        () => mutate((x) => (x.skill = clamp(x.skill - 5, 1, 99)), "Skill -5"),
        () => mutate((x) => (x.skill = clamp(x.skill + 5, 1, 99)), "Skill +5"),
        () => mutate((x) => (x.skill = 99), "Overall Skill = 99"),
        async () => {
          const raw = await ask("Set Overall Skill (1–99):", Math.round(f.skill));
          if (raw === null) return;
          const n = Math.round(parseFloat(raw));
          if (!Number.isFinite(n)) return;
          mutate((x) => (x.skill = clamp(n, 1, 99)), `Overall Skill = ${clamp(n, 1, 99)}`);
        },
      );
      stepperRow(
        bodyEl,
        "Potential (55–99)",
        `${Math.round(f.potential)}`,
        () => mutate((x) => (x.potential = clamp(x.potential - 5, 55, 99)), "Potential -5"),
        () => mutate((x) => (x.potential = clamp(x.potential + 5, 55, 99)), "Potential +5"),
        () => mutate((x) => (x.potential = 99), "Potential = 99"),
        async () => {
          const raw = await ask("Set Potential (55–99):", Math.round(f.potential));
          if (raw === null) return;
          const n = Math.round(parseFloat(raw));
          if (!Number.isFinite(n)) return;
          mutate((x) => (x.potential = clamp(n, 55, 99)), `Potential = ${clamp(n, 55, 99)}`);
        },
      );

      secTitle(bodyEl, "Status & Trait");
      const gTrait = el("div", "fc-grid-3");
      mkBtn(
        gTrait,
        `Gifted: ${f.gifted ? "ON" : "OFF"}`,
        () => mutate((x) => (x.gifted = !x.gifted), `Gifted ${!f.gifted ? "ON" : "OFF"}`),
        f.gifted ? "on" : "",
      );
      mkBtn(
        gTrait,
        `Captain: ${f.captain ? "ON" : "OFF"}`,
        () => mutate((x) => (x.captain = !x.captain), `Captain ${!f.captain ? "ON" : "OFF"}`),
        f.captain ? "on" : "",
      );
      mkBtn(
        gTrait,
        `Scouted: ${f.scouted ? "ON" : "OFF"}`,
        () => mutate((x) => (x.scouted = !x.scouted), `Scouted ${!f.scouted ? "ON" : "OFF"}`),
        f.scouted ? "on" : "",
      );
      bodyEl.appendChild(gTrait);

      secTitle(bodyEl, "Posisi Pemain");
      const gPos = el("div", "fc-grid-3");
      POSITIONS.forEach((p, idx) => {
        mkBtn(
          gPos,
          p.id,
          () => mutate((x) => (x.pos = idx), `✅ Posisi diganti ke ${p.n} (${p.id})`),
          f.pos === idx ? "on" : "",
        );
      });
      bodyEl.appendChild(gPos);

      secTitle(bodyEl, "9 Atribut (Tap angka untuk edit)");
      ATTRS.forEach((a) => {
        const cur = Math.round(Number(f.attrs[a.id]) || 0);
        stepperRow(
          bodyEl,
          a.n,
          `${cur}`,
          () => mutate((x) => (x.attrs[a.id] = clamp((x.attrs[a.id] || 0) - 5, 1, 99)), `${a.n} -5`),
          () => mutate((x) => (x.attrs[a.id] = clamp((x.attrs[a.id] || 0) + 5, 1, 99)), `${a.n} +5`),
          () => mutate((x) => (x.attrs[a.id] = 99), `${a.n} = 99`),
          async () => {
            const raw = await ask(`Set ${a.n} (1–99):`, cur);
            if (raw === null) return;
            const n = Math.round(parseFloat(raw));
            if (!Number.isFinite(n)) return;
            mutate((x) => (x.attrs[a.id] = clamp(n, 1, 99)), `${a.n} = ${clamp(n, 1, 99)}`);
          },
        );
      });
    }

    // ------------------------------------------------------------------ TAB 2: MATCH & KONDISI
    function renderMatchTab(f) {
      if (!f) {
        bodyEl.appendChild(el("div", "fc-warn", "Mulai karier Football dulu supaya kondisi & boost match bisa diubah."));
        return;
      }

      secTitle(bodyEl, "Kondisi & Relasi");
      const gCond = el("div", "fc-grid");
      mkBtn(
        gCond,
        "✨ Kondisi Sempurna (All Max)",
        () =>
          mutate((x) => {
            x.fit = 99;
            x.fatigue = 0;
            x.form = 100;
            x.fame = 100;
            x.hype = 100;
            x.coachRel = 100;
            x.clubRel = 100;
            x.injury = null;
            x.ban = 0;
          }, "✅ Fit 99, Fatigue 0, Form/Fame/Hype/Rel 100, bebas cedera & ban!"),
        "accent wide",
      );
      mkBtn(gCond, `Fit 99 & Fatigue 0 (${Math.round(f.fit)}/${Math.round(f.fatigue)})`, () =>
        mutate((x) => {
          x.fit = 99;
          x.fatigue = 0;
        }, "✅ Fitness 99% & Fatigue 0%"),
      );
      mkBtn(gCond, `Form 100 (${Math.round(f.form)}%)`, () =>
        mutate((x) => (x.form = 100), "✅ Form diset ke 100%"),
      );
      mkBtn(gCond, `Fame & Hype 100 (${Math.round(f.fame)}/${Math.round(f.hype)})`, () =>
        mutate((x) => {
          x.fame = 100;
          x.hype = 100;
        }, "✅ Fame 100% & Hype 100%"),
      );
      mkBtn(gCond, `Coach & Club 100 (${Math.round(f.coachRel)}/${Math.round(f.clubRel)})`, () =>
        mutate((x) => {
          x.coachRel = 100;
          x.clubRel = 100;
        }, "✅ Relasi Coach & Club 100%"),
      );
      mkBtn(
        gCond,
        f.injury ? `🩹 Heal Injury (${f.injury.weeks}w)` : "🩹 Heal Injury (Sehat)",
        () => mutate((x) => (x.injury = null), "✅ Cedera disembuhkan total!"),
        f.injury ? "gold" : "",
      );
      mkBtn(
        gCond,
        f.ban ? `🚫 Clear Ban (${f.ban} match)` : "🚫 Clear Ban (0)",
        () => mutate((x) => (x.ban = 0), "✅ Skorsing dihapus!"),
        f.ban ? "gold" : "",
      );
      bodyEl.appendChild(gCond);

      secTitle(bodyEl, "Latihan & Aksi Musim");
      const gAct = el("div", "fc-grid");
      mkBtn(
        gAct,
        `🏋️ Unlimited Training (${f.trainLeft || 0})`,
        () =>
          mutate((x) => {
            x.trainLeft = 99;
            x.extraYear = -1;
            x.intLeft = 99;
          }, "✅ Training block 99, Extra Training & Interview terbuka lagi!"),
        "wide",
      );
      mkBtn(
        gAct,
        `🏆 Qualified UCL/Kontinental: ${f.qualified ? "YA" : "BELUM"}`,
        () => mutate((x) => (x.qualified = !x.qualified), `Qualified Kontinental: ${!f.qualified ? "YA" : "TIDAK"}`),
        (f.qualified ? "on " : "") + "wide",
      );
      mkBtn(
        gAct,
        "🔄 Unlock Play Season Ulang",
        () =>
          mutate((x) => {
            x.simulatedAge = -1;
            x.pending = false;
            x.flowDone = false;
          }, "✅ Kunci musim di-reset — kamu bisa mainkan musim lagi di umur ini."),
        "wide",
      );
      bodyEl.appendChild(gAct);

      secTitle(bodyEl, "Match Boost (Simulasi & Momen Kunci)");
      const m = f.mods || { atk: 0, def: 0, luck: 0 };
      const gBoost = el("div", "fc-grid-3");
      mkBtn(
        gBoost,
        "Boost +30",
        () =>
          mutate((x) => {
            x.mods = { atk: 30, def: 30, luck: 30 };
          }, "✅ Match Boost: ATK +30, DEF +30, LUCK +30"),
        "accent",
      );
      mkBtn(
        gBoost,
        "OP +100",
        () =>
          mutate((x) => {
            x.mods = { atk: 100, def: 100, luck: 100 };
          }, "✅ OP Match Boost: ATK/DEF/LUCK +100!"),
        "gold",
      );
      mkBtn(
        gBoost,
        "Reset (0)",
        () =>
          mutate((x) => {
            x.mods = { atk: 0, def: 0, luck: 0 };
          }, "Match Boost di-reset ke 0."),
        "danger",
      );
      bodyEl.appendChild(gBoost);

      [
        ["atk", "Attack Boost (Gol & Rating)"],
        ["def", "Defense Boost (Assist & Rating)"],
        ["luck", "Luck Boost (Peluang Momen Kunci)"],
      ].forEach(([key, label]) => {
        stepperRow(
          bodyEl,
          label,
          `${m[key] || 0}`,
          () => mutate((x) => (x.mods[key] = clamp((x.mods[key] || 0) - 5, -50, 200)), `${key.toUpperCase()} -5`),
          () => mutate((x) => (x.mods[key] = clamp((x.mods[key] || 0) + 5, -50, 200)), `${key.toUpperCase()} +5`),
          () => mutate((x) => (x.mods[key] = 100), `${key.toUpperCase()} = 100`),
          async () => {
            const raw = await ask(`Set Match Boost ${key.toUpperCase()} (-50 s/d 200):`, m[key] || 0);
            if (raw === null) return;
            const n = Math.round(parseFloat(raw));
            if (!Number.isFinite(n)) return;
            mutate((x) => (x.mods[key] = clamp(n, -50, 200)), `${key.toUpperCase()} = ${clamp(n, -50, 200)}`);
          },
        );
      });
      bodyEl.appendChild(
        el(
          "div",
          "fc-note",
          "Catatan: game mereset f.mods tiap pergantian tahun. Aktifkan lagi sebelum menekan Play Season kalau mau gacor tiap musim.",
        ),
      );
    }

    // ------------------------------------------------------------------ TAB 3: KLUB & KONTRAK
    let selectedLeagueId = "ALL";
    let clubSearchQuery = "";

    function renderClubTab(f) {
      secTitle(bodyEl, "Status Karier & Aksi Cepat");
      const gStat = el("div", "fc-grid");
      mkBtn(
        gStat,
        "🚀 Paksa Turn Pro",
        () =>
          mutate(
            (x) => {
              x.active = true;
              x.retired = false;
              x.pro = true;
              x.youth = false;
              if (!x.club) {
                const leagues = getLeagues();
                const l = leagues[0];
                x.club = buildClubRef(l, l.clubs[0], 1);
                x.clubTrack = x.club.name;
                x.joinedYear = gameYear();
              }
              if (!x.wage || x.wage < 100000) {
                x.wage = estimateWage(x.club, x.skill, x.fame);
              }
              if (!x.contract || !x.contract.years) {
                x.contract = { wage: x.wage, years: 4, release: x.wage * 10 };
              } else {
                x.contract.wage = x.wage;
              }
            },
            "✅ Status dipaksa menjadi Pemain Profesional!",
            true,
          ),
        "accent",
      );
      mkBtn(
        gStat,
        "♻️ Un-retire (Aktif Lagi)",
        () =>
          mutate(
            (x) => {
              x.retired = false;
              x.active = true;
              if (!x.club) {
                const leagues = getLeagues();
                const l = leagues[0];
                x.club = buildClubRef(l, l.clubs[0], 1);
              }
            },
            "✅ Kembali aktif bermain!",
            true,
          ),
        f && f.retired ? "gold" : "",
      );
      if (window.FL_FUTBOL && typeof window.FL_FUTBOL.start === "function") {
        mkBtn(
          gStat,
          "⚽ Mulai Karier Normal",
          () => {
            closePanel();
            window.FL_FUTBOL.start();
          },
          "wide",
        );
      }
      bodyEl.appendChild(gStat);

      if (f) {
        secTitle(bodyEl, `Kontrak (${fmtMoney(f.wage)}/yr · ${(f.contract && f.contract.years) || 0} thn)`);
        const gWage = el("div", "fc-grid");
        [
          [1000000, "Gaji $1M/yr"],
          [10000000, "Gaji $10M/yr"],
          [50000000, "Gaji $50M/yr"],
          [100000000, "Gaji $100M/yr"],
        ].forEach(([amt, lbl]) => {
          mkBtn(gWage, lbl, () =>
            mutate((x) => {
              x.wage = amt;
              x.contract.wage = amt;
              if (!x.contract.years) x.contract.years = 4;
              if (!x.contract.release) x.contract.release = amt * 10;
            }, `✅ Gaji diset ke ${fmtMoney(amt)}/yr`),
          );
        });
        mkBtn(gWage, "✏️ Custom Gaji…", async () => {
          const raw = await ask("Set Gaji Tahunan ($):", f.wage || 1000000);
          if (raw === null) return;
          const n = Math.round(parseFloat(raw));
          if (!Number.isFinite(n) || n < 0) return;
          mutate((x) => {
            x.wage = n;
            x.contract.wage = n;
          }, `✅ Gaji = ${fmtMoney(n)}/yr`);
        });
        mkBtn(gWage, "📅 Durasi Kontrak…", async () => {
          const raw = await ask("Sisa tahun kontrak:", (f.contract && f.contract.years) || 4);
          if (raw === null) return;
          const n = Math.round(parseFloat(raw));
          if (!Number.isFinite(n) || n < 0) return;
          mutate((x) => {
            x.contract.years = clamp(n, 0, 20);
          }, `✅ Kontrak = ${clamp(n, 0, 20)} tahun`);
        });
        mkBtn(gWage, "🏷️ Release Clause…", async () => {
          const raw = await ask("Set Release Clause ($):", (f.contract && f.contract.release) || 0);
          if (raw === null) return;
          const n = Math.round(parseFloat(raw));
          if (!Number.isFinite(n) || n < 0) return;
          mutate((x) => {
            x.contract.release = n;
          }, `✅ Release Clause = ${fmtMoney(n)}`);
        });
        mkBtn(gWage, "🔓 Unlock Agent", () =>
          mutate((x) => {
            x.joinedYear = gameYear() - 5;
            x.clubRel = Math.min(x.clubRel, 65);
          }, "✅ Agent siap diajak cari tawaran transfer!"),
        );
        bodyEl.appendChild(gWage);
      }

      // Instant Transfer Picker
      secTitle(bodyEl, "Instant Transfer (Semua Klub & Liga)");
      const leagues = getLeagues();

      const sel = el("select", "fc-select");
      sel.innerHTML = `<option value="ALL">Semua Liga (${leagues.length} liga)</option>` +
        leagues
          .slice()
          .sort((a, b) => (b.rep || 0) - (a.rep || 0))
          .map((l) => `<option value="${esc(l.id)}">${esc(l.name)} — ${esc(l.country || "")}</option>`)
          .join("");
      sel.value = selectedLeagueId;
      sel.addEventListener("change", () => {
        selectedLeagueId = sel.value;
        populateClubList();
      });
      bodyEl.appendChild(sel);

      const search = el("input", "fc-input");
      search.type = "search";
      search.placeholder = "Cari klub (mis. Real Madrid, City, Persib...)";
      search.value = clubSearchQuery;
      search.addEventListener("input", () => {
        clubSearchQuery = search.value;
        populateClubList();
      });
      bodyEl.appendChild(search);

      const listBox = el("div", "fc-club-list");
      bodyEl.appendChild(listBox);

      function populateClubList() {
        listBox.innerHTML = "";
        const q = clubSearchQuery.trim().toLowerCase();
        const items = [];
        for (const l of leagues) {
          if (selectedLeagueId !== "ALL" && l.id !== selectedLeagueId) continue;
          for (const c of l.clubs || []) {
            items.push({ l, c, div: 1 });
          }
          for (const c of l.tier2 || []) {
            items.push({ l, c, div: 2 });
          }
        }
        const filtered = items
          .filter((x) => {
            if (!q) return true;
            return (
              String(x.c.name || "").toLowerCase().includes(q) ||
              String(x.l.name || "").toLowerCase().includes(q) ||
              String(x.l.country || "").toLowerCase().includes(q)
            );
          })
          .sort((a, b) => (b.c.rep || 0) - (a.c.rep || 0))
          .slice(0, 60);

        if (!filtered.length) {
          listBox.appendChild(el("div", "fc-club-item", "Tidak ada klub yang cocok."));
          return;
        }
        const curName = f && f.club ? f.club.name : "";
        const curLid = f && f.club ? f.club.lId : "";

        filtered.forEach(({ l, c, div }) => {
          const isCur = curName === c.name && curLid === l.id;
          const row = el("div", `fc-club-item${isCur ? " cur" : ""}`);
          row.innerHTML = `
            <div>
              <strong>${esc(c.name)}</strong>${isCur ? " ✓" : ""}
              <div class="fc-club-meta">${esc(div === 2 ? l.tier2Name || l.name + " 2" : l.name)} · ${esc(l.country || "")}</div>
            </div>
            <span class="fc-badge">REP ${c.rep || 70}</span>
          `;
          row.addEventListener("click", () => {
            mutate(
              (x) => {
                const ref = buildClubRef(l, c, div);
                x.active = true;
                x.retired = false;
                x.pro = true;
                x.youth = false;
                x.club = ref;
                x.clubTrack = ref.name;
                x.loan = null;
                x.joinedYear = gameYear();
                const fair = estimateWage(ref, x.skill, x.fame);
                x.wage = Math.max(x.wage || 0, fair);
                x.contract = {
                  wage: x.wage,
                  years: Math.max(4, (x.contract && x.contract.years) || 4),
                  release: x.wage * 12,
                };
              },
              `✅ Pindah ke ${c.name} (${l.name})!`,
              true,
            );
          });
          listBox.appendChild(row);
        });
      }
      populateClubList();
    }

    // ------------------------------------------------------------------ TAB 4: KARIR & TROFI
    function spawnTrophy(f, name, kind, icon, sub, yr) {
      if (!Array.isArray(f.trophies)) f.trophies = [];
      if (f.trophies.length >= 400) f.trophies.shift();
      f.trophies.push({
        n: name,
        k: kind,
        y: yr != null ? yr : gameYear(),
        c: sub || "",
        i: trophyArt(name) || icon || ICON_BALL,
      });
      f.fame = clamp(f.fame + (kind === "individual" ? 3 : 2), 0, 100);
    }

    function renderCareerTab(f) {
      if (!f) {
        bodyEl.appendChild(el("div", "fc-warn", "Mulai karier Football dulu supaya statistik, timnas, dan trofi bisa diedit."));
        return;
      }

      secTitle(bodyEl, "Statistik Karier");
      [
        ["apps", "Appearances (Laga)"],
        ["goals", "Goals (Gol)"],
        ["assists", "Assists"],
        ["seasons", "Seasons Played"],
      ].forEach(([key, label]) => {
        const cur = Number(f.career[key]) || 0;
        const row = el("div", "fc-row");
        row.appendChild(el("span", "fc-row-lbl", label));
        const step = el("div", "fc-step");
        const b10 = el("button", "", "+10");
        b10.type = "button";
        b10.addEventListener("click", () =>
          mutate((x) => (x.career[key] = Math.max(0, (Number(x.career[key]) || 0) + 10)), `${label} +10`),
        );
        const vBtn = el("span", "fc-row-val", String(cur));
        vBtn.addEventListener("click", async () => {
          const raw = await ask(`Set ${label}:`, cur);
          if (raw === null) return;
          const n = Math.round(parseFloat(raw));
          if (!Number.isFinite(n) || n < 0) return;
          mutate((x) => (x.career[key] = n), `${label} = ${n}`);
        });
        const b50 = el("button", "", "+50");
        b50.type = "button";
        b50.addEventListener("click", () =>
          mutate((x) => (x.career[key] = Math.max(0, (Number(x.career[key]) || 0) + 50)), `${label} +50`),
        );
        step.append(b10, vBtn, b50);
        row.appendChild(step);
        bodyEl.appendChild(row);
      });

      secTitle(bodyEl, `Tim Nasional (${bornName()})`);
      const gNat = el("div", "fc-grid");
      mkBtn(
        gNat,
        f.nat.called ? "🏳️ Sudah Dipanggil Timnas" : "📣 Paksa Panggilan Timnas",
        () =>
          mutate((x) => {
            x.nat.called = true;
            if (!x.nat.debut) x.nat.debut = gameYear();
            x.nat.caps = Math.max(1, Number(x.nat.caps) || 0);
          }, `✅ Dipanggil ke Timnas ${bornName()}!`),
        (f.nat.called ? "on " : "accent ") + "wide",
      );
      mkBtn(gNat, `Caps: ${f.nat.caps} (+10)`, () =>
        mutate((x) => {
          x.nat.called = true;
          if (!x.nat.debut) x.nat.debut = gameYear();
          x.nat.caps = (Number(x.nat.caps) || 0) + 10;
        }, "✅ Caps Timnas +10"),
      );
      mkBtn(gNat, `Gol Timnas: ${f.nat.goals} (+10)`, () =>
        mutate((x) => {
          x.nat.called = true;
          if (!x.nat.debut) x.nat.debut = gameYear();
          x.nat.goals = (Number(x.nat.goals) || 0) + 10;
        }, "✅ Gol Timnas +10"),
      );
      mkBtn(gNat, "✏️ Edit Caps…", async () => {
        const raw = await ask("Set National Team Caps:", f.nat.caps || 0);
        if (raw === null) return;
        const n = Math.round(parseFloat(raw));
        if (!Number.isFinite(n) || n < 0) return;
        mutate((x) => {
          x.nat.called = n > 0;
          if (n > 0 && !x.nat.debut) x.nat.debut = gameYear();
          x.nat.caps = n;
        }, `✅ Caps Timnas = ${n}`);
      });
      mkBtn(gNat, "✏️ Edit Gol Timnas…", async () => {
        const raw = await ask("Set National Team Goals:", f.nat.goals || 0);
        if (raw === null) return;
        const n = Math.round(parseFloat(raw));
        if (!Number.isFinite(n) || n < 0) return;
        mutate((x) => {
          x.nat.called = true;
          if (!x.nat.debut) x.nat.debut = gameYear();
          x.nat.goals = n;
        }, `✅ Gol Timnas = ${n}`);
      });
      bodyEl.appendChild(gNat);

      secTitle(bodyEl, `Spawn Trofi (Total: ${f.trophies.length})`);
      const gTr = el("div", "fc-grid");
      mkBtn(
        gTr,
        "👑 Paket GOAT (All Major)",
        () =>
          mutate((x) => {
            const clubName = x.club ? x.club.name : "Elite FC";
            const lName = (x.club && x.club.lName) || "Premier League";
            const cupName = (x.club && x.club.cup) || "FA Cup";
            const contName = (x.club && x.club.continental) || "Champions League";
            spawnTrophy(x, "Ballon d'Or", "individual", "emoji/1f3c6.png", "World football");
            spawnTrophy(x, "Golden Boot", "individual", "emoji/1f3c5.png", lName);
            spawnTrophy(x, "Player of the Season", "individual", "emoji/1f3c6.png", lName);
            spawnTrophy(x, lName, "club", x.club && (x.club.lLogo || x.club.logo), clubName);
            spawnTrophy(x, cupName, "cup", x.club && (x.club.cupLogo || x.club.logo), clubName);
            spawnTrophy(x, contName, "continental", x.club && x.club.logo, clubName);
            spawnTrophy(x, `${bornName()} · World Cup`, "nation", flagIcon(), "National team");
          }, "🏆 7 Trofi GOAT ditambahkan ke lemari trofi!"),
        "gold wide",
      );

      const quickTrophies = [
        ["Ballon d'Or", "individual", "emoji/1f3c6.png", () => "World football"],
        ["Golden Boot", "individual", "emoji/1f3c5.png", (x) => (x.club && x.club.lName) || "League"],
        ["Golden Glove", "individual", "emoji/1f9e4.png", (x) => (x.club && x.club.lName) || "League"],
        ["Yashin Trophy", "individual", "emoji/1f9e4.png", () => "World football"],
        ["Kopa Trophy", "individual", "emoji/1f3c6.png", () => "World football"],
        ["Player of the Season", "individual", "emoji/1f3c6.png", (x) => (x.club && x.club.lName) || "League"],
        [
          () => (f.club && f.club.lName) || "Premier League",
          "club",
          () => f.club && (f.club.lLogo || f.club.logo),
          (x) => (x.club && x.club.name) || "Club",
          "🏆 Juara Liga",
        ],
        [
          () => (f.club && f.club.cup) || "Domestic Cup",
          "cup",
          () => f.club && (f.club.cupLogo || f.club.logo),
          (x) => (x.club && x.club.name) || "Club",
          "🏆 Piala Domestik",
        ],
        [
          () => (f.club && f.club.continental) || "Champions League",
          "continental",
          () => f.club && f.club.logo,
          (x) => (x.club && x.club.name) || "Club",
          "⭐ UCL / Kontinental",
        ],
        [
          () => `${bornName()} · World Cup`,
          "nation",
          () => flagIcon(),
          () => "National team",
          "🌍 World Cup",
        ],
        [
          () => `${bornName()} · European Championship`,
          "nation",
          () => flagIcon(),
          () => "National team",
          "🇪🇺 Euro / Kontinental",
        ],
        [
          () => `${bornName()} · Copa América`,
          "nation",
          () => flagIcon(),
          () => "National team",
          "🌎 Copa América",
        ],
      ];

      quickTrophies.forEach(([nameOrFn, kind, icoOrFn, subFn, btnLabel]) => {
        const label = btnLabel || (typeof nameOrFn === "function" ? nameOrFn() : nameOrFn);
        mkBtn(gTr, label, () =>
          mutate((x) => {
            const name = typeof nameOrFn === "function" ? nameOrFn(x) : nameOrFn;
            const ico = typeof icoOrFn === "function" ? icoOrFn(x) : icoOrFn;
            spawnTrophy(x, name, kind, ico, subFn(x));
          }, `🏆 +1 ${typeof nameOrFn === "function" ? nameOrFn(f) : nameOrFn}`),
        );
      });

      mkBtn(gTr, "✏️ Custom Trofi…", async () => {
        const name = await ask("Nama trofi:", "Champions League", "text");
        if (!name || !name.trim()) return;
        mutate((x) => {
          spawnTrophy(x, name.trim(), "individual", "emoji/1f3c6.png", (x.club && x.club.name) || "Custom");
        }, `🏆 +1 ${name.trim()}`);
      });

      mkBtn(
        gTr,
        "↩️ Hapus Trofi Terakhir",
        () =>
          mutate((x) => {
            if (x.trophies.length) x.trophies.pop();
          }, f.trophies.length ? "Trofi terakhir dihapus." : "Lemari trofi masih kosong."),
        "danger",
      );
      bodyEl.appendChild(gTr);
    }

    function renderTab() {
      renderSummary();
      bodyEl.innerHTML = "";
      const f = ensureFutbol(false);
      if (activeTab === "stats") renderStatsTab(f);
      else if (activeTab === "match") renderMatchTab(f);
      else if (activeTab === "club") renderClubTab(f);
      else if (activeTab === "career") renderCareerTab(f);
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

    // Touch-safe FAB dragging (threshold 8px)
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

    // Drag panel by header
    const panelHead = panel.querySelector(".fc-head");
    let pTrack = false,
      pDrag = false,
      pStartX = 0,
      pStartY = 0,
      pOffX = 0,
      pOffY = 0;

    panelHead.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".fc-close")) return;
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

    window.FL_FUTBOL_CHEAT = {
      version: VERSION,
      open: openPanel,
      close: closePanel,
      refresh: renderTab,
    };

    console.log(`[futbol-cheat] v${VERSION} loaded`);
  }

  boot();
})();
