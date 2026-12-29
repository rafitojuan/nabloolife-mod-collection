/* NaBlooLife — Titan Empire v1.4.0 (JuanKebab Modpack Edition)
 * Build trillion-dollar conglomerates across aerospace, EV/robotics, social networks, cloud/AI, biotech & hardware.
 * State: state.jkTitan (pure JSON, zero collision with state.biz, state.empire, state.celeb, or wall-street.js).
 * API: window.FL_TITAN
 */
(() => {
  "use strict";
  if (window.FL_TITAN && window.FL_TITAN.__titanV1) return;

  const VERSION = "1.4.0";
  const STYLE_ID = "jkTitanStyle";
  const MAX_COMPANIES = 4;

  // ------------------------------------------------------------------ Helpers
  const hasState = () => typeof state !== "undefined" && state && typeof state === "object";
  const clampN = (n, a = 0, b = 100) => Math.max(a, Math.min(b, Number.isFinite(n) ? n : 0));
  const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const chance = (p) => {
    try {
      if (typeof window.chance === "function") return window.chance(p);
    } catch {}
    return Math.random() < p;
  };
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const E = (code) => `emoji/${code}.png`;
  const chevHtml = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const dotsHtml = () => (typeof DOTS !== "undefined" ? DOTS : "");
  const backIconHtml = () => (typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;");
  const safePlay = (n) => {
    try {
      if (typeof play === "function") play(n);
    } catch {}
  };
  const safeSay = (msg) => {
    try {
      if (typeof say === "function") say(msg);
    } catch {}
  };
  const safeRenderStats = () => {
    try {
      if (typeof renderStats === "function") renderStats();
    } catch {}
  };
  const safeSave = () => {
    try {
      if (window.Engine && window.Engine.Storage && typeof window.Engine.Storage.markDirty === "function") {
        window.Engine.Storage.markDirty("titan-empire");
      }
    } catch {}
    try {
      if (typeof window.blSaveLife === "function") window.blSaveLife(true);
      else if (typeof saveLife === "function") saveLife(true);
    } catch {}
  };
  const safeNotice = (title, body, cb) => {
    if (typeof notice === "function") return notice(title, body, cb || null, true);
    if (cb) cb();
  };
  const safeConfirm = (title, msg, onYes) => {
    if (typeof iosConfirm === "function") return iosConfirm(title, msg, onYes);
    if (typeof confirm !== "function" || confirm(`${title}\n\n${msg}`)) onYes();
  };
  const safeCard = (cfg) => {
    if (typeof jCard === "function") return jCard(cfg);
    safeNotice(cfg.title || "Titan Empire", cfg.lead || "", cfg.choices && cfg.choices[0] ? cfg.choices[0][1] : null);
  };
  const yearNow = () => {
    if (!hasState()) return 2026;
    if (Number.isFinite(state.birthYear) && Number.isFinite(state.age)) return state.birthYear + state.age;
    return 2026;
  };
  const isOldEraNow = () => {
    try {
      if (typeof isOldEra === "function" && isOldEra()) return true;
    } catch {}
    return yearNow() < 1975;
  };
  const inflMul = () => {
    try {
      if (typeof window.inflFx === "function") {
        const v = Number(window.inflFx(1));
        if (Number.isFinite(v) && v > 0) return v;
      }
    } catch {}
    const yr = yearNow();
    if (yr < 1900) return 0.06;
    if (yr < 1950) return 0.14;
    if (yr < 1975) return 0.25;
    if (yr < 2000) return 0.55;
    return 1;
  };
  const scaleCash = (amt2026) => Math.max(100, Math.round(amt2026 * inflMul()));
  const fmtMoney = (n) => {
    const v = Number(n) || 0;
    const abs = Math.abs(v);
    const sign = v < 0 ? "-" : "";
    if (abs >= 1e12) return `${sign}$${(abs / 1e12).toFixed(2)}T`;
    if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(2)}B`;
    if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(2)}M`;
    if (abs >= 1e3) return `${sign}$${(abs / 1e3).toFixed(1)}K`;
    return `${sign}$${Math.round(abs).toLocaleString("en-US")}`;
  };
  const fmtUsers = (n) => {
    const v = Number(n) || 0;
    if (v >= 1e9) return `${(v / 1e9).toFixed(2)}B`;
    if (v >= 1e6) return `${(v / 1e6).toFixed(1)}M`;
    if (v >= 1e3) return `${(v / 1e3).toFixed(1)}K`;
    return String(Math.round(v));
  };
  const getFame = () => {
    if (!hasState()) return 0;
    return clampN(Number(state.art && state.art.fame) || 0);
  };
  const addPlayerFame = (delta) => {
    if (!hasState() || !delta) return;
    if (!state.art) state.art = { fameOn: true, fame: 0 };
    if (delta > 0 && !state.art.fameOn) state.art.fameOn = true;
    state.art.fame = clampN((Number(state.art.fame) || 0) + delta);
    if (window.FL_CELEB_LIFE && typeof window.FL_CELEB_LIFE.state === "function") {
      try {
        const cs = window.FL_CELEB_LIFE.state();
        if (cs) {
          cs.buzz = clampN((cs.buzz || 0) + Math.round(delta * 1.4));
          if (delta > 0) cs.fans = (cs.fans || 0) + Math.round(delta * 45000);
        }
      } catch {}
    }
  };
  const addPublicLove = (delta) => {
    if (window.FL_CELEB_LIFE && typeof window.FL_CELEB_LIFE.state === "function") {
      try {
        const cs = window.FL_CELEB_LIFE.state();
        if (cs) cs.love = clampN((cs.love || 60) + delta);
      } catch {}
    }
  };
  const addStat = (name, delta) => {
    if (!hasState()) return;
    state.stats = state.stats || {};
    state.stats[name] = clampN((Number(state.stats[name]) || 50) + delta);
  };
  const ceoName = () => {
    if (!hasState()) return "Founder";
    return [state.first, state.last].filter(Boolean).join(" ") || "Founder";
  };
  const hasPoliticalPull = () => {
    if (!hasState()) return false;
    return !!(
      (state.politics && state.politics.active) ||
      (state.dictatorship && state.dictatorship.status === "ruling") ||
      (state.royal && !state.royal.abdicated)
    );
  };

  // ------------------------------------------------------------------ Sector Data (6 Full Sectors, 24 R&D Techs)
  const SECTORS = [
    {
      id: "aerospace",
      name: "Aerospace & Defense",
      oldName: "Aviation & Ordnance",
      icon: E("1f680"),
      inspo: "Orbital launch systems, satellites & defense contracts",
      seedCost: 1200000,
      baseRev: 2600000,
      margin: 0.24,
      mult: 9.5,
      metricLabel: "Launches",
      sigTitle: "Launch & Defense Mission",
      sigSub: "Test rockets, deploy satellites, or bid on defense payloads",
      names: ["Valiant Aerospace", "Aegis Dynamics", "Apex Orbital", "Hyperion Defense", "Valkyrie Orbital", "Stratos Launch"],
      products: ["Orbital Booster Mk IV", "Global Satellite Mesh", "Autonomous Recon Drone", "Heavy Lunar Lander", "Hypersonic Jet", "Mars Cargo Capsule"],
      oldProducts: ["Twin-Engine Biplane", "Long-Range Airship", "Steel Artillery Turret", "Transatlantic Clipper", "Turbine Prototype", "High-Altitude Balloon"],
      techs: [
        { id: "aero_reuse", name: "Reusable Boosters", cost: 100, mult: 1.38, margin: 0.06, desc: "Slash launch cost & dominate orbital bids" },
        { id: "aero_sat", name: "LEO Satellite Internet", cost: 160, mult: 1.5, margin: 0.08, desc: "Global broadband subscription cash flow" },
        { id: "aero_def", name: "Autonomous Defense Grid", cost: 220, mult: 1.58, margin: 0.07, desc: "Unlocks elite government mega-contracts" },
        { id: "aero_mars", name: "Deep-Space Starship", cost: 340, mult: 1.85, margin: 0.05, desc: "Human-rated interplanetary flagship rocket" },
      ],
    },
    {
      id: "ev",
      name: "EV, Robotics & Energy",
      oldName: "Motors, Grid & Automation",
      icon: E("26a1"),
      inspo: "Electric fleets, autonomous robotics & clean power grids",
      seedCost: 900000,
      baseRev: 2400000,
      margin: 0.19,
      mult: 8.5,
      metricLabel: "Factories",
      sigTitle: "Build Gigafactory",
      sigSub: "Expand global production lines, batteries & robot assembly",
      names: ["VoltDrive Motors", "Helios Robotics", "Torque Energy", "Kinetic Dynamics", "Axiom Auto", "Solstice EV"],
      products: ["Model V Sedan", "Autonomous Robotaxi", "Grid Mega-Battery", "Humanoid Worker Bot", "Solar Roof Tiles", "Hyper Electric Truck"],
      oldProducts: ["Model T-Class Coupe", "Hydro Turbine Generator", "Assembly Line Press", "Electric Tram Motor", "Diesel Locomotive", "Steel Chassis Plant"],
      techs: [
        { id: "ev_cell", name: "Solid-State Batteries", cost: 100, mult: 1.32, margin: 0.06, desc: "Double range & cut battery costs 35%" },
        { id: "ev_fsd", name: "Full Self-Driving L5", cost: 180, mult: 1.55, margin: 0.09, desc: "Unlocks global robotaxi software margin" },
        { id: "ev_bot", name: "Humanoid Workforce Bot", cost: 260, mult: 1.68, margin: 0.08, desc: "Automate factories & sell bots worldwide" },
        { id: "ev_grid", name: "Micro-Fusion Core", cost: 360, mult: 1.9, margin: 0.1, desc: "Near-infinite clean energy supremacy" },
      ],
    },
    {
      id: "social",
      name: "Social Media & Metaverse",
      oldName: "Media, Press & Radio Network",
      icon: E("1f4f1"),
      inspo: "Global digital networks, ad platforms & spatial computing",
      seedCost: 220000,
      baseRev: 950000,
      margin: 0.36,
      mult: 10.5,
      metricLabel: "Active Users",
      sigTitle: "Growth & Ad Push",
      sigSub: "Tune feed algorithm, launch VR/AR push or expand ad network",
      names: ["PulseNet", "EchoSocial", "NexusVerse", "Beacon Labs", "VibeGraph", "Sphere Social"],
      products: ["Short-Video Reels", "Encrypted Messenger", "VR Horizon Headset", "AR Smart Glasses", "AI Feed Engine", "Creator Marketplace"],
      oldProducts: ["Daily Broadsheet", "National Radio Show", "Wire Photo Service", "Evening News Reel", "Comic Syndicate", "Magazine Chain"],
      techs: [
        { id: "soc_alg", name: "Hyper-Viral Algorithm", cost: 90, mult: 1.35, margin: 0.07, desc: "Explosive user growth & ad engagement" },
        { id: "soc_ads", name: "Precision Ad Graph", cost: 150, mult: 1.48, margin: 0.1, desc: "Industry-leading margin per active user" },
        { id: "soc_vr", name: "Mixed-Reality OS", cost: 240, mult: 1.55, margin: 0.05, desc: "Dominate spatial computing & hardware" },
        { id: "soc_ai", name: "AI Companion Network", cost: 320, mult: 1.75, margin: 0.08, desc: "Billion-user autonomous digital world" },
      ],
    },
    {
      id: "cloud_ai",
      name: "E-Commerce, Cloud & AI",
      oldName: "Freight, Catalog & Computing",
      icon: E("1f916"),
      inspo: "Global logistics, cloud infrastructure & frontier intelligence",
      seedCost: 350000,
      baseRev: 1800000,
      margin: 0.22,
      mult: 11.0,
      metricLabel: "Data Centers",
      sigTitle: "Cloud & AI Cluster",
      sigSub: "Build GPU data centers, fulfillment hubs & train frontier AI",
      names: ["OmniCart Global", "Nimbus Cloud", "Cortex AI", "Vertex Compute", "Meridian Prime", "Tensor Corp"],
      products: ["1-Hour Drone Delivery", "Enterprise Cloud Suite", "Frontier LLM v5", "AI GPU Rack Cluster", "Prime Membership Tier", "Autonomous Warehouse"],
      oldProducts: ["Mail-Order Catalog", "National Rail Freight", "Department Depot", "Punch-Card Tabulator", "Vacuum-Tube Mainframe", "Telegraph Clearinghouse"],
      techs: [
        { id: "ai_log", name: "Predictive Logistics", cost: 95, mult: 1.32, margin: 0.05, desc: "Same-day global fulfillment network" },
        { id: "ai_cld", name: "Global Cloud Backbone", cost: 165, mult: 1.52, margin: 0.1, desc: "High-margin recurring enterprise ARR" },
        { id: "ai_gpu", name: "Custom AI Accelerators", cost: 250, mult: 1.65, margin: 0.09, desc: "Sell compute picks & shovels to everyone" },
        { id: "ai_agi", name: "Frontier AGI Model", cost: 380, mult: 2.05, margin: 0.08, desc: "Civilization-defining intelligence leap" },
      ],
    },
    {
      id: "biotech",
      name: "Biotech & Longevity",
      oldName: "Pharma & Medical Research",
      icon: E("1f9ec"),
      inspo: "Next-gen therapeutics, gene editing & longevity science",
      seedCost: 750000,
      baseRev: 1700000,
      margin: 0.31,
      mult: 9.8,
      metricLabel: "Approvals",
      sigTitle: "Run Clinical Trial",
      sigSub: "Advance drugs through Phase I–III for massive patent upside",
      names: ["HelixBio", "Genesis Therapeutics", "Aethel Longevity", "Vanguard Med", "Kinetix Bio", "NovaGene Labs"],
      products: ["mRNA Immunity Shot", "Metabolic Weight Drug", "CRISPR Cure Therapy", "Stem-Cell Heart Patch", "Neural Recovery Gel", "Anti-Aging Serum"],
      oldProducts: ["Antibiotic Compound", "Sterile Surgical Kit", "Vaccine Serum", "Heart Tonic Elixir", "X-Ray Plate Film", "Anesthetic Formula"],
      techs: [
        { id: "bio_seq", name: "AI Protein Folding", cost: 100, mult: 1.36, margin: 0.06, desc: "Speed up drug discovery & trial odds" },
        { id: "bio_crispr", name: "Gene-Edit Platform", cost: 175, mult: 1.52, margin: 0.08, desc: "High-price curative rare-disease patents" },
        { id: "bio_cyber", name: "Bio-Cybernetic Implants", cost: 245, mult: 1.62, margin: 0.07, desc: "Restorative bionic limbs & organ prints" },
        { id: "bio_long", name: "Longevity Rejuvenation", cost: 350, mult: 1.92, margin: 0.09, desc: "Extends lifespan & boosts CEO Health!" },
      ],
    },
    {
      id: "hardware",
      name: "Tech Hardware & Ecosystem",
      oldName: "Precision Instruments & Optics",
      icon: E("1f4bb"),
      inspo: "Flagship devices, custom silicon & retail ecosystems",
      seedCost: 600000,
      baseRev: 2200000,
      margin: 0.28,
      mult: 9.2,
      metricLabel: "Devices",
      sigTitle: "Chip Foundry & Store",
      sigSub: "Expand retail stores, custom silicon & ecosystem lock-in",
      names: ["Orchard Tech", "Monolith Devices", "Prism Silicon", "Krono Systems", "Atelier Hardware", "Apex Labs"],
      products: ["Flagship Titanium Phone", "Pro Studio Laptop", "Spatial Pro Headset", "Ultra Smart Watch", "Custom M-Series Chip", "Wireless Studio Pods"],
      oldProducts: ["Mechanical Calculator", "Precision Camera", "Shortwave Radio Set", "Desktop Typewriter", "Phonograph Console", "Pocket Chronograph"],
      techs: [
        { id: "hw_soc", name: "3nm Custom Silicon", cost: 105, mult: 1.35, margin: 0.07, desc: "Unmatched battery life & chip margins" },
        { id: "hw_os", name: "Walled-Garden App Store", cost: 160, mult: 1.48, margin: 0.11, desc: "Collect 30% platform cut every year" },
        { id: "hw_sup", name: "Zero-Defect Supply Chain", cost: 225, mult: 1.42, margin: 0.08, desc: "Resilient global factories & thin inventory" },
        { id: "hw_quant", name: "Personal Quantum Core", cost: 340, mult: 1.88, margin: 0.08, desc: "Next-era computing breakthrough" },
      ],
    },
  ];
  const SECTOR_BY_ID = Object.fromEntries(SECTORS.map((s) => [s.id, s]));

  const STAGES = [
    { name: "Bootstrapped", next: "Seed Round", raiseVal: 2.5e6, minRev: 0, dilution: 12 },
    { name: "Seed Startup", next: "Series A", raiseVal: 18e6, minRev: 1.2e6, dilution: 16 },
    { name: "Series A", next: "Series B", raiseVal: 120e6, minRev: 8e6, dilution: 14 },
    { name: "Series B", next: "Series C", raiseVal: 650e6, minRev: 40e6, dilution: 11 },
    { name: "Series C", next: "IPO", raiseVal: 2.5e9, minRev: 180e6, dilution: 15 },
    { name: "Public (IPO)", next: null, raiseVal: 0, minRev: 0, dilution: 0 },
  ];

  const EXEC_ROLES = [
    { key: "cto", label: "CTO", full: "Chief Technology Officer", icon: E("1f52c"), perk: "R&D speed & product quality", basePay: 420000 },
    { key: "coo", label: "COO", full: "Chief Operating Officer", icon: E("2699-fe0f"), perk: "Margins, scaling & reliability", basePay: 380000 },
    { key: "cfo", label: "CFO", full: "Chief Financial Officer", icon: E("1f4ca"), perk: "Valuation, cash & IPO premium", basePay: 390000 },
    { key: "legal", label: "CLO", full: "Head of Legal", icon: E("2696-fe0f"), perk: "Antitrust shield & lawsuit defense", basePay: 340000 },
  ];

  const LAB_PROJECTS = [
    { id: "ai_assist", name: "Personal AI Assistant", icon: E("1f916"), maxLv: 3, costs: [15e6, 80e6, 350e6], desc: "Autonomous voice assistant: +R&D speed, +Smarts & lower scandal damage" },
    { id: "armor", name: "Powered Exoskeleton Suit", icon: E("1f6e1-fe0f"), maxLv: 3, costs: [40e6, 180e6, 650e6], desc: "Iconic high-tech armor: +Fame, +Health boost & personal protection" },
    { id: "fusion", name: "Clean Fusion Core", icon: E("26a1"), maxLv: 3, costs: [90e6, 400e6, 1.5e9], desc: "Compact reactor: boosts ALL company valuations & operating margins" },
    { id: "mars", name: "Mars Colony Ark", icon: E("1f680"), maxLv: 5, costs: [200e6, 600e6, 1.5e9, 3.5e9, 8e9], desc: "5-stage interplanetary program: establish humanity's backup world" },
    { id: "bci", name: "Neural BCI Implant", icon: E("1f9e0"), maxLv: 3, costs: [60e6, 250e6, 900e6], desc: "Brain-computer link: boosts CEO Smarts, Happiness & tech score" },
  ];

  const EXEC_FIRST = ["Elena", "Marcus", "Priya", "Julian", "Mei", "Devon", "Sora", "Claire", "Viktor", "Amara", "Noah", "Nadia", "Kenji", "Rafael", "Hanna", "Omar"];
  const EXEC_LAST = ["Vance", "Chen", "Patel", "Mercer", "Kowalski", "Sato", "Sterling", "Reyes", "Lindqvist", "Okafor", "Volkov", "Bhat", "Moreau", "Kim", "Brooks", "Almeida"];
  const RIVAL_PRE = ["Quantum", "Hyper", "Aero", "Nova", "Cobalt", "Pulse", "Strata", "Lumina", "Cipher", "Vector", "Orion", "Omni"];
  const RIVAL_SUF = ["Labs", "AI", "Systems", "Robotics", "Bio", "Cloud", "Space", "Dynamics", "Tech", "Compute", "Networks", "Works"];
  const CITIES_GIGA = ["Austin, USA", "Berlin, Germany", "Shanghai, China", "Monterrey, Mexico", "Batam, Indonesia", "Bangalore, India", "Osaka, Japan", "Riyadh, Saudi Arabia", "Dublin, Ireland", "Toronto, Canada"];

  // ------------------------------------------------------------------ State & Migration
  function tState() {
    if (!hasState()) return null;
    if (!state.jkTitan || typeof state.jkTitan !== "object") {
      state.jkTitan = {
        v: 1,
        seq: 1,
        companies: [],
        exited: [],
        market: [],
        marketAge: -1,
        lab: { unlocked: false, projects: {} },
        foundation: { name: "", donated: 0, grants: 0, lastAge: -1 },
        lastAge: -1,
        oustedCount: 0,
      };
    }
    const t = state.jkTitan;
    if (!Array.isArray(t.companies)) t.companies = [];
    if (!Array.isArray(t.exited)) t.exited = [];
    if (!Array.isArray(t.market)) t.market = [];
    if (!t.lab || typeof t.lab !== "object") t.lab = { unlocked: false, projects: {} };
    if (!t.lab.projects || typeof t.lab.projects !== "object") t.lab.projects = {};
    if (!t.foundation || typeof t.foundation !== "object") t.foundation = { name: "", donated: 0, grants: 0, lastAge: -1 };
    if (typeof t.seq !== "number") t.seq = t.companies.length + 1;
    // Auto-unlock Secret Lab once player hits $25M (scaled) or owns a company valued >= $100M
    if (!t.lab.unlocked && ((state.money || 0) >= scaleCash(25e6) || t.companies.some((c) => c.valuation >= scaleCash(100e6)))) {
      t.lab.unlocked = true;
    }
    return t;
  }

  function makeTicker(name) {
    const letters = String(name || "TTN").toUpperCase().replace(/[^A-Z]/g, "");
    if (letters.length >= 4) return letters.slice(0, 4);
    return (letters + "TECH").slice(0, 4);
  }

  function calcTotalEquityVal(c) {
    return Math.round((Number(c.valuation) || 0) * ((Number(c.equity) || 0) / 100));
  }

  function playerTitanWorth() {
    const t = tState();
    if (!t) return 0;
    return t.companies.reduce((sum, c) => sum + (c.ousted ? 0 : 0) + calcTotalEquityVal(c), 0);
  }

  function techCount(c) {
    return Object.keys(c.techs || {}).filter((k) => c.techs[k]).length;
  }

  function labBonus(id) {
    const t = tState();
    return Number((t && t.lab && t.lab.projects && t.lab.projects[id]) || 0);
  }

  function execOf(c, roleKey) {
    return c.execs && c.execs[roleKey] ? c.execs[roleKey] : null;
  }

  function execSkill(c, roleKey) {
    const e = execOf(c, roleKey);
    return e ? clampN(Number(e.skill) || 50) : 35;
  }

  function recalcCompany(c) {
    const sec = SECTOR_BY_ID[c.sector] || SECTORS[0];
    const unlocked = sec.techs.filter((tx) => c.techs && c.techs[tx.id]);
    const techMult = unlocked.reduce((m, tx) => m * tx.mult, 1);
    const techMargin = unlocked.reduce((m, tx) => m + tx.margin, 0);
    const cfoBonus = 1 + (execSkill(c, "cfo") - 40) * 0.005;
    const fusionBonus = 1 + labBonus("fusion") * 0.16;
    const hypeBonus = 0.8 + (clampN(c.hype, 0, 100) / 100) * 0.65;
    const heatPenalty = Math.max(0.68, 1 - (clampN(c.heat, 0, 100) / 100) * 0.25);
    const stageMult = c.stage >= 5 ? 1.35 : 1 + c.stage * 0.1;

    c.effectiveMargin = Math.max(0.04, Math.min(0.68, sec.margin + techMargin + (execSkill(c, "coo") - 45) * 0.0018 + labBonus("fusion") * 0.025));
    const revBase = Math.max(scaleCash(150000), Number(c.revenue) || 0);
    const profitBase = Math.max(revBase * 0.12, revBase * c.effectiveMargin);
    c.valuation = Math.max(
      scaleCash(250000),
      Math.round(revBase * sec.mult * 0.42 * techMult * cfoBonus * fusionBonus * hypeBonus * heatPenalty * stageMult + profitBase * 2.5),
    );
    if (c.stage >= 5) {
      if (!c.sharesTotal) c.sharesTotal = 100e6;
      c.sharePrice = Math.max(0.5, +(c.valuation / c.sharesTotal).toFixed(2));
    }
    return c;
  }

  function refreshAcquisitionMarket(force) {
    const t = tState();
    if (!t) return [];
    if (!force && t.marketAge === state.age && t.market.length) return t.market;
    t.marketAge = state.age;
    t.market = [];
    for (let i = 0; i < 4; i++) {
      const sec = pick(SECTORS);
      const name = `${pick(RIVAL_PRE)} ${pick(RIVAL_SUF)}`;
      const tier = rint(1, 3);
      const rev = scaleCash((tier === 1 ? rint(800, 3500) : tier === 2 ? rint(6000, 28000) : rint(45000, 220000)) * 1000);
      const price = Math.round(rev * (2.2 + Math.random() * 2.2));
      t.market.push({
        id: `acq_${state.age}_${i}_${rint(100, 999)}`,
        name,
        sector: sec.id,
        rev,
        price,
        rdBoost: tier * 24 + rint(6, 20),
        hypeBoost: rint(3, 10),
        antitrust: tier * 6 + rint(2, 8),
        bought: false,
      });
    }
    return t.market;
  }

  // ------------------------------------------------------------------ Styles (Theme-Adaptive Pills)
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = `
      .jk-te-pill {
        display: inline-block; padding: 2px 6px; margin-left: 5px;
        border-radius: 999px; font-size: 10px; font-weight: 800;
        letter-spacing: 0.03em; vertical-align: middle;
        background: #0077d4; color: #fff;
      }
      .jk-te-pill.ok { background: #009e24; }
      .jk-te-pill.gold { background: #e67e00; }
      .jk-te-pill.warn { background: #e2401f; }
      .jk-te-bar {
        display: inline-flex; align-items: center; gap: 5px;
        margin-top: 3px; font-size: 11px; font-weight: 700; opacity: 0.88;
      }
      .jk-te-bar i {
        display: inline-block; width: 46px; height: 6px; border-radius: 99px;
        background: rgba(128,128,128,0.28); overflow: hidden; vertical-align: middle;
      }
      .jk-te-bar u { display: block; height: 100%; border-radius: 99px; text-decoration: none; }
      .jk-te-in {
        display: block; width: 100%; height: 44px; box-sizing: border-box;
        margin: 6px 0 4px; padding: 0 12px;
        border: 1.5px solid #1a6fd1; border-radius: 10px;
        background: #f2f8ff; color: #222;
        font: inherit; font-size: 16px; font-weight: 700; text-align: center;
      }
      .jk-te-in:focus { outline: none; border-width: 2px; box-shadow: 0 0 0 3px rgba(26,111,209,0.18); }
      .phone.dark .jk-te-in { background: #36393e; color: #f1f2f4; border-color: #4a9eff; }
      .phone.dark .jk-te-in:focus { box-shadow: 0 0 0 3px rgba(74,158,255,0.22); }
      .jk-te-err {
        min-height: 18px; margin: 2px 0 8px;
        color: #e2401f; font-size: 13px; font-weight: 800; text-align: center;
      }
      .jk-te-cancel { margin-top: 8px; }
      .jk-te-tabs {
        display: flex; gap: 6px; padding: 8px 12px 4px;
        flex-wrap: wrap;
      }
      .jk-te-tabs button {
        flex: 1 1 0; min-width: 72px; padding: 7px 10px;
        border: 1px solid rgba(128,128,128,0.28); border-radius: 999px;
        background: rgba(128,128,128,0.1); color: inherit;
        font: inherit; font-size: 12px; font-weight: 800; cursor: pointer;
      }
      .jk-te-tabs button.on {
        background: #0077d4; border-color: #0077d4; color: #fff;
      }
      .phone.dark .jk-te-tabs button { background: #36393e; border-color: #4b5058; color: #e6e8ec; }
      .phone.dark .jk-te-tabs button.on { background: #1a83e2; border-color: #1a83e2; color: #fff; }
    `;
    document.head.appendChild(st);
  }
  const barHtml = (lbl, val, col = "#279b3b") =>
    `<span class="jk-te-bar">${esc(lbl)} <i><u style="width:${Math.max(2, clampN(val))}%;background:${col}"></u></i> ${Math.round(clampN(val))}</span>`;

  const CLOSE_X_SVG =
    '<svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg>';

  // ------------------------------------------------------------------ BitLife-Native Input Modal
  let escPromptHandler = null;
  function bitlifePrompt(opts) {
    const o = opts || {};
    const evEl = typeof ev !== "undefined" && ev ? ev : document.getElementById("ev");
    const wrapEl = typeof evWrap !== "undefined" && evWrap ? evWrap : document.getElementById("evWrap");
    if (!evEl || !wrapEl) {
      const fallback = String(o.value || o.placeholder || "").trim();
      if (fallback && typeof o.onOk === "function") o.onOk(fallback);
      return;
    }
    injectStyles();
    if (escPromptHandler) {
      document.removeEventListener("keydown", escPromptHandler);
      escPromptHandler = null;
    }
    const maxLen = Math.max(1, Number(o.maxLen) || 36);
    const closeCard = (cancelled) => {
      if (escPromptHandler) {
        document.removeEventListener("keydown", escPromptHandler);
        escPromptHandler = null;
      }
      wrapEl.classList.remove("open");
      if (evEl.style) evEl.style.overflow = "";
      if (cancelled) {
        safePlay("dismiss");
        if (typeof o.onCancel === "function") o.onCancel();
      }
    };

    evEl.classList.remove("death18");
    evEl.innerHTML =
      `<div class="jcw">` +
      `<div class="jm-x" id="jkTeX" style="left:-14px;top:-14px">${CLOSE_X_SVG}</div>` +
      `<div class="jm-tag" style="margin-top:12px">${esc(o.tag || "Titan Empire")}</div>` +
      `<h4>${o.iconSrc ? `<img src="${esc(o.iconSrc)}" alt="">` : ""}<span>${esc(o.title || "Enter Name")}</span></h4>` +
      (o.lead ? `<div class="lead">${o.lead}</div>` : "") +
      `<label class="hr-lab" for="jkTeIn">${esc(o.label || "Name:")}</label>` +
      `<input class="jk-te-in" id="jkTeIn" type="text" autocomplete="off" spellcheck="false" maxlength="${maxLen}" value="${esc(o.value || "")}" placeholder="${esc(o.placeholder || "")}">` +
      `<div class="jk-te-err" id="jkTeErr"></div>` +
      `<button type="button" class="jm-apply ev-btn" id="jkTeOk">${esc(o.btn || "Confirm")}</button>` +
      `<button type="button" class="jm-apply ev-btn gy jk-te-cancel" id="jkTeCancel">${esc(o.cancelBtn || "Cancel")}</button>` +
      `</div>`;
    if (evEl.style) evEl.style.overflow = "visible";

    const inp = document.getElementById("jkTeIn");
    const err = document.getElementById("jkTeErr");
    const okBtn = document.getElementById("jkTeOk");
    const cancelBtn = document.getElementById("jkTeCancel");
    const xBtn = document.getElementById("jkTeX");

    const submit = () => {
      const val = String((inp && inp.value) || "").trim().slice(0, maxLen);
      if (!val) {
        if (err) err.textContent = o.emptyMsg || "Please enter a name.";
        if (inp && typeof inp.focus === "function") inp.focus();
        return;
      }
      safePlay("choice");
      closeCard(false);
      if (typeof o.onOk === "function") o.onOk(val);
    };

    if (inp) {
      inp.oninput = () => { if (err) err.textContent = ""; };
      inp.onkeydown = (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          submit();
        } else if (e.key === "Escape") {
          e.preventDefault();
          closeCard(true);
        }
      };
    }
    if (okBtn) okBtn.onclick = submit;
    if (cancelBtn) cancelBtn.onclick = () => closeCard(true);
    if (xBtn) xBtn.onclick = () => closeCard(true);

    escPromptHandler = (e) => {
      if (e.key === "Escape" && wrapEl.classList.contains("open")) {
        e.preventDefault();
        closeCard(true);
      }
    };
    document.addEventListener("keydown", escPromptHandler);

    wrapEl.classList.add("open");
    setTimeout(() => {
      if (inp && document.body && document.body.contains && document.body.contains(inp)) {
        try { inp.focus(); inp.select(); } catch {}
      } else if (inp && typeof inp.focus === "function") {
        try { inp.focus(); if (typeof inp.select === "function") inp.select(); } catch {}
      }
    }, 150);
  }

  // ------------------------------------------------------------------ Titan CEO Career Sync
  let syncingJob = false;

  function activeTitanCompanies() {
    const t = tState();
    if (!t || !Array.isArray(t.companies)) return [];
    return t.companies.filter((c) => c && !c.ousted);
  }

  function primaryTitanCompany() {
    const list = activeTitanCompanies();
    if (!list.length) return null;
    return list.slice().sort((a, b) => (Number(b.valuation) || 0) - (Number(a.valuation) || 0))[0];
  }

  function calcCeoSalary(c) {
    const base = scaleCash(120000) + (Number(c && c.stage) || 0) * scaleCash(250000);
    const bonus = Math.max(0, Number(c && c.lastProfit) || 0) * 0.015;
    return Math.min(scaleCash(25e6), Math.max(scaleCash(120000), Math.round(base + bonus)));
  }

  function syncTitanJob(quiet) {
    if (syncingJob || !hasState() || state.dead) return null;
    syncingJob = true;
    try {
      const prev = state.job;
      const co = active ? primaryTitanCompany() : null;
      let changed = false;

      if (co) {
        const sec = SECTOR_BY_ID[co.sector] || SECTORS[0];
        const title = `CEO of ${co.name}`;
        const pay = calcCeoSalary(co);
        const perf = Math.round(clampN(co.boardTrust));
        const yrs = Math.max(0, yearNow() - (co.foundedYear || yearNow()));
        const same = prev && prev.titan && prev.titanId === co.id;
        const payYears = same ? (Number(prev.payYears) || 0) : 0;
        const startMonths = same && prev.startMonths ? prev.startMonths : rint(1, 12);

        if (
          !same ||
          prev.t !== title ||
          prev.c !== co.name ||
          prev.pay !== pay ||
          prev.icon !== sec.icon ||
          prev.perf !== perf ||
          prev.yrs !== yrs
        ) {
          changed = true;
        }

        state.retired = false;
        state.job = {
          t: title,
          c: co.name,
          pay,
          emp: co.name,
          icon: sec.icon,
          perf,
          yrs,
          payYears,
          startMonths,
          kind: "titan",
          titan: true,
          titanId: co.id,
        };
      } else if (prev && prev.titan) {
        state.job = null;
        changed = true;
      }

      if (!quiet && changed) {
        try {
          const fn = origRenderJobLine || (typeof window.renderJobLine === "function" ? window.renderJobLine : null);
          if (fn) fn();
        } catch {}
        try {
          if (typeof syncProfile === "function") syncProfile();
        } catch {}
      }
      return state.job;
    } finally {
      syncingJob = false;
    }
  }

  function setScreen(title, backFn, html, nosort = true) {
    if (typeof sProfile !== "undefined" && sProfile && sProfile.replaceChildren) sProfile.replaceChildren();
    if (typeof screen !== "undefined" && screen && screen.classList) {
      screen.classList.remove("blk");
      screen.classList.add("open");
    }
    sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub) sSub.style.display = "none";
    sBack.innerHTML = backIconHtml();
    sBack.onclick = () => {
      safePlay("choice");
      if (nosort && typeof sList !== "undefined" && sList) delete sList.dataset.nosort;
      backFn();
    };
    if (nosort) sList.dataset.nosort = "1";
    else delete sList.dataset.nosort;
    sList.innerHTML = html;
    sList.scrollTop = 0;
  }

  const rowHtml = (attr, icon, title, sub, right = chevHtml(), cls = "") =>
    `<div class="row${cls ? " " + cls : ""}" ${attr} style="height:auto;min-height:66px;padding-top:9px;padding-bottom:9px"><img src="${icon}" alt="" style="object-fit:contain"><div class="t"><b>${title}</b><span>${sub}</span></div>${right}</div>`;

  // ------------------------------------------------------------------ Screens: Hub & Found
  function openHub() {
    if (!hasState()) return;
    if (state.dead) return safeNotice("Titan Empire", "Your empire rests in history.");
    if (state.age < 18) return safeNotice("Titan Empire", "You must be at least 18 to found a Titan conglomerate.");
    injectStyles();
    syncTitanJob(true);
    const t = tState();
    const worth = playerTitanWorth();
    const labCount = Object.values(t.lab.projects).reduce((a, b) => a + (Number(b) || 0), 0);

    let html =
      `<div class="sec">Your Empire</div>` +
      rowHtml(
        'data-te="summary"',
        E("1f4c8"),
        `Empire Net Equity <span class="jk-te-pill gold">${t.companies.length}/${MAX_COMPANIES}</span>`,
        `${fmtMoney(worth)} across ${t.companies.length} active · ${t.exited.length} exited · Cash: ${fmtMoney(state.money)}`,
        "",
      );

    if (t.companies.length) {
      html += `<div class="sec">Active Conglomerates</div>`;
      t.companies.forEach((c) => {
        const sec = SECTOR_BY_ID[c.sector] || SECTORS[0];
        const stage = STAGES[c.stage] || STAGES[0];
        const pills =
          `<span class="jk-te-pill ${c.stage >= 5 ? "ok" : ""}">${c.stage >= 5 ? c.ticker : esc(stage.name)}</span>` +
          (c.ousted ? `<span class="jk-te-pill warn">OUSTED</span>` : "");
        html += rowHtml(
          `data-te-co="${esc(c.id)}"`,
          sec.icon,
          `${esc(c.name)} ${pills}`,
          `Val ${fmtMoney(c.valuation)} · Own ${c.equity.toFixed(1)}% (${fmtMoney(calcTotalEquityVal(c))}) · Rev ${fmtMoney(c.revenue)}/yr`,
        );
      });
    } else {
      html += rowHtml('data-te="empty"', E("1f3e2"), "No companies yet", "Launch a startup from your garage and build a trillion-dollar empire", "", "dis");
    }

    html +=
      `<div class="sec">Founder Actions</div>` +
      rowHtml(
        `data-te="found"`,
        E("1f680"),
        "Found New Titan Company",
        t.companies.length >= MAX_COMPANIES
          ? `Maximum ${MAX_COMPANIES} active companies reached`
          : "Aerospace, EV/Robotics, Social, Cloud & AI, Biotech, Hardware",
        t.companies.length >= MAX_COMPANIES ? "" : chevHtml(),
        t.companies.length >= MAX_COMPANIES ? "dis" : "",
      ) +
      rowHtml(
        'data-te="lab"',
        E("1f52e"),
        `Secret Lab ${t.lab.unlocked ? `<span class="jk-te-pill ok">LV ${labCount}</span>` : `<span class="jk-te-pill">LOCKED</span>`}`,
        t.lab.unlocked
          ? "AI Assistant, Exoskeleton Armor, Fusion Core, Mars Ark, BCI"
          : `Unlocks at ${fmtMoney(scaleCash(25e6))} cash or ${fmtMoney(scaleCash(100e6))} company valuation`,
        t.lab.unlocked ? chevHtml() : "",
        t.lab.unlocked ? "" : "dis",
      ) +
      rowHtml(
        'data-te="foundation"',
        E("1f381"),
        "Philanthropy Foundation",
        `Total donated: ${fmtMoney(t.foundation.donated)} · Boosts Public Love & lowers heat`,
      );

    if (t.exited.length) {
      html += `<div class="sec">Exits & History</div>`;
      t.exited
        .slice()
        .reverse()
        .slice(0, 6)
        .forEach((ex) => {
          html += rowHtml(
            "",
            E("1f3c6"),
            `${esc(ex.name)} <span class="jk-te-pill gold">${esc(ex.reason || "EXITED")}</span>`,
            `Peak Val ${fmtMoney(ex.peakVal)} · Payout ${fmtMoney(ex.payout)} · Year ${ex.year}`,
            "",
          );
        });
    }

    setScreen("TITAN EMPIRE", () => {
      if (typeof openBusiness === "function") openBusiness();
      else screen.classList.remove("open");
    }, html);

    sList.querySelectorAll("[data-te-co]").forEach((el) => {
      el.onclick = () => {
        safePlay("choice");
        const c = t.companies.find((x) => x.id === el.dataset.teCo);
        if (c) openCompany(c.id);
      };
    });
    const fBtn = sList.querySelector('[data-te="found"]');
    if (fBtn && t.companies.length < MAX_COMPANIES) fBtn.onclick = () => { safePlay("choice"); openFoundSector(); };
    const labBtn = sList.querySelector('[data-te="lab"]');
    if (labBtn && t.lab.unlocked) labBtn.onclick = () => { safePlay("choice"); openSecretLab(); };
    const foundBtn = sList.querySelector('[data-te="foundation"]');
    if (foundBtn) foundBtn.onclick = () => { safePlay("choice"); openFoundation(); };
  }

  function openFoundSector() {
    const old = isOldEraNow();
    let html = `<div class="sec">Choose Industry Sector</div>`;
    SECTORS.forEach((sec) => {
      const cost = scaleCash(sec.seedCost);
      const can = (state.money || 0) >= cost;
      html += rowHtml(
        `data-te-sec="${sec.id}"`,
        sec.icon,
        `${esc(old ? sec.oldName : sec.name)} <span class="jk-te-pill ${can ? "ok" : "warn"}">${fmtMoney(cost)}</span>`,
        `${esc(sec.inspo)} · Est. margin ${Math.round(sec.margin * 100)}%`,
        can ? chevHtml() : "",
        can ? "" : "dis",
      );
    });
    setScreen("FOUND TITAN", openHub, html);
    sList.querySelectorAll("[data-te-sec]").forEach((el) => {
      el.onclick = () => {
        const sec = SECTOR_BY_ID[el.dataset.teSec];
        if (!sec) return;
        const cost = scaleCash(sec.seedCost);
        if ((state.money || 0) < cost) return safeNotice("Insufficient Funds", `You need ${fmtMoney(cost)} to incorporate in ${old ? sec.oldName : sec.name}.`);
        safePlay("choice");
        promptCreateCompany(sec, cost);
      };
    });
  }

  function promptCreateCompany(sec, cost) {
    // Respect NaBlooLife base "One career at a time" rule for special careers (Actor, Director, Politician, etc.)
    if (!primaryTitanCompany() && window.FL_CAREERS && typeof window.FL_CAREERS.canStart === "function") {
      try {
        if (!window.FL_CAREERS.canStart("Titan CEO")) return;
      } catch {}
    }
    const old = isOldEraNow();
    const secName = old ? sec.oldName : sec.name;
    const suggested = pick(sec.names);
    bitlifePrompt({
      tag: "New Venture",
      iconSrc: sec.icon,
      title: secName,
      lead: `Incorporate your flagship company for <b>${fmtMoney(cost)}</b>. Running a Titan company becomes your full-time CEO career.`,
      label: "Company name:",
      value: suggested,
      placeholder: suggested,
      btn: `Found Company (${fmtMoney(cost)})`,
      cancelBtn: "Cancel",
      maxLen: 36,
      emptyMsg: "Please enter a company name.",
      onOk: (rawName) => {
        const name = String(rawName || "").trim().slice(0, 36);
        if (!name) return;
        if ((state.money || 0) < cost) return safeNotice("Insufficient Funds", `You need ${fmtMoney(cost)}.`);

        const doCreate = () => {
          if ((state.money || 0) < cost) return safeNotice("Insufficient Funds", `You need ${fmtMoney(cost)}.`);
          const t = tState();
          state.money -= cost;
          const co = {
            id: `titan_${t.seq++}_${Date.now().toString(36)}`,
            name,
            ticker: makeTicker(name),
            sector: sec.id,
            founder: ceoName(),
            foundedYear: yearNow(),
            stage: 0,
            equity: 100,
            revenue: Math.round(scaleCash(sec.baseRev) * 0.35),
            lastProfit: 0,
            cash: Math.round(cost * 0.55),
            valuation: Math.round(cost * 1.4),
            effectiveMargin: sec.margin,
            rdBudgetPct: 20,
            rdProgress: 0,
            techs: {},
            hype: 52,
            boardTrust: 82,
            heat: 6,
            metric: sec.id === "social" ? 120000 : 1,
            products: [],
            execs: {},
            dividendPct: 0,
            sharesTotal: 0,
            sharePrice: 0,
            ousted: false,
            did: { age: state.age, launch: 0, sig: 0, pr: 0, lobby: 0 },
            history: [{ year: yearNow(), rev: Math.round(scaleCash(sec.baseRev) * 0.35), profit: 0, val: Math.round(cost * 1.4), note: "Incorporated from garage" }],
            lastReport: null,
          };
          recalcCompany(co);
          t.companies.push(co);
          addPlayerFame(3);
          syncTitanJob(false);
          safeSay(`I founded ${co.name} (${secName}) with ${fmtMoney(cost)} and became its CEO.`);
          safeRenderStats();
          safeSave();
          safeNotice(
            "Company Founded!",
            `<b>${esc(co.name)}</b> is live! You are now listed as <b>CEO of ${esc(co.name)}</b> in Occupation and your Profile.`,
            () => openCompany(co.id),
          );
        };

        const curJob = state.job && !state.job.titan ? state.job : null;
        const curPart = state.partJob || null;
        if (curJob || curPart) {
          const jobs = [curJob && curJob.t, curPart && `${curPart.t} (part-time)`].filter(Boolean).join(" and ");
          safeConfirm(
            "Leave Current Job?",
            `Founding ${name} makes you a full-time CEO. You must leave your job as ${jobs} first. Continue?`,
            () => {
              if (curJob) {
                safeSay(`I quit my job as ${curJob.t} to become CEO of ${name}.`);
                state.job = null;
              }
              if (curPart) {
                safeSay(`I quit my part-time job as ${curPart.t}.`);
                state.partJob = null;
              }
              doCreate();
            },
          );
        } else {
          doCreate();
        }
      },
    });
  }

  // ------------------------------------------------------------------ Screen: Company Dashboard
  function ensureDid(c) {
    if (!c.did || c.did.age !== state.age) c.did = { age: state.age, launch: 0, sig: 0, pr: 0, lobby: 0 };
    return c.did;
  }

  function openCompany(id) {
    const t = tState();
    const c = t.companies.find((x) => x.id === id);
    if (!c) return openHub();
    recalcCompany(c);
    ensureDid(c);
    syncTitanJob(true);
    const sec = SECTOR_BY_ID[c.sector] || SECTORS[0];
    const stage = STAGES[c.stage] || STAGES[0];
    const unlockedCnt = techCount(c);
    const nextTech = sec.techs.find((tx) => !c.techs[tx.id]);
    const metricVal = c.sector === "social" ? `${fmtUsers(c.metric)} MAU` : `${c.metric}`;

    let html =
      `<div class="sec">${esc(c.name)} · ${esc(stage.name)}${c.stage >= 5 ? ` (${c.ticker} $${c.sharePrice})` : ""}</div>` +
      rowHtml(
        'data-te="fin"',
        sec.icon,
        `Valuation ${fmtMoney(c.valuation)}`,
        `Rev ${fmtMoney(c.revenue)}/yr · Margin ${Math.round(c.effectiveMargin * 100)}% · Profit ${fmtMoney(c.lastProfit)} · Cash ${fmtMoney(c.cash)}<br>` +
        `Equity <b>${c.equity.toFixed(1)}%</b> (${fmtMoney(calcTotalEquityVal(c))}) · ${sec.metricLabel}: ${metricVal}`,
        "",
      ) +
      rowHtml(
        "",
        E("1f4ca"),
        "Company Health",
        barHtml("Hype", c.hype, "#0077d4") + " &nbsp; " + barHtml("Board", c.boardTrust, "#009e24") + " &nbsp; " + barHtml("Heat", c.heat, "#e2401f"),
        "",
      );

    if (c.ousted) {
      html +=
        `<div class="sec">Boardroom Crisis</div>` +
        rowHtml(
          'data-te="proxy"',
          E("1f525"),
          `Ousted from ${esc(c.name)}!`,
          "Fight for reinstatement via Proxy Vote (costs capital & clout)",
        );
    } else {
      html +=
        `<div class="sec">Core Operations</div>` +
        rowHtml(
          'data-te="launch"',
          E("1f680"),
          `Product Launch &amp; Keynote ${c.did.launch >= 1 ? `<span class="jk-te-pill">DONE</span>` : `<span class="jk-te-pill ok">READY</span>`}`,
          `Design flagship product, pick launch strategy &amp; react to reviews (${c.products.length} shipped)`,
        ) +
        (() => {
          const pStats = portfolioSummary(c);
          const sub = pStats.total
            ? `${pStats.active} active · Rev ${fmtMoney(pStats.annualRev)}/yr · Avg ${pStats.avgScore}/100 · Rebrand, upgrade &amp; price`
            : "Ship your first product to track revenue, rebrand, upgrade &amp; manage pricing";
          return rowHtml(
            'data-te="products"',
            E("1f4e6"),
            `Products Portfolio <span class="jk-te-pill">${pStats.total}</span>`,
            sub,
          );
        })() +
        rowHtml(
          'data-te="sig"',
          sec.icon,
          `${esc(sec.sigTitle)} ${c.did.sig >= 2 ? `<span class="jk-te-pill">2/2</span>` : `<span class="jk-te-pill ok">${c.did.sig}/2</span>`}`,
          sec.sigSub,
        ) +
        rowHtml(
          'data-te="rd"',
          E("1f52c"),
          `R&amp;D Tech Tree <span class="jk-te-pill">${unlockedCnt}/${sec.techs.length}</span>`,
          nextTech ? `Budget ${c.rdBudgetPct}% · Researching: ${nextTech.name} (${Math.min(99, Math.round(c.rdProgress))}/${nextTech.cost})` : "All sector breakthroughs unlocked!",
        ) +
        rowHtml(
          'data-te="execs"',
          E("1f4bc"),
          `C-Suite Executives <span class="jk-te-pill">${Object.keys(c.execs || {}).length}/4</span>`,
          "Hire &amp; manage CTO, COO, CFO, and Head of Legal",
        ) +
        `<div class="sec">Capital, Equity &amp; M&amp;A</div>` +
        rowHtml(
          'data-te="capital"',
          E("1f4b0"),
          c.stage >= 5 ? `Public Market (${c.ticker})` : `Funding &amp; Equity (${esc(stage.next)})`,
          c.stage >= 5 ? "Buyback shares, sell stake, set dividends, or take private" : `Raise ${esc(stage.next)} or inject personal cash`,
        ) +
        rowHtml(
          'data-te="ma"',
          E("1f91d"),
          "M&amp;A Acquisition Market",
          "Buy competing startups to absorb tech or kill rivalry",
        ) +
        `<div class="sec">Public Persona &amp; Strategy</div>` +
        rowHtml(
          'data-te="pr"',
          E("1f4e2"),
          `CEO Viral Post / PR ${c.did.pr >= 1 ? `<span class="jk-te-pill">DONE</span>` : ""}`,
          "Pump hype, drop memes, or make bold promises (moves stock &amp; fame)",
        ) +
        rowHtml(
          'data-te="lobby"',
          E("1f3db-fe0f"),
          `Lobbying &amp; Legal ${c.did.lobby >= 1 ? `<span class="jk-te-pill">DONE</span>` : ""}`,
          `Cut regulatory heat (${Math.round(c.heat)}) &amp; secure government contracts`,
        ) +
        rowHtml(
          'data-te="report"',
          E("1f4f0"),
          "Annual Financial Report",
          `Review ${c.history.length} years of growth, products &amp; valuation`,
        ) +
        rowHtml(
          'data-te="exit"',
          E("1f4b8"),
          `Sell / Exit ${esc(c.name)}`,
          `Est. payout for your ${c.equity.toFixed(1)}% stake: ${fmtMoney(calcTotalEquityVal(c))}`,
        );
    }

    setScreen(c.name.toUpperCase(), openHub, html);

    const bind = (k, fn) => {
      const el = sList.querySelector(`[data-te="${k}"]`);
      if (el) el.onclick = () => { safePlay("choice"); fn(); };
    };
    bind("proxy", () => openProxyFight(c));
    bind("launch", () => openProductLaunch(c));
    bind("products", () => openProducts(c));
    bind("sig", () => runSignatureOp(c));
    bind("rd", () => openRD(c));
    bind("execs", () => openExecs(c));
    bind("capital", () => openCapital(c));
    bind("ma", () => openMA(c));
    bind("pr", () => runViralPost(c));
    bind("lobby", () => openLobby(c));
    bind("report", () => openReport(c));
    bind("exit", () => openSellCompany(c));
  }

  // ------------------------------------------------------------------ Feature 1: Product Launch & Keynote
  function openProductLaunch(c) {
    ensureDid(c);
    if (c.did.launch >= 1) return safeNotice("Product Launch", "You already held your flagship keynote this year. Age up to ship next year's lineup.");
    const sec = SECTOR_BY_ID[c.sector] || SECTORS[0];
    const secName = isOldEraNow() ? sec.oldName : sec.name;
    const sugg = pick(isOldEraNow() ? sec.oldProducts : sec.products);
    const cost = Math.max(scaleCash(100000), Math.round(c.revenue * 0.08));

    bitlifePrompt({
      tag: "Product Launch",
      iconSrc: sec.icon,
      title: `Launch at ${c.name}`,
      lead: `Name your new <b>${esc(secName)}</b> flagship product. Estimated launch budget: <b>${fmtMoney(cost)}</b>.`,
      label: "Product name:",
      value: sugg,
      placeholder: sugg,
      btn: "Continue to Strategy",
      cancelBtn: "Cancel",
      maxLen: 36,
      emptyMsg: "Please enter a product name.",
      onOk: (rawName) => {
        const pName = String(rawName || "").trim().slice(0, 36);
        if (!pName) return;
        if (c.cash < cost && (state.money || 0) < cost) {
          return safeNotice("Budget Short", `Launching <b>${esc(pName)}</b> needs ${fmtMoney(cost)} in company cash or personal funds.`);
        }

        const doLaunch = (strategy) => {
          if (c.cash >= cost) c.cash -= cost;
          else state.money -= cost;
          c.did.launch++;
          const smarts = clampN(Number(state.stats && state.stats.Smarts) || 50);
          const cto = execSkill(c, "cto");
          const techBonus = techCount(c) * 5;
          const aiBonus = labBonus("ai_assist") * 4;
          let qBase = 48 + smarts * 0.16 + cto * 0.18 + techBonus + aiBonus + rint(-12, 16);
          let hypeD = 4, revMult = 1.12, marginD = 0, recallRisk = 0.08;
          if (strategy === "keynote") { hypeD = 14; revMult = 1.24; recallRisk = 0.12; }
          else if (strategy === "premium") { revMult = 1.16; marginD = 0.04; qBase += 5; recallRisk = 0.06; }
          else if (strategy === "disrupt") { hypeD = 9; revMult = 1.32; marginD = -0.02; recallRisk = 0.1; }
          else if (strategy === "early") { hypeD = 6; revMult = 1.18; qBase -= 10; recallRisk = 0.28; }
          else if (strategy === "polish") { qBase += 14; revMult = 1.14; recallRisk = 0.03; }

          const score = Math.round(clampN(qBase, 15, 100));
          const recalled = chance(recallRisk) && score < 72;
          const finalMult = recalled ? 0.92 : revMult + (score - 60) * 0.006;
          c.revenue = Math.max(scaleCash(150000), Math.round(c.revenue * finalMult));
          c.hype = clampN(c.hype + (recalled ? -12 : hypeD + (score >= 82 ? 7 : 0)));
          c.boardTrust = clampN(c.boardTrust + (recalled ? -10 : score >= 75 ? 6 : 1));
          if (c.sector === "social") c.metric = Math.round(c.metric * (recalled ? 0.95 : 1.18 + score / 400));
          const popProfit = Math.round(c.revenue * (c.effectiveMargin + marginD) * (recalled ? -0.18 : 0.25));
          c.cash += popProfit;
          const initRev = Math.max(scaleCash(40000), Math.round(c.revenue * (recalled ? 0.1 : 0.18 + (score / 100) * 0.2)));
          const initMargin = Math.max(0.08, Math.min(0.75, c.effectiveMargin + marginD));
          const initTier = strategy === "premium" ? "premium" : strategy === "disrupt" ? "budget" : "balanced";
          const newProd = {
            id: `p_${Date.now().toString(36)}_${rint(100, 999)}`,
            name: pName,
            originalName: pName,
            year: yearNow(),
            score,
            recalled,
            strategy,
            status: recalled ? "recalled" : "active",
            gen: 1,
            annualRev: initRev,
            lifetimeRev: initRev,
            profitMargin: initMargin,
            hype: clampN((recalled ? 34 : 58) + hypeD + (score >= 82 ? 10 : 0)),
            loyalty: clampN((recalled ? 32 : 52) + (score - 50) * 0.5),
            priceTier: initTier,
            rebrandCount: 0,
            revHistory: [{ year: yearNow(), rev: initRev, profit: Math.round(initRev * initMargin * (recalled ? -0.3 : 1)) }],
            notes: [`Launched in ${yearNow()} (${score}/100${recalled ? ", initial recall" : ""})`],
            did: { age: state.age, promo: 0, patch: 0, rebrand: 0, upgrade: 0, license: 0 },
          };
          c.products.push(newProd);
          recalcCompany(c);
          syncTitanJob(false);
          addPlayerFame(score >= 85 ? 5 : recalled ? 2 : 3);
          addPublicLove(recalled ? -5 : score >= 80 ? 4 : 1);
          safeSay(`I unveiled ${pName} at ${c.name}'s keynote (Score: ${score}/100${recalled ? ", recalled!" : ""}).`);
          safeRenderStats();
          safeSave();
          safeCard({
            tag: recalled ? "Launch Crisis" : "Keynote Result",
            iconSrc: sec.icon,
            title: `${esc(pName)}: ${score}/100`,
            lead: recalled
              ? `Early units suffered defects and forced a costly recall! Critics slammed ${esc(c.name)} despite strong initial buzz.`
              : score >= 85
                ? `Standing ovation! ${esc(pName)} broke pre-order records and sent analysts upgrading ${esc(c.name)}.`
                : `Solid reception. Press praised the ambition behind ${esc(pName)}.`,
            rows: [
              ["Launch Cost", fmtMoney(cost)],
              ["Review Score", `${score} / 100`],
              ["Cash Impact", fmtMoney(popProfit)],
              ["New Valuation", fmtMoney(c.valuation)],
            ],
            choices: [
              ["Manage Product", () => openProductDetail(c.id, newProd.id), recalled ? "dark" : "green"],
              ["Products Portfolio", () => openProducts(c.id)],
              ["Back to Company", () => openCompany(c.id), "gray"],
            ],
            close: true,
          });
        };

        safeCard({
          tag: "Product Launch",
          iconSrc: E("1f680"),
          title: esc(pName),
          lead: `Choose launch strategy for ${esc(c.name)}'s new flagship (Cost: ${fmtMoney(cost)}):`,
          choices: [
            ["Hype Keynote (+Big Buzz)", () => doLaunch("keynote"), "green"],
            ["Premium Margin (+Profit)", () => doLaunch("premium")],
            ["Disrupt Price (+Growth)", () => doLaunch("disrupt")],
            ["Ship Early (Recall Risk)", () => doLaunch("early"), "dark"],
            ["Polish & QA (+High Score)", () => doLaunch("polish"), "gray"],
          ],
          close: true,
        });
      },
    });
  }

  // ------------------------------------------------------------------ Products Portfolio & Lifecycle Management
  const PRICE_TIERS = {
    budget:   { id: "budget",   label: "Budget",   revMul: 1.16, marginDelta: -0.09, loyaltyDelta: 4 },
    balanced: { id: "balanced", label: "Balanced", revMul: 1.02, marginDelta: 0,     loyaltyDelta: 1 },
    premium:  { id: "premium",  label: "Premium",  revMul: 0.96, marginDelta: 0.08,  loyaltyDelta: -1 },
    luxury:   { id: "luxury",   label: "Luxury",   revMul: 0.9,  marginDelta: 0.16,  loyaltyDelta: -4 },
  };

  function ensureProductDid(p) {
    if (!p.did || p.did.age !== state.age) {
      p.did = { age: state.age, promo: 0, patch: 0, rebrand: 0, upgrade: 0, license: 0 };
    }
    return p.did;
  }

  function addProductNote(p, text) {
    if (!Array.isArray(p.notes)) p.notes = [];
    p.notes.unshift(text);
    if (p.notes.length > 8) p.notes.length = 8;
  }

  function ensureProduct(c, p, idx) {
    if (!p || typeof p !== "object") return null;
    if (!p.id) p.id = `p_${p.year || yearNow()}_${idx}`;
    if (!p.originalName) p.originalName = p.name || "Product";
    if (!Number.isFinite(p.score)) p.score = 65;
    p.score = clampN(p.score, 10, 100);
    if (!Number.isFinite(p.gen) || p.gen < 1) p.gen = 1;
    if (!p.priceTier || !PRICE_TIERS[p.priceTier]) p.priceTier = "balanced";
    if (!p.status) p.status = p.recalled ? "recalled" : "active";
    if (p.status === "recalled" && !p.recalled) p.status = "active";
    if (p.recalled && p.status === "active") p.status = "recalled";
    if (!Number.isFinite(p.rebrandCount)) p.rebrandCount = 0;

    // Backfill realistic revenue for pre-v1.4.0 saved products
    const activeCount = Math.max(1, (c.products || []).length);
    if (!Number.isFinite(p.annualRev) || p.annualRev < 0) {
      const share = Math.min(0.6, 0.85 / activeCount);
      const scoreFactor = 0.55 + (p.score / 100) * 0.9;
      p.annualRev = p.status === "discontinued"
        ? 0
        : Math.max(scaleCash(30000), Math.round((c.revenue || scaleCash(500000)) * share * scoreFactor * (p.recalled ? 0.45 : 1)));
    }
    if (!Number.isFinite(p.lifetimeRev) || p.lifetimeRev < 0) {
      const yrs = Math.max(1, yearNow() - (p.year || yearNow()) + 1);
      p.lifetimeRev = Math.round(Math.max(p.annualRev, scaleCash(40000)) * yrs * 0.85);
    }
    if (!Number.isFinite(p.profitMargin)) {
      p.profitMargin = Math.max(0.08, Math.min(0.75, (c.effectiveMargin || 0.22) + (PRICE_TIERS[p.priceTier].marginDelta || 0)));
    }
    if (!Number.isFinite(p.hype)) p.hype = clampN(p.recalled ? 32 : 45 + (p.score - 50) * 0.6);
    if (!Number.isFinite(p.loyalty)) p.loyalty = clampN(p.recalled ? 30 : 48 + (p.score - 50) * 0.5);
    if (!Array.isArray(p.revHistory) || !p.revHistory.length) {
      p.revHistory = [{
        year: p.year || yearNow(),
        rev: p.annualRev,
        profit: Math.round(p.annualRev * p.profitMargin * (p.recalled ? -0.25 : 1)),
      }];
    }
    if (!Array.isArray(p.notes) || !p.notes.length) {
      p.notes = [`Launched in ${p.year || yearNow()} (${p.score}/100${p.recalled ? ", recalled" : ""})`];
    }
    ensureProductDid(p);
    return p;
  }

  function ensureAllProducts(c) {
    if (!Array.isArray(c.products)) c.products = [];
    c.products.forEach((p, i) => ensureProduct(c, p, i));
    return c.products;
  }

  function portfolioSummary(c) {
    const list = ensureAllProducts(c);
    let active = 0, recalled = 0, discontinued = 0, annualRev = 0, lifetimeRev = 0, scoreSum = 0;
    let top = null;
    list.forEach((p) => {
      if (p.status === "discontinued") discontinued++;
      else if (p.recalled || p.status === "recalled") { recalled++; active++; }
      else active++;
      if (p.status !== "discontinued") annualRev += Number(p.annualRev) || 0;
      lifetimeRev += Number(p.lifetimeRev) || 0;
      scoreSum += Number(p.score) || 0;
      if (!top || (p.annualRev || 0) > (top.annualRev || 0)) top = p;
    });
    return {
      total: list.length,
      active,
      recalled,
      discontinued,
      annualRev,
      lifetimeRev,
      avgScore: list.length ? Math.round(scoreSum / list.length) : 0,
      top,
    };
  }

  function tickCompanyProducts(c) {
    const list = ensureAllProducts(c);
    if (!list.length) return 0;
    const cooBoost = (execSkill(c, "coo") - 50) * 0.0015;
    let momentumBonus = 0;
    list.forEach((p) => {
      if (p.status === "discontinued") {
        p.annualRev = 0;
        p.hype = clampN(p.hype - 4);
        return;
      }
      const tier = PRICE_TIERS[p.priceTier] || PRICE_TIERS.balanced;
      const ageYrs = Math.max(0, yearNow() - (p.year || yearNow()));
      const decay = ageYrs > 3 ? Math.min(0.16, (ageYrs - 3) * 0.025) : 0;
      const qFactor = (p.score - 58) * 0.004;
      const hFactor = (p.hype - 48) * 0.0045;
      const lFactor = (p.loyalty - 50) * 0.0025;
      const priceBoost = tier.revMul - 1;
      let growth = 1.01 + qFactor + hFactor + lFactor + priceBoost + cooBoost - decay + rint(-5, 6) / 100;
      if (p.recalled || p.status === "recalled") growth = Math.min(growth, 0.84);
      growth = Math.max(0.62, Math.min(1.48, growth));

      p.annualRev = Math.max(scaleCash(12000), Math.round((p.annualRev || scaleCash(50000)) * growth));
      p.lifetimeRev = (Number(p.lifetimeRev) || 0) + p.annualRev;
      const estMargin = Math.max(0.05, Math.min(0.78, p.profitMargin));
      const estProfit = Math.round(p.annualRev * estMargin * (p.recalled ? -0.1 : 1));
      p.revHistory.push({ year: yearNow(), rev: p.annualRev, profit: estProfit });
      if (p.revHistory.length > 10) p.revHistory.shift();

      // Natural hype cooling & loyalty adjustment
      p.hype = clampN(p.hype - (ageYrs >= 2 ? rint(4, 9) : rint(1, 5)));
      if (p.priceTier === "luxury" && p.score < 72) p.loyalty = clampN(p.loyalty - 4);
      else if (p.priceTier === "budget") p.loyalty = clampN(p.loyalty + 1);
      else if (p.recalled) p.loyalty = clampN(p.loyalty - 3);
      else if (p.score >= 82) p.loyalty = clampN(p.loyalty + 1);

      if (p.score >= 80 && p.hype >= 60 && !p.recalled) momentumBonus += 0.015;
      if (p.recalled) momentumBonus -= 0.015;
    });
    return Math.max(-0.06, Math.min(0.08, momentumBonus));
  }

  function findProduct(c, pId) {
    ensureAllProducts(c);
    return c.products.find((p) => p.id === pId) || null;
  }

  function openProducts(cOrId, filterKey = "all") {
    const t = tState();
    const c = typeof cOrId === "string" ? t.companies.find((x) => x.id === cOrId) : cOrId;
    if (!c) return openHub();
    recalcCompany(c);
    const list = ensureAllProducts(c);
    const stats = portfolioSummary(c);
    const sec = SECTOR_BY_ID[c.sector] || SECTORS[0];
    const fk = ["all", "active", "discontinued"].includes(filterKey) ? filterKey : "all";

    const filtered = list
      .filter((p) => {
        if (fk === "active") return p.status !== "discontinued";
        if (fk === "discontinued") return p.status === "discontinued";
        return true;
      })
      .slice()
      .sort((a, b) => {
        const ad = a.status === "discontinued" ? 1 : 0;
        const bd = b.status === "discontinued" ? 1 : 0;
        if (ad !== bd) return ad - bd;
        return (b.annualRev || 0) - (a.annualRev || 0) || (b.lifetimeRev || 0) - (a.lifetimeRev || 0);
      });

    let html =
      `<div class="sec">Portfolio Overview · ${esc(c.name)}</div>` +
      rowHtml(
        "",
        sec.icon,
        `Portfolio Rev ${fmtMoney(stats.annualRev)}/yr`,
        stats.total
          ? `Lifetime ${fmtMoney(stats.lifetimeRev)} · Active ${stats.active}/${stats.total}${stats.recalled ? ` · ${stats.recalled} recalled` : ""} · Avg Score ${stats.avgScore}/100`
          : "No products shipped yet. Launch your first flagship!",
        "",
      ) +
      `<div class="jk-te-tabs">` +
      `<button type="button" data-tp-f="all" class="${fk === "all" ? "on" : ""}">All (${stats.total})</button>` +
      `<button type="button" data-tp-f="active" class="${fk === "active" ? "on" : ""}">Active (${stats.active})</button>` +
      `<button type="button" data-tp-f="discontinued" class="${fk === "discontinued" ? "on" : ""}">Sunset (${stats.discontinued})</button>` +
      `</div>`;

    html += `<div class="sec">Released Products (${filtered.length})</div>`;
    if (!filtered.length) {
      html += rowHtml(
        "",
        E("1f4e6"),
        fk === "discontinued" ? "No Discontinued Products" : "No Products Found",
        fk === "all" ? "Launch a flagship product to start tracking revenue and brand power." : "Switch tabs or ship a new product.",
        "",
      );
    } else {
      filtered.forEach((p) => {
        const isSun = p.status === "discontinued";
        const isRec = p.recalled || p.status === "recalled";
        const ico = isSun ? E("1f4e4") : isRec ? E("26a0-fe0f") : sec.icon;
        const badgeCls = isSun ? "" : isRec ? "warn" : p.score >= 80 ? "ok" : "";
        const genTag = p.gen > 1 ? ` · Gen ${p.gen}` : "";
        const tierLbl = (PRICE_TIERS[p.priceTier] || PRICE_TIERS.balanced).label;
        const revLine = isSun
          ? `Discontinued · Lifetime ${fmtMoney(p.lifetimeRev)} · ${p.year}`
          : `Rev ${fmtMoney(p.annualRev)}/yr · Life ${fmtMoney(p.lifetimeRev)} · ${tierLbl}${isRec ? " · RECALLED" : ""}`;
        const bars = isSun
          ? `<span>${revLine}</span>`
          : `<span>${revLine}<br>${barHtml("Hype", p.hype, "#0077d4")} &nbsp; ${barHtml("Loyalty", p.loyalty, "#009e24")}</span>`;
        html += `<div class="row" data-tp-id="${esc(p.id)}" style="height:auto;min-height:66px;padding-top:9px;padding-bottom:9px"><img src="${ico}" alt="" style="object-fit:contain"><div class="t"><b>${esc(p.name)}${genTag} <span class="jk-te-pill ${badgeCls}">${p.score}/100</span></b>${bars}</div>${chevHtml()}</div>`;
      });
    }

    html +=
      `<div class="sec">Expand Lineup</div>` +
      rowHtml(
        'data-tp-launch="1"',
        E("1f680"),
        `Launch New Flagship Product ${ensureDid(c).launch >= 1 ? `<span class="jk-te-pill">DONE</span>` : `<span class="jk-te-pill ok">READY</span>`}`,
        "Unveil a new product line at this year's keynote",
      );

    setScreen("PRODUCTS", () => openCompany(c.id), html, true);

    sList.querySelectorAll("[data-tp-f]").forEach((btn) => {
      btn.onclick = () => {
        safePlay("choice");
        openProducts(c.id, btn.dataset.tpF);
      };
    });
    sList.querySelectorAll("[data-tp-id]").forEach((el) => {
      el.onclick = () => {
        safePlay("choice");
        openProductDetail(c.id, el.dataset.tpId);
      };
    });
    const lEl = sList.querySelector('[data-tp-launch="1"]');
    if (lEl) lEl.onclick = () => { safePlay("choice"); openProductLaunch(c); };
  }

  function openProductDetail(cOrId, pId) {
    const t = tState();
    const c = typeof cOrId === "string" ? t.companies.find((x) => x.id === cOrId) : cOrId;
    if (!c) return openHub();
    const p = findProduct(c, pId);
    if (!p) return openProducts(c.id);
    ensureProductDid(p);
    const isSun = p.status === "discontinued";
    const isRec = p.recalled || p.status === "recalled";
    const tier = PRICE_TIERS[p.priceTier] || PRICE_TIERS.balanced;
    const estProfit = Math.round((p.annualRev || 0) * (p.profitMargin || 0.2) * (isRec ? -0.15 : 1));
    const sharePct = !isSun && c.revenue > 0 ? Math.min(100, Math.round(((p.annualRev || 0) / c.revenue) * 100)) : 0;

    const statusPill = isSun
      ? `<span class="jk-te-pill">SUNSET</span>`
      : isRec
        ? `<span class="jk-te-pill warn">RECALLED</span>`
        : `<span class="jk-te-pill ok">ACTIVE</span>`;

    const rebrandCost = Math.max(scaleCash(40000), Math.round(Math.max(p.annualRev || 0, c.revenue * 0.08) * 0.12));
    const upgradeCost = Math.max(scaleCash(120000), Math.round(Math.max(p.annualRev || 0, c.revenue * 0.12) * 0.32));
    const patchCost = Math.max(scaleCash(35000), Math.round(Math.max(p.annualRev || 0, c.revenue * 0.06) * (isRec ? 0.22 : 0.08)));

    let html =
      `<div class="sec">${esc(p.name)} · Gen ${p.gen} ${statusPill}</div>` +
      rowHtml(
        'data-tp="rev"',
        E("1f4b5"),
        isSun ? `Lifetime Revenue ${fmtMoney(p.lifetimeRev)}` : `Annual Rev ${fmtMoney(p.annualRev)}/yr (${sharePct}% of co.)`,
        `Lifetime ${fmtMoney(p.lifetimeRev)} · Margin ${Math.round((p.profitMargin || 0) * 100)}% · Est. Profit ${fmtMoney(estProfit)}/yr<br>` +
        `Launched ${p.year}${p.originalName && p.originalName !== p.name ? ` · Formerly <b>${esc(p.originalName)}</b>` : ""} · Tier: <b>${tier.label}</b>`,
      ) +
      rowHtml(
        "",
        E("1f4ca"),
        "Product Performance",
        barHtml("Score", p.score, p.score >= 80 ? "#009e24" : p.score < 50 ? "#e2401f" : "#e67e00") +
        " &nbsp; " + barHtml("Hype", p.hype, "#0077d4") +
        " &nbsp; " + barHtml("Loyalty", p.loyalty, "#009e24"),
        "",
      ) +
      `<div class="sec">Revenue &amp; Brand Interactions</div>` +
      rowHtml(
        'data-tp="rev"',
        E("1f4c8"),
        "Revenue Report &amp; History",
        `Inspect ${p.revHistory.length} years of revenue, profit &amp; milestone log`,
      );

    if (!isSun) {
      html +=
        rowHtml(
          'data-tp="rebrand"',
          E("2728"),
          `Rebrand Product ${p.did.rebrand >= 1 ? `<span class="jk-te-pill">DONE</span>` : ""}`,
          `Rename via BitLife modal &amp; refresh brand positioning (${fmtMoney(rebrandCost)}) · Rebranded ${p.rebrandCount}x`,
        ) +
        rowHtml(
          'data-tp="promo"',
          E("1f4e2"),
          `Marketing &amp; Promo Campaign ${p.did.promo >= 1 ? `<span class="jk-te-pill">DONE</span>` : ""}`,
          "Run social buzz, creator seeding, or a global ad blitz (+hype &amp; revenue)",
        ) +
        rowHtml(
          'data-tp="pricing"',
          E("1f3f7-fe0f"),
          `Pricing Strategy <span class="jk-te-pill">${tier.label.toUpperCase()}</span>`,
          "Adjust between Budget, Balanced, Premium, or Luxury positioning",
        ) +
        rowHtml(
          'data-tp="upgrade"',
          E("1f680"),
          `Next-Gen Upgrade (Gen ${p.gen + 1}) ${p.did.upgrade >= 1 ? `<span class="jk-te-pill">DONE</span>` : ""}`,
          `Ship a major new generation to boost score, hype &amp; revenue (${fmtMoney(upgradeCost)})`,
        ) +
        rowHtml(
          'data-tp="patch"',
          isRec ? E("1f6e0-fe0f") : E("1f527"),
          isRec
            ? `Issue Recall Fix &amp; Apology <span class="jk-te-pill warn">URGENT</span>`
            : `Quality Patch &amp; Update ${p.did.patch >= 1 ? `<span class="jk-te-pill">DONE</span>` : ""}`,
          isRec
            ? `Resolve defects, lift recall &amp; restore loyalty (${fmtMoney(patchCost)})`
            : `Improve reliability, review score &amp; customer loyalty (${fmtMoney(patchCost)})`,
        ) +
        rowHtml(
          'data-tp="license"',
          E("1f4c4"),
          `Licensing &amp; Spin-Off Deal ${p.did.license >= 1 ? `<span class="jk-te-pill">DONE</span>` : ""}`,
          "License brand/tech to partners for an immediate cash windfall",
        ) +
        rowHtml(
          'data-tp="toggle"',
          E("1f4e4"),
          "Discontinue / Sunset Product",
          "End production cleanly or run a limited Collector's Finale sale",
        );
    } else {
      html += rowHtml(
        'data-tp="toggle"',
        E("1f504"),
        "Relaunch Classic Edition",
        "Revive this discontinued product with nostalgia hype &amp; a fresh name",
      );
    }

    setScreen(p.name.toUpperCase(), () => openProducts(c.id), html, true);

    const bind = (k, fn) => {
      const el = sList.querySelector(`[data-tp="${k}"]`);
      if (el) el.onclick = () => { safePlay("choice"); fn(); };
    };
    bind("rev", () => openProductRevenue(c, p));
    bind("rebrand", () => runProductRebrand(c, p, rebrandCost));
    bind("promo", () => runProductPromo(c, p));
    bind("pricing", () => openProductPricing(c, p));
    bind("upgrade", () => runProductUpgrade(c, p, upgradeCost));
    bind("patch", () => runProductPatch(c, p, patchCost));
    bind("license", () => runProductLicense(c, p));
    bind("toggle", () => runProductToggleStatus(c, p));
  }

  function openProductRevenue(c, p) {
    const isSun = p.status === "discontinued";
    const sharePct = !isSun && c.revenue > 0 ? Math.min(100, Math.round(((p.annualRev || 0) / c.revenue) * 100)) : 0;
    const hist = (p.revHistory || []).slice().reverse();
    let html =
      `<div class="sec">Revenue Summary · ${esc(p.name)}</div>` +
      rowHtml(
        "",
        E("1f4b0"),
        `Lifetime ${fmtMoney(p.lifetimeRev)}`,
        `Current Annual: ${fmtMoney(p.annualRev)}/yr (${sharePct}% share) · Margin ${Math.round((p.profitMargin || 0) * 100)}% · Tier ${(PRICE_TIERS[p.priceTier] || PRICE_TIERS.balanced).label}`,
        "",
      ) +
      `<div class="sec">Annual Revenue Breakdown (${hist.length} yrs)</div>`;

    hist.forEach((h, i) => {
      const prev = hist[i + 1];
      let yoy = "";
      if (prev && prev.rev > 0) {
        const pct = Math.round(((h.rev - prev.rev) / prev.rev) * 100);
        yoy = ` · ${pct >= 0 ? "+" : ""}${pct}% YoY`;
      }
      html += rowHtml(
        "",
        h.profit >= 0 ? E("1f4c8") : E("1f4c9"),
        `Year ${h.year} · Rev ${fmtMoney(h.rev)}`,
        `Est. Profit ${fmtMoney(h.profit)}${yoy}`,
        "",
      );
    });

    html += `<div class="sec">Product Milestones (${(p.notes || []).length})</div>`;
    (p.notes || []).forEach((n) => {
      html += rowHtml("", E("1f4dd"), esc(n), "", "");
    });

    setScreen("PRODUCT REVENUE", () => openProductDetail(c.id, p.id), html, true);
  }

  function runProductRebrand(c, p, cost) {
    ensureProductDid(p);
    if (p.did.rebrand >= 1) return safeNotice("Already Rebranded", `<b>${esc(p.name)}</b> was already rebranded this year. Age up to run another rebrand.`);
    const sec = SECTOR_BY_ID[c.sector] || SECTORS[0];
    const sugg = pick(isOldEraNow() ? sec.oldProducts : sec.products);

    bitlifePrompt({
      tag: "Rebrand Product",
      iconSrc: E("2728"),
      title: `Rebrand ${p.name}`,
      lead: `Give <b>${esc(p.name)}</b> a fresh identity to reset hype and shake off old baggage. Cost: <b>${fmtMoney(cost)}</b>.`,
      label: "New product name:",
      value: p.name,
      placeholder: sugg,
      btn: "Choose Positioning",
      cancelBtn: "Cancel",
      maxLen: 36,
      emptyMsg: "Please enter a new product name.",
      onOk: (rawName) => {
        const nextName = String(rawName || "").trim().slice(0, 36);
        if (!nextName) return;
        if (c.cash < cost && (state.money || 0) < cost) {
          return safeNotice("Budget Short", `Rebranding requires ${fmtMoney(cost)} in company cash or personal funds.`);
        }
        const applyRebrand = (angle) => {
          if (c.cash >= cost) c.cash -= cost;
          else state.money -= cost;
          const oldName = p.name;
          p.name = nextName;
          p.rebrandCount = (p.rebrandCount || 0) + 1;
          p.did.rebrand++;
          let hypeGain = 16, loyaltyGain = 6, revBoost = 1.08, mDelta = 0, label = "Fresh Identity";
          if (angle === "luxury") {
            p.priceTier = "luxury";
            hypeGain = 18; loyaltyGain = p.score >= 75 ? 8 : -2; revBoost = 1.04; mDelta = 0.08; label = "Luxury Pivot";
          } else if (angle === "mass") {
            p.priceTier = "budget";
            hypeGain = 14; loyaltyGain = 10; revBoost = 1.18; mDelta = -0.05; label = "Mass-Market Reboot";
          }
          if (p.recalled) {
            p.recalled = false;
            p.status = "active";
            loyaltyGain += 6;
          }
          p.hype = clampN(p.hype + hypeGain);
          p.loyalty = clampN(p.loyalty + loyaltyGain);
          p.profitMargin = Math.max(0.06, Math.min(0.76, p.profitMargin + mDelta));
          const revDelta = Math.max(scaleCash(15000), Math.round((p.annualRev || scaleCash(40000)) * (revBoost - 1)));
          p.annualRev = Math.round((p.annualRev || scaleCash(40000)) * revBoost);
          c.revenue = Math.round(c.revenue + revDelta);
          c.hype = clampN(c.hype + 4);
          addProductNote(p, `Rebranded from "${oldName}" → "${nextName}" (${label}, ${yearNow()})`);
          recalcCompany(c);
          addPlayerFame(1);
          safeSay(`I rebranded ${oldName} as ${nextName} at ${c.name} (${label}).`);
          safeRenderStats();
          safeSave();
          safeCard({
            tag: "Rebrand Complete",
            iconSrc: E("2728"),
            title: `${esc(nextName)}`,
            lead: `<b>${esc(oldName)}</b> is now <b>${esc(nextName)}</b> under a <b>${label}</b> strategy.`,
            rows: [
              ["Cost", fmtMoney(cost)],
              ["New Annual Rev", fmtMoney(p.annualRev) + "/yr"],
              ["Hype / Loyalty", `${p.hype} / ${p.loyalty}`],
              ["Company Valuation", fmtMoney(c.valuation)],
            ],
            choices: [["Back to Product", () => openProductDetail(c.id, p.id), "green"]],
            close: true,
          });
        };

        safeCard({
          tag: "Rebrand Strategy",
          iconSrc: E("2728"),
          title: esc(nextName),
          lead: `Pick the new brand direction for <b>${esc(nextName)}</b>:`,
          choices: [
            ["Fresh Identity (+Hype & Balanced)", () => applyRebrand("fresh"), "green"],
            ["Luxury Pivot (++Margin & Prestige)", () => applyRebrand("luxury")],
            ["Mass-Market Reboot (++Sales Volume)", () => applyRebrand("mass")],
            ["Cancel", () => openProductDetail(c.id, p.id), "gray"],
          ],
          close: true,
        });
      },
    });
  }

  function runProductPromo(c, p) {
    ensureProductDid(p);
    if (p.did.promo >= 1) return safeNotice("Campaign Running", `You already ran a marketing campaign for <b>${esc(p.name)}</b> this year.`);
    const base = Math.max(scaleCash(30000), Math.round(p.annualRev || c.revenue * 0.1));
    const opts = [
      { id: "social",  label: "Social Buzz",      cost: Math.round(base * 0.06), hype: 12, loy: 4, revMul: 1.06, cHype: 2 },
      { id: "creator", label: "Creator Seeding",  cost: Math.round(base * 0.12), hype: 20, loy: 7, revMul: 1.12, cHype: 4 },
      { id: "global",  label: "Global Ad Blitz",  cost: Math.round(base * 0.24), hype: 30, loy: 6, revMul: 1.22, cHype: 7 },
    ];
    safeCard({
      tag: "Marketing Campaign",
      iconSrc: E("1f4e2"),
      title: `Promote ${esc(p.name)}`,
      lead: `Choose a campaign to boost sales and hype for <b>${esc(p.name)}</b>:`,
      choices: [
        ...opts.map((o) => [`${o.label} (${fmtMoney(o.cost)})`, () => {
          if (c.cash < o.cost && (state.money || 0) < o.cost) {
            return safeNotice("Budget Short", `This campaign needs ${fmtMoney(o.cost)} in company cash or personal funds.`);
          }
          if (c.cash >= o.cost) c.cash -= o.cost;
          else state.money -= o.cost;
          p.did.promo++;
          const revGain = Math.round((p.annualRev || base) * (o.revMul - 1));
          p.annualRev = Math.round((p.annualRev || base) * o.revMul);
          p.lifetimeRev += revGain;
          p.hype = clampN(p.hype + o.hype);
          p.loyalty = clampN(p.loyalty + o.loy);
          c.revenue = Math.round(c.revenue + revGain);
          c.hype = clampN(c.hype + o.cHype);
          addProductNote(p, `Ran ${o.label} campaign (+${o.hype} hype, ${yearNow()})`);
          recalcCompany(c);
          safeSay(`I launched a ${o.label} campaign for ${p.name} at ${c.name}.`);
          safeRenderStats();
          safeSave();
          safeNotice("Campaign Viral!", `<b>${esc(p.name)}</b> gained <b>+${o.hype} Hype</b> and roughly <b>+${fmtMoney(revGain)}/yr</b> in sales!`, () => openProductDetail(c.id, p.id));
        }, o.id === "global" ? "green" : undefined]),
        ["Back", () => openProductDetail(c.id, p.id), "gray"],
      ],
      close: true,
    });
  }

  function openProductPricing(c, p) {
    const cur = p.priceTier || "balanced";
    const applyTier = (tierId) => {
      if (tierId === cur) return openProductDetail(c.id, p.id);
      const oldT = PRICE_TIERS[cur] || PRICE_TIERS.balanced;
      const newT = PRICE_TIERS[tierId];
      p.priceTier = tierId;
      p.profitMargin = Math.max(0.06, Math.min(0.76, p.profitMargin - oldT.marginDelta + newT.marginDelta));
      if (tierId === "luxury" && p.score < 70) {
        p.loyalty = clampN(p.loyalty - 8);
        p.hype = clampN(p.hype - 5);
      } else {
        p.loyalty = clampN(p.loyalty + newT.loyaltyDelta);
      }
      addProductNote(p, `Pricing moved from ${oldT.label} → ${newT.label} (${yearNow()})`);
      recalcCompany(c);
      safeSay(`I shifted ${p.name}'s pricing strategy to ${newT.label}.`);
      safeSave();
      safeNotice("Pricing Updated", `<b>${esc(p.name)}</b> is now priced as <b>${newT.label}</b> (Margin: <b>${Math.round(p.profitMargin * 100)}%</b>).`, () => openProductDetail(c.id, p.id));
    };

    safeCard({
      tag: "Pricing Strategy",
      iconSrc: E("1f3f7-fe0f"),
      title: esc(p.name),
      lead: `Current tier: <b>${(PRICE_TIERS[cur] || PRICE_TIERS.balanced).label}</b> (${Math.round(p.profitMargin * 100)}% margin). Select a new pricing tier:`,
      choices: [
        ["Budget (High Growth, Lower Margin)", () => applyTier("budget")],
        ["Balanced (Steady Growth & Margin)", () => applyTier("balanced")],
        ["Premium (+Margin, Solid Demand)", () => applyTier("premium")],
        ["Luxury (++Margin, High Score Needed)", () => applyTier("luxury")],
        ["Cancel", () => openProductDetail(c.id, p.id), "gray"],
      ],
      close: true,
    });
  }

  function runProductUpgrade(c, p, cost) {
    ensureProductDid(p);
    if (p.did.upgrade >= 1) return safeNotice("Upgrade Cooldown", `<b>${esc(p.name)}</b> already received a Next-Gen upgrade this year.`);
    if (c.cash < cost && (state.money || 0) < cost) {
      return safeNotice("Budget Short", `Developing Gen ${p.gen + 1} requires ${fmtMoney(cost)} in company cash or personal funds.`);
    }
    safeConfirm(
      `Ship ${p.name} Gen ${p.gen + 1}?`,
      `Invest ${fmtMoney(cost)} to build and ship a major next-generation upgrade for ${p.name}?`,
      () => {
        if (c.cash >= cost) c.cash -= cost;
        else state.money -= cost;
        p.did.upgrade++;
        p.gen = (p.gen || 1) + 1;
        const cto = execSkill(c, "cto");
        const smarts = clampN(Number(state.stats && state.stats.Smarts) || 50);
        const sGain = Math.round(clampN(4 + (cto + smarts) / 36 + techCount(c) + rint(0, 4), 4, 15));
        p.score = clampN(p.score + sGain, 20, 100);
        p.hype = clampN(Math.max(p.hype + 22, 68));
        p.loyalty = clampN(p.loyalty + 8);
        if (p.recalled) { p.recalled = false; p.status = "active"; }
        const revGain = Math.max(scaleCash(45000), Math.round((p.annualRev || scaleCash(100000)) * (0.2 + p.score / 500)));
        p.annualRev = Math.round((p.annualRev || scaleCash(100000)) + revGain);
        p.lifetimeRev += Math.round(revGain * 0.5);
        c.revenue = Math.round(c.revenue + revGain);
        c.hype = clampN(c.hype + 6);
        c.boardTrust = clampN(c.boardTrust + 4);
        addProductNote(p, `Upgraded to Gen ${p.gen} (Score ${p.score}/100, ${yearNow()})`);
        recalcCompany(c);
        addPlayerFame(2);
        safeSay(`I shipped ${p.name} Gen ${p.gen} at ${c.name} (Score: ${p.score}/100).`);
        safeRenderStats();
        safeSave();
        safeCard({
          tag: "Next-Gen Shipped!",
          iconSrc: E("1f680"),
          title: `${esc(p.name)} Gen ${p.gen}`,
          lead: `Critics loved the generational leap! Orders surged immediately.`,
          rows: [
            ["Upgrade Cost", fmtMoney(cost)],
            ["Review Score", `${p.score} / 100 (+${sGain})`],
            ["New Annual Rev", `${fmtMoney(p.annualRev)}/yr`],
            ["Company Valuation", fmtMoney(c.valuation)],
          ],
          choices: [["Back to Product", () => openProductDetail(c.id, p.id), "green"]],
          close: true,
        });
      },
    );
  }

  function runProductPatch(c, p, cost) {
    ensureProductDid(p);
    const isRec = p.recalled || p.status === "recalled";
    if (!isRec && p.did.patch >= 1) return safeNotice("Patch Complete", `You already shipped a quality patch for <b>${esc(p.name)}</b> this year.`);
    if (c.cash < cost && (state.money || 0) < cost) {
      return safeNotice("Budget Short", `This update needs ${fmtMoney(cost)} in company cash or personal funds.`);
    }
    if (c.cash >= cost) c.cash -= cost;
    else state.money -= cost;
    p.did.patch++;
    if (isRec) {
      p.recalled = false;
      p.status = "active";
      const sGain = rint(8, 15);
      p.score = clampN(p.score + sGain);
      p.loyalty = clampN(p.loyalty + 16);
      p.hype = clampN(p.hype + 10);
      p.annualRev = Math.max(scaleCash(40000), Math.round((p.annualRev || scaleCash(50000)) * 1.28));
      c.boardTrust = clampN(c.boardTrust + 7);
      c.heat = clampN(c.heat - 6);
      addProductNote(p, `Recall resolved & fixed (${yearNow()})`);
      recalcCompany(c);
      safeSay(`I resolved the recall on ${p.name} and issued a full fix at ${c.name}.`);
      safeRenderStats();
      safeSave();
      return safeNotice("Recall Resolved!", `<b>${esc(p.name)}</b> is back to <b>Active</b> status. Review score rose to <b>${p.score}/100</b> and trust rebounded!`, () => openProductDetail(c.id, p.id));
    }
    const sGain = rint(2, 6);
    p.score = clampN(p.score + sGain);
    p.loyalty = clampN(p.loyalty + rint(7, 13));
    addProductNote(p, `Quality patch shipped (+${sGain} score, ${yearNow()})`);
    safeSay(`I shipped a quality update for ${p.name} at ${c.name}.`);
    safeSave();
    safeNotice("Update Shipped", `<b>${esc(p.name)}</b> received a quality patch (+${sGain} score, Loyalty ${p.loyalty}).`, () => openProductDetail(c.id, p.id));
  }

  function runProductLicense(c, p) {
    ensureProductDid(p);
    if (p.did.license >= 1) return safeNotice("Deal Done", `You already negotiated a licensing deal for <b>${esc(p.name)}</b> this year.`);
    const mult = 0.28 + (p.score / 100) * 0.3 + (p.loyalty / 100) * 0.2;
    const cashOffer = Math.max(scaleCash(35000), Math.round((p.annualRev || scaleCash(80000)) * mult));
    const bigOffer = Math.round(cashOffer * 1.65);

    safeCard({
      tag: "Licensing & Spin-Off",
      iconSrc: E("1f4c4"),
      title: `License ${esc(p.name)}`,
      lead: `External manufacturers want to license the <b>${esc(p.name)}</b> brand and core design.`,
      choices: [
        [`Non-Exclusive Deal (+${fmtMoney(cashOffer)} Cash)`, () => {
          p.did.license++;
          c.cash += cashOffer;
          p.lifetimeRev += cashOffer;
          p.hype = clampN(p.hype + 4);
          addProductNote(p, `Signed licensing deal (+${fmtMoney(cashOffer)}, ${yearNow()})`);
          recalcCompany(c);
          safeSay(`I licensed ${p.name} for ${fmtMoney(cashOffer)} at ${c.name}.`);
          safeRenderStats();
          safeSave();
          safeNotice("Licensing Signed!", `<b>${fmtMoney(cashOffer)}</b> added to ${esc(c.name)}'s cash reserves.`, () => openProductDetail(c.id, p.id));
        }, "green"],
        [`Global Spin-Off Rights (+${fmtMoney(bigOffer)}, -Loyalty)`, () => {
          p.did.license++;
          c.cash += bigOffer;
          p.lifetimeRev += bigOffer;
          p.loyalty = clampN(p.loyalty - 8);
          p.hype = clampN(p.hype - 4);
          addProductNote(p, `Sold spin-off license (+${fmtMoney(bigOffer)}, ${yearNow()})`);
          recalcCompany(c);
          safeSay(`I sold global spin-off rights for ${p.name} for ${fmtMoney(bigOffer)}.`);
          safeRenderStats();
          safeSave();
          safeNotice("Spin-Off Closed!", `<b>${fmtMoney(bigOffer)}</b> wired to ${esc(c.name)}, though purists grumbled.`, () => openProductDetail(c.id, p.id));
        }],
        ["Decline", () => openProductDetail(c.id, p.id), "gray"],
      ],
      close: true,
    });
  }

  function runProductToggleStatus(c, p) {
    if (p.status !== "discontinued") {
      const finaleCash = Math.max(scaleCash(15000), Math.round((p.annualRev || 0) * 0.25));
      safeCard({
        tag: "Sunset Product",
        iconSrc: E("1f4e4"),
        title: `Discontinue ${esc(p.name)}?`,
        lead: `Retiring <b>${esc(p.name)}</b> stops its annual revenue (${fmtMoney(p.annualRev)}/yr), keeps its lifetime history, and lets you relaunch it later as a classic.`,
        choices: [
          [`Collector's Finale Sale (+${fmtMoney(finaleCash)} &amp; Sunset)`, () => {
            c.cash += finaleCash;
            p.lifetimeRev += finaleCash;
            p.annualRev = 0;
            p.status = "discontinued";
            p.recalled = false;
            addProductNote(p, `Discontinued with Finale Sale (+${fmtMoney(finaleCash)}, ${yearNow()})`);
            recalcCompany(c);
            safeSay(`I retired ${p.name} with a Collector's Finale sale (${fmtMoney(finaleCash)}).`);
            safeRenderStats();
            safeSave();
            safeNotice("Product Retired", `<b>${esc(p.name)}</b> moved to Sunset archive. Finale sale raised <b>${fmtMoney(finaleCash)}</b>.`, () => openProducts(c.id));
          }, "dark"],
          ["Cancel", () => openProductDetail(c.id, p.id), "gray"],
        ],
        close: true,
      });
    } else {
      const relaunchCost = Math.max(scaleCash(50000), Math.round(c.revenue * 0.05));
      bitlifePrompt({
        tag: "Classic Relaunch",
        iconSrc: E("1f504"),
        title: `Relaunch ${p.name}`,
        lead: `Revive this classic for <b>${fmtMoney(relaunchCost)}</b>! Keep the iconic name or give it a fresh edition title.`,
        label: "Relaunch name:",
        value: `${p.name} Classic`,
        placeholder: `${p.name} Classic`,
        btn: "Relaunch Now",
        cancelBtn: "Cancel",
        maxLen: 36,
        onOk: (rawName) => {
          const rName = String(rawName || "").trim().slice(0, 36);
          if (!rName) return;
          if (c.cash < relaunchCost && (state.money || 0) < relaunchCost) {
            return safeNotice("Budget Short", `Relaunching requires ${fmtMoney(relaunchCost)}.`);
          }
          if (c.cash >= relaunchCost) c.cash -= relaunchCost;
          else state.money -= relaunchCost;
          p.name = rName;
          p.status = "active";
          p.recalled = false;
          p.gen = (p.gen || 1) + 1;
          p.hype = clampN(Math.max(66, 52 + p.score * 0.3));
          p.loyalty = clampN(p.loyalty + 12);
          p.annualRev = Math.max(scaleCash(45000), Math.round(c.revenue * (0.1 + p.score / 800)));
          p.lifetimeRev += Math.round(p.annualRev * 0.4);
          p.revHistory.push({ year: yearNow(), rev: p.annualRev, profit: Math.round(p.annualRev * p.profitMargin) });
          addProductNote(p, `Relaunched as "${rName}" (Gen ${p.gen}, ${yearNow()})`);
          recalcCompany(c);
          addPlayerFame(2);
          safeSay(`I relaunched ${rName} at ${c.name} to huge nostalgia buzz.`);
          safeRenderStats();
          safeSave();
          safeNotice("It's Back!", `<b>${esc(rName)}</b> is live again with Est. Revenue <b>${fmtMoney(p.annualRev)}/yr</b>!`, () => openProductDetail(c.id, p.id));
        },
      });
    }
  }

  // ------------------------------------------------------------------ Feature 2: Sector Signature Operation
  function runSignatureOp(c) {
    ensureDid(c);
    if (c.did.sig >= 2) return safeNotice("Capacity Limit", "You already ran 2 major sector operations this year.");
    const sec = SECTOR_BY_ID[c.sector] || SECTORS[0];
    const opCost = Math.max(scaleCash(180000), Math.round(c.revenue * 0.14));
    if (c.cash < opCost && (state.money || 0) < opCost) {
      return safeNotice("Insufficient Funds", `${sec.sigTitle} costs ${fmtMoney(opCost)}. Raise funds or invest personal cash first.`);
    }

    const pay = () => {
      if (c.cash >= opCost) c.cash -= opCost;
      else state.money -= opCost;
      c.did.sig++;
    };

    if (c.sector === "aerospace") {
      safeCard({
        tag: "Aerospace Ops",
        iconSrc: sec.icon,
        title: "Mission Control",
        lead: `Launch cost: ${fmtMoney(opCost)}. Pick your mission profile:`,
        choices: [
          ["Orbital Satellite Batch", () => {
            pay();
            const ok = chance(0.68 + execSkill(c, "cto") * 0.002 + (c.techs.aero_reuse ? 0.12 : 0));
            if (ok) {
              const rev = Math.round(opCost * 2.1);
              c.metric++; c.revenue = Math.round(c.revenue * 1.16); c.cash += rev; c.hype = clampN(c.hype + 6);
              addPlayerFame(3); safeSay(`${c.name} landed a booster and deployed new orbital satellites!`);
              safeNotice("Mission Success!", `Clean landing! Earned <b>${fmtMoney(rev)}</b> payload revenue.`, () => openCompany(c.id));
            } else {
              c.hype = clampN(c.hype - 9); c.boardTrust = clampN(c.boardTrust - 6);
              safeSay(`${c.name}'s test rocket exploded on ascent.`);
              safeNotice("Rapid Unscheduled Disassembly", "The booster exploded during stage separation (-9 Hype). Telemetry collected!", () => openCompany(c.id));
            }
            recalcCompany(c); safeRenderStats(); safeSave();
          }, "green"],
          ["Defense Contract Bid", () => {
            pay();
            const bonus = hasPoliticalPull() ? 0.25 : 0;
            const ok = chance(0.55 + execSkill(c, "legal") * 0.002 + bonus);
            if (ok) {
              const grant = Math.round(opCost * 3.1);
              c.cash += grant; c.revenue = Math.round(c.revenue * 1.14); c.heat = clampN(c.heat + 10);
              addPublicLove(-3);
              safeNotice("Contract Awarded!", `Secured <b>${fmtMoney(grant)}</b> military/space contract (+10 Regulatory Heat).`, () => openCompany(c.id));
            } else {
              safeNotice("Bid Lost", "A rival defense prime underbid you this round.", () => openCompany(c.id));
            }
            recalcCompany(c); safeRenderStats(); safeSave();
          }],
        ],
        close: true,
      });
    } else if (c.sector === "ev") {
      const city = pick(CITIES_GIGA);
      safeConfirm("Build Gigafactory", `Build a new automated plant in ${city} for ${fmtMoney(opCost)}? Boosts output & revenue +20%.`, () => {
        pay();
        c.metric++;
        c.revenue = Math.round(c.revenue * 1.2);
        c.hype = clampN(c.hype + 5);
        c.heat = clampN(c.heat + 3);
        addPlayerFame(2);
        recalcCompany(c); safeRenderStats(); safeSave();
        safeNotice("Gigafactory Online!", `${esc(c.name)} opened Plant #${c.metric} in <b>${esc(city)}</b>!`, () => openCompany(c.id));
      });
    } else if (c.sector === "social") {
      safeCard({
        tag: "Growth Push",
        iconSrc: sec.icon,
        title: "Algorithm & Platform Strategy",
        lead: `Campaign cost: ${fmtMoney(opCost)}. Current audience: ${fmtUsers(c.metric)} MAU.`,
        choices: [
          ["Aggressive Engagement Boost", () => {
            pay();
            c.metric = Math.round(c.metric * 1.38 + rint(50000, 350000));
            c.revenue = Math.round(c.revenue * 1.22);
            c.heat = clampN(c.heat + 11); c.hype = clampN(c.hype + 6);
            recalcCompany(c); safeRenderStats(); safeSave();
            safeNotice("Viral Growth!", `MAU surged to <b>${fmtUsers(c.metric)}</b> (+11 Privacy Heat).`, () => openCompany(c.id));
          }, "green"],
          ["Safety & Brand Trust Campaign", () => {
            pay();
            c.metric = Math.round(c.metric * 1.12);
            c.revenue = Math.round(c.revenue * 1.08);
            c.heat = clampN(c.heat - 14); addPublicLove(5);
            recalcCompany(c); safeRenderStats(); safeSave();
            safeNotice("Trust Rebuilt", "Privacy heat dropped sharply and advertisers returned.", () => openCompany(c.id));
          }],
        ],
        close: true,
      });
    } else if (c.sector === "cloud_ai") {
      safeConfirm("Build AI Data Center", `Deploy a new GPU cluster & cloud region for ${fmtMoney(opCost)}? Boosts recurring Cloud ARR +21% & R&D +18.`, () => {
        pay();
        c.metric++;
        c.revenue = Math.round(c.revenue * 1.21);
        c.rdProgress += 18;
        c.hype = clampN(c.hype + 7);
        recalcCompany(c); safeRenderStats(); safeSave();
        safeNotice("Cluster Live!", `Compute Region #${c.metric} online! Cloud revenue & AI training surged.`, () => openCompany(c.id));
      });
    } else if (c.sector === "biotech") {
      safeConfirm("Run Clinical Trial", `Fund Phase I–III regulatory trials for ${fmtMoney(opCost)}? Approval grants huge patent upside.`, () => {
        pay();
        const ok = chance(0.54 + execSkill(c, "cto") * 0.002 + (c.techs.bio_seq ? 0.14 : 0));
        if (ok) {
          c.metric++;
          c.revenue = Math.round(c.revenue * 1.28);
          c.hype = clampN(c.hype + 9);
          addPublicLove(6); addPlayerFame(3);
          recalcCompany(c); safeRenderStats(); safeSave();
          safeNotice("FDA Approved!", `Breakthrough therapy #${c.metric} cleared! Patent exclusivity boosted revenue +28%.`, () => openCompany(c.id));
        } else {
          c.hype = clampN(c.hype - 8); c.boardTrust = clampN(c.boardTrust - 6);
          recalcCompany(c); safeRenderStats(); safeSave();
          safeNotice("Trial Failed", "Phase III missed primary endpoint. Investors sold off (-8 Hype).", () => openCompany(c.id));
        }
      });
    } else {
      safeConfirm("Expand Foundry & Stores", `Open flagship stores & upgrade custom silicon tooling for ${fmtMoney(opCost)}?`, () => {
        pay();
        c.metric++;
        c.revenue = Math.round(c.revenue * 1.19);
        c.hype = clampN(c.hype + 5);
        addPlayerFame(2);
        recalcCompany(c); safeRenderStats(); safeSave();
        safeNotice("Ecosystem Expanded!", `New flagship retail hub & foundry capacity live (+19% Revenue).`, () => openCompany(c.id));
      });
    }
  }

  // ------------------------------------------------------------------ Feature 3: R&D Tech Tree
  function openRD(c) {
    const sec = SECTOR_BY_ID[c.sector] || SECTORS[0];
    let html =
      `<div class="sec">Annual R&amp;D Budget (${c.rdBudgetPct}% of revenue)</div>` +
      `<div class="row set-row" style="gap:6px;flex-wrap:wrap;height:auto;padding:10px">` +
      [10, 20, 35, 50]
        .map((pct) => `<button type="button" data-rdpct="${pct}" style="flex:1;padding:9px;border:0;border-radius:9px;background:${c.rdBudgetPct === pct ? "#0077d4" : "rgba(128,128,128,0.22)"};color:${c.rdBudgetPct === pct ? "#fff" : "inherit"};font:800 12px inherit;cursor:pointer">${pct}%</button>`)
        .join("") +
      `</div>` +
      rowHtml('data-te="rdboost"', E("1f4b0"), "Inject Emergency R&amp;D Grant", `Spend ${fmtMoney(scaleCash(2e6))} cash for +45 R&amp;D points now`) +
      `<div class="sec">${esc(sec.name)} Tech Tree</div>`;

    sec.techs.forEach((tx) => {
      const done = !!(c.techs && c.techs[tx.id]);
      html += rowHtml(
        "",
        done ? E("2705") : E("1f52c"),
        `${esc(tx.name)} <span class="jk-te-pill ${done ? "ok" : ""}">${done ? "UNLOCKED" : `COST ${tx.cost}`}</span>`,
        `${esc(tx.desc)} · Val ×${tx.mult.toFixed(2)}, Margin +${Math.round(tx.margin * 100)}%`,
        "",
      );
    });

    setScreen("R&D LAB", () => openCompany(c.id), html);
    sList.querySelectorAll("[data-rdpct]").forEach((btn) => {
      btn.onclick = () => {
        safePlay("choice");
        c.rdBudgetPct = Number(btn.dataset.rdpct);
        safeSave();
        openRD(c);
      };
    });
    const boost = sList.querySelector('[data-te="rdboost"]');
    if (boost) {
      boost.onclick = () => {
        const amt = scaleCash(2e6);
        if ((state.money || 0) < amt && c.cash < amt) return safeNotice("Insufficient Funds", `Need ${fmtMoney(amt)}.`);
        if (c.cash >= amt) c.cash -= amt; else state.money -= amt;
        c.rdProgress += 45;
        checkTechUnlock(c);
        recalcCompany(c); safeRenderStats(); safeSave();
        openRD(c);
      };
    }
  }

  function checkTechUnlock(c) {
    const sec = SECTOR_BY_ID[c.sector] || SECTORS[0];
    const next = sec.techs.find((tx) => !c.techs[tx.id]);
    if (!next || c.rdProgress < next.cost) return null;
    c.rdProgress -= next.cost;
    c.techs[next.id] = true;
    c.hype = clampN(c.hype + 12);
    c.boardTrust = clampN(c.boardTrust + 10);
    if (next.id === "bio_long") { addStat("Health", 20); addStat("Happiness", 10); }
    addPlayerFame(6); addPublicLove(4);
    recalcCompany(c);
    safeSay(`${c.name} achieved a historic breakthrough: ${next.name}!`);
    return next;
  }

  // ------------------------------------------------------------------ Feature 4: C-Suite Executives
  function openExecs(c) {
    let html = `<div class="sec">Executive Team</div>`;
    EXEC_ROLES.forEach((r) => {
      const ex = execOf(c, r.key);
      html += rowHtml(
        `data-te-ex="${r.key}"`,
        r.icon,
        `${r.label} · ${ex ? esc(ex.name) : "Vacant"}`,
        ex
          ? `Skill ${ex.skill} · Loyalty ${ex.loyalty} · Salary ${fmtMoney(ex.salary)}/yr`
          : `${r.full} — ${r.perk}`,
        chevHtml(),
      );
    });
    setScreen("C-SUITE", () => openCompany(c.id), html);
    sList.querySelectorAll("[data-te-ex]").forEach((el) => {
      el.onclick = () => {
        const r = EXEC_ROLES.find((x) => x.key === el.dataset.teEx);
        if (r) openExecRole(c, r);
      };
    });
  }

  function openExecRole(c, role) {
    const cur = execOf(c, role.key);
    let html = "";
    if (cur) {
      html +=
        `<div class="sec">Current ${role.label}</div>` +
        rowHtml("", role.icon, esc(cur.name), `Skill ${cur.skill} · Loyalty ${cur.loyalty} · Pay ${fmtMoney(cur.salary)}/yr`, "") +
        rowHtml('data-te="raise"', E("1f4b8"), "Give 25% Raise", "+18 Loyalty (reduces poaching risk)") +
        rowHtml('data-te="fire"', E("1f6ab"), "Dismiss Executive", "Remove from C-Suite immediately");
    }
    html += `<div class="sec">Recruit Candidates</div>`;
    const cands = [];
    for (let i = 0; i < 4; i++) {
      const skill = rint(48, 96);
      const loyalty = rint(42, 92);
      const salary = Math.round(scaleCash(role.basePay) * (0.75 + skill / 110) * Math.max(1, c.stage * 0.65));
      cands.push({ name: `${pick(EXEC_FIRST)} ${pick(EXEC_LAST)}`, skill, loyalty, salary });
    }
    cands.forEach((cand, idx) => {
      html += rowHtml(
        `data-te-hire="${idx}"`,
        role.icon,
        `${esc(cand.name)} <span class="jk-te-pill ok">SK ${cand.skill}</span>`,
        `Loyalty ${cand.loyalty} · ${fmtMoney(cand.salary)}/yr`,
      );
    });

    setScreen(role.full.toUpperCase(), () => openExecs(c), html);
    const raiseBtn = sList.querySelector('[data-te="raise"]');
    if (raiseBtn && cur) {
      raiseBtn.onclick = () => {
        cur.salary = Math.round(cur.salary * 1.25);
        cur.loyalty = clampN(cur.loyalty + 18);
        safeSave();
        safeNotice("Raise Approved", `${esc(cur.name)}'s loyalty rose to ${cur.loyalty}.`, () => openExecs(c));
      };
    }
    const fireBtn = sList.querySelector('[data-te="fire"]');
    if (fireBtn && cur) {
      fireBtn.onclick = () => {
        safeConfirm("Dismiss Executive", `Fire ${cur.name}?`, () => {
          delete c.execs[role.key];
          safeSave();
          openExecs(c);
        });
      };
    }
    sList.querySelectorAll("[data-te-hire]").forEach((el) => {
      el.onclick = () => {
        const cand = cands[Number(el.dataset.teHire)];
        if (!cand) return;
        c.execs[role.key] = cand;
        safeSay(`I hired ${cand.name} as ${role.full} at ${c.name}.`);
        recalcCompany(c); safeSave();
        safeNotice("Executive Hired", `<b>${esc(cand.name)}</b> joined ${esc(c.name)} as ${role.label}!`, () => openExecs(c));
      };
    });
  }

  // ------------------------------------------------------------------ Feature 5: Capital, Fundraising, IPO & Stock Buyback
  function openCapital(c) {
    const stage = STAGES[c.stage] || STAGES[0];
    let html =
      `<div class="sec">Ownership &amp; Balance Sheet</div>` +
      rowHtml("", E("1f4c8"), `Valuation ${fmtMoney(c.valuation)}`, `Your equity: ${c.equity.toFixed(1)}% (${fmtMoney(calcTotalEquityVal(c))}) · Cash: ${fmtMoney(c.cash)}`, "") +
      rowHtml('data-te="inject"', E("1f4b0"), "Inject Personal Cash", "Move money from your bank into company treasury");

    if (c.stage < 5) {
      const raiseAmt = Math.round(Math.max(scaleCash(stage.raiseVal * 0.4), c.valuation * (stage.dilution / 100)));
      html +=
        `<div class="sec">Next Milestone: ${esc(stage.next)}</div>` +
        rowHtml(
          'data-te="raise"',
          E("1f680"),
          `Raise ${esc(stage.next)} (+${fmtMoney(raiseAmt)})`,
          `Dilutes your equity by ~${stage.dilution}% · Huge growth &amp; hype boost`,
        );
    } else {
      html +=
        `<div class="sec">Public Market (${c.ticker} · $${c.sharePrice})</div>` +
        rowHtml('data-te="sell5"', E("1f4b8"), "Sell 5% Equity Slice", `Pocket ~${fmtMoney(Math.round(c.valuation * 0.05))} personally (lowers control)`) +
        rowHtml('data-te="buy5"', E("1f4c8"), "Buy Back 5% Shares", `Reclaim voting control for ${fmtMoney(Math.round(c.valuation * 0.05))}`) +
        rowHtml('data-te="div"', E("1f4b0"), `Dividend Policy: ${c.dividendPct}%`, "Tap to cycle 0% / 15% / 30% / 50% of profit paid to you") +
        rowHtml('data-te="priv"', E("1f6e1-fe0f"), "Take Company Private", "Buy remaining shares to end Board coup risk forever");
    }

    setScreen("CAPITAL & EQUITY", () => openCompany(c.id), html);
    const bind = (k, fn) => { const el = sList.querySelector(`[data-te="${k}"]`); if (el) el.onclick = () => { safePlay("choice"); fn(); }; };

    bind("inject", () => {
      const amt = Math.round(Math.min(state.money || 0, Math.max(scaleCash(500000), c.valuation * 0.05)));
      if (amt <= 0) return safeNotice("No Cash", "You don't have spare personal cash right now.");
      safeConfirm("Inject Cash", `Transfer ${fmtMoney(amt)} from your bank to ${c.name}?`, () => {
        state.money -= amt; c.cash += amt; c.boardTrust = clampN(c.boardTrust + 5);
        safeRenderStats(); safeSave(); openCapital(c);
      });
    });

    bind("raise", () => {
      const raiseAmt = Math.round(Math.max(scaleCash(stage.raiseVal * 0.4), c.valuation * (stage.dilution / 100)));
      const newEq = +(c.equity * (1 - stage.dilution / 100)).toFixed(1);
      const isIPO = c.stage === 4;
      safeConfirm(
        isIPO ? `Ring the Bell — IPO!` : `Raise ${stage.next}`,
        `Accept ${fmtMoney(raiseAmt)} funding? Your stake adjusts from ${c.equity.toFixed(1)}% to ${newEq}%.`,
        () => {
          c.equity = Math.max(5, newEq);
          c.stage++;
          c.cash += raiseAmt;
          c.revenue = Math.round(c.revenue * (isIPO ? 1.28 : 1.2));
          c.hype = clampN(c.hype + (isIPO ? 18 : 10));
          c.boardTrust = clampN(c.boardTrust + 8);
          addPlayerFame(isIPO ? 12 : 4);
          recalcCompany(c);
          safeSay(isIPO ? `${c.name} went public (${c.ticker}) at a ${fmtMoney(c.valuation)} valuation!` : `${c.name} closed its ${stage.next} round for ${fmtMoney(raiseAmt)}!`);
          safeRenderStats(); safeSave();
          safeNotice(isIPO ? "IPO BELL RUNG!" : `${stage.next} Closed!`, `<b>${esc(c.name)}</b> raised <b>${fmtMoney(raiseAmt)}</b>! Valuation: <b>${fmtMoney(c.valuation)}</b>.`, () => openCompany(c.id));
        },
      );
    });

    bind("sell5", () => {
      if (c.equity <= 6) return safeNotice("Minimum Stake", "You need to keep at least 1% ownership.");
      const payout = Math.round(c.valuation * 0.05);
      safeConfirm("Sell 5% Stake", `Sell 5% of ${c.name} for ${fmtMoney(payout)}?`, () => {
        c.equity = Math.max(1, +(c.equity - 5).toFixed(1));
        state.money += payout;
        c.hype = clampN(c.hype - 5); c.boardTrust = clampN(c.boardTrust - 6);
        recalcCompany(c); safeRenderStats(); safeSave(); openCapital(c);
      });
    });

    bind("buy5", () => {
      if (c.equity >= 99) return safeNotice("Full Control", "You already own ~100% of the company.");
      const buyAmt = Math.round(c.valuation * 0.05);
      if ((state.money || 0) < buyAmt) return safeNotice("Insufficient Cash", `Need ${fmtMoney(buyAmt)} in personal funds.`);
      state.money -= buyAmt;
      c.equity = Math.min(100, +(c.equity + 5).toFixed(1));
      c.boardTrust = clampN(c.boardTrust + 7); c.hype = clampN(c.hype + 4);
      recalcCompany(c); safeRenderStats(); safeSave(); openCapital(c);
    });

    bind("div", () => {
      const steps = [0, 15, 30, 50];
      c.dividendPct = steps[(steps.indexOf(c.dividendPct) + 1) % steps.length];
      safeSave(); openCapital(c);
    });

    bind("priv", () => {
      const remPct = Math.max(0, 100 - c.equity);
      const cost = Math.round(c.valuation * (remPct / 100) * 1.15);
      if ((state.money || 0) < cost) return safeNotice("Take Private", `Buying out remaining ${remPct.toFixed(1)}% shareholders costs ${fmtMoney(cost)} (15% premium).`);
      safeConfirm("Take Company Private", `Pay ${fmtMoney(cost)} to take ${c.name} 100% private?`, () => {
        state.money -= cost; c.equity = 100; c.stage = 4; c.boardTrust = 100; c.ousted = false;
        recalcCompany(c); syncTitanJob(false); safeRenderStats(); safeSave();
        safeNotice("Taken Private!", `You now own 100% of <b>${esc(c.name)}</b>.`, () => openCompany(c.id));
      });
    });
  }

  // ------------------------------------------------------------------ Feature 6: M&A Acquisition Market
  function openMA(c) {
    const list = refreshAcquisitionMarket(false);
    let html = `<div class="sec">Acquisition Targets (${yearNow()})</div>`;
    list.forEach((m) => {
      const sec = SECTOR_BY_ID[m.sector] || SECTORS[0];
      html += rowHtml(
        m.bought ? "" : `data-te-acq="${esc(m.id)}"`,
        sec.icon,
        `${esc(m.name)} ${m.bought ? `<span class="jk-te-pill">ACQUIRED</span>` : `<span class="jk-te-pill gold">${fmtMoney(m.price)}</span>`}`,
        `${esc(sec.name)} · Rev ${fmtMoney(m.rev)}/yr · +${m.rdBoost} R&amp;D`,
        m.bought ? "" : chevHtml(),
        m.bought ? "dis" : "",
      );
    });
    setScreen("M&A MARKET", () => openCompany(c.id), html);
    sList.querySelectorAll("[data-te-acq]").forEach((el) => {
      el.onclick = () => {
        const m = list.find((x) => x.id === el.dataset.teAcq);
        if (!m || m.bought) return;
        if (c.cash < m.price && (state.money || 0) < m.price) {
          return safeNotice("Insufficient Funds", `Need ${fmtMoney(m.price)} in company treasury or personal cash.`);
        }
        safeCard({
          tag: "Acquisition",
          iconSrc: E("1f91d"),
          title: `Acquire ${esc(m.name)}`,
          lead: `Price: ${fmtMoney(m.price)}. Choose integration strategy:`,
          choices: [
            ["Integrate Tech (+R&D & Rev)", () => completeAcq(c, m, "integrate"), "green"],
            ["Kill Competitor (+Share, +Heat)", () => completeAcq(c, m, "kill")],
            ["Run Independently (+Profit)", () => completeAcq(c, m, "indep"), "gray"],
          ],
          close: true,
        });
      };
    });
  }

  function completeAcq(c, m, mode) {
    if (c.cash >= m.price) c.cash -= m.price;
    else state.money -= m.price;
    m.bought = true;
    if (mode === "integrate") {
      c.rdProgress += m.rdBoost;
      c.revenue += Math.round(m.rev * 0.9);
      c.hype = clampN(c.hype + m.hypeBoost);
      checkTechUnlock(c);
    } else if (mode === "kill") {
      c.revenue += Math.round(m.rev * 1.15);
      c.heat = clampN(c.heat + m.antitrust);
      addPublicLove(-3);
    } else {
      c.revenue += Math.round(m.rev * 1.0);
      c.boardTrust = clampN(c.boardTrust + 4);
    }
    recalcCompany(c);
    safeSay(`${c.name} acquired ${m.name} for ${fmtMoney(m.price)} (${mode}).`);
    safeRenderStats(); safeSave();
    safeNotice("Deal Closed!", `<b>${esc(c.name)}</b> acquired <b>${esc(m.name)}</b>!`, () => openCompany(c.id));
  }

  // ------------------------------------------------------------------ Feature 7: PR, Lobbying, Report & Exit
  function runViralPost(c) {
    ensureDid(c);
    if (c.did.pr >= 1) return safeNotice("PR Cooldown", "You already made a major public statement this year.");
    c.did.pr++;
    safeCard({
      tag: "CEO Public Persona",
      iconSrc: E("1f4e2"),
      title: `${esc(c.name)} Spotlight`,
      lead: "Pick your viral headline moment:",
      choices: [
        ["Bold Future Promise (+Big Hype)", () => {
          const hit = chance(0.68);
          if (hit) {
            c.hype = clampN(c.hype + 14); addPlayerFame(4);
            safeNotice("Viral Sensation!", "Stock spiked on your bold vision (+14 Hype, +4 Fame)!", () => openCompany(c.id));
          } else {
            c.hype = clampN(c.hype - 9); c.heat = clampN(c.heat + 8);
            safeNotice("SEC Scrutiny", "Regulators flagged your tweet as overly optimistic (+8 Heat).", () => openCompany(c.id));
          }
          recalcCompany(c); safeSave();
        }, "green"],
        ["Wholesome Behind-the-Scenes", () => {
          c.hype = clampN(c.hype + 5); addPublicLove(6); addPlayerFame(2);
          recalcCompany(c); safeSave();
          safeNotice("Public Loved It", "Engineers and fans cheered your post (+6 Public Love).", () => openCompany(c.id));
        }],
        ["Roast a Rival CEO", () => {
          c.hype = clampN(c.hype + 10); addPlayerFame(5); addPublicLove(-4); c.heat = clampN(c.heat + 5);
          recalcCompany(c); safeSave();
          safeNotice("Internet Drama!", "Memes flooded the timeline (+10 Hype, -4 Public Love).", () => openCompany(c.id));
        }, "dark"],
      ],
      close: true,
    });
  }

  function openLobby(c) {
    ensureDid(c);
    if (c.did.lobby >= 1) return safeNotice("Lobbying", "You already met regulators this year.");
    const cost = Math.max(scaleCash(250000), Math.round(c.valuation * 0.004));
    const pull = hasPoliticalPull();
    safeConfirm(
      "Washington & Legal Lobbying",
      `Spend ${fmtMoney(cost)} on legal lobbying?${pull ? " (Political/Royal Pull Bonus active!)" : ""}`,
      () => {
        if (c.cash < cost && (state.money || 0) < cost) return safeNotice("Insufficient Funds", `Need ${fmtMoney(cost)}.`);
        if (c.cash >= cost) c.cash -= cost; else state.money -= cost;
        c.did.lobby++;
        const drop = Math.round(14 + execSkill(c, "legal") * 0.14 + (pull ? 12 : 0));
        c.heat = clampN(c.heat - drop);
        c.boardTrust = clampN(c.boardTrust + 4);
        recalcCompany(c); safeRenderStats(); safeSave();
        safeNotice("Heat Reduced", `Regulatory heat dropped by <b>${drop}</b> (now ${Math.round(c.heat)}).`, () => openCompany(c.id));
      },
    );
  }

  function openProxyFight(c) {
    const cost = Math.round(c.valuation * 0.08);
    safeConfirm("Proxy Vote Comeback", `Spend ${fmtMoney(cost)} to rally shareholders and reclaim CEO control of ${c.name}?`, () => {
      if ((state.money || 0) < cost) return safeNotice("Insufficient Cash", `Need ${fmtMoney(cost)}.`);
      state.money -= cost;
      if (chance(0.58 + (c.equity > 30 ? 0.2 : 0))) {
        c.ousted = false; c.boardTrust = 76; c.hype = clampN(c.hype + 10);
        syncTitanJob(false);
        addPlayerFame(5); safeSay(`I won the proxy fight and reclaimed ${c.name}!`);
        safeNotice("CEO Reinstated!", `You are back in charge of <b>${esc(c.name)}</b>!`, () => openCompany(c.id));
      } else {
        safeNotice("Vote Failed", "Institutional investors blocked your return this year.", () => openCompany(c.id));
      }
      safeRenderStats(); safeSave();
    });
  }

  function openSellCompany(c) {
    const payout = calcTotalEquityVal(c);
    safeCard({
      tag: "Exit / M&A",
      iconSrc: E("1f4b8"),
      title: `Sell ${esc(c.name)}`,
      lead: `Buyers offer <b>${fmtMoney(payout)}</b> for your ${c.equity.toFixed(1)}% stake:`,
      choices: [
        [`Accept (${fmtMoney(payout)})`, () => finalizeExit(c, payout, "SOLD"), "green"],
        ["Counter +15% (Risky)", () => {
          if (chance(0.48)) finalizeExit(c, Math.round(payout * 1.15), "PREMIUM EXIT");
          else safeNotice("Buyer Walked Away", "They declined your higher asking price.", () => openCompany(c.id));
        }],
        ["Keep Building", () => openCompany(c.id), "gray"],
      ],
      close: true,
    });
  }

  function finalizeExit(c, payout, reason) {
    const t = tState();
    state.money = (state.money || 0) + payout;
    t.companies = t.companies.filter((x) => x.id !== c.id);
    t.exited.push({ name: c.name, sector: c.sector, peakVal: c.valuation, payout, year: yearNow(), reason });
    syncTitanJob(false);
    addPlayerFame(8); addPublicLove(4);
    safeSay(`I sold ${c.name} for ${fmtMoney(payout)} (${reason}).`);
    safeRenderStats(); safeSave();
    safeNotice("Legendary Exit!", `<b>${fmtMoney(payout)}</b> deposited to your bank account!`, openHub);
  }

  function openReport(c) {
    let html = `<div class="sec">Financial History (${esc(c.name)})</div>`;
    c.history.slice().reverse().slice(0, 15).forEach((h) => {
      html += rowHtml("", E("1f4ca"), `Year ${h.year} · Val ${fmtMoney(h.val)}`, `Rev ${fmtMoney(h.rev)} · Profit ${fmtMoney(h.profit)} · ${esc(h.note || "")}`, "");
    });
    if (c.products.length) {
      ensureAllProducts(c);
      html += `<div class="sec">Shipped Products (${c.products.length})</div>`;
      c.products.slice().reverse().slice(0, 12).forEach((p) => {
        const sub = p.status === "discontinued"
          ? `Year ${p.year} · Sunset · Life ${fmtMoney(p.lifetimeRev)}`
          : `Year ${p.year} · Rev ${fmtMoney(p.annualRev)}/yr · Life ${fmtMoney(p.lifetimeRev)}${p.recalled ? " · Recalled" : ""}`;
        html += rowHtml(`data-te-rp="${esc(p.id)}"`, p.recalled ? E("1f4c9") : E("1f3c6"), `${esc(p.name)}${p.gen > 1 ? ` · Gen ${p.gen}` : ""} <span class="jk-te-pill ${p.score >= 80 ? "ok" : p.recalled ? "warn" : ""}">${p.score}/100</span>`, sub);
      });
    }
    setScreen("ANNUAL REPORT", () => openCompany(c.id), html, true);
    sList.querySelectorAll("[data-te-rp]").forEach((el) => {
      el.onclick = () => { safePlay("choice"); openProductDetail(c.id, el.dataset.teRp); };
    });
  }

  // ------------------------------------------------------------------ Feature 8: Secret Lab & Philanthropy
  function openSecretLab() {
    const t = tState();
    let html = `<div class="sec">Underground Secret Lab</div>`;
    LAB_PROJECTS.forEach((p) => {
      const lv = Number(t.lab.projects[p.id] || 0);
      const maxed = lv >= p.maxLv;
      const cost = maxed ? 0 : scaleCash(p.costs[lv]);
      html += rowHtml(
        maxed ? "" : `data-te-lab="${p.id}"`,
        p.icon,
        `${esc(p.name)} <span class="jk-te-pill ${maxed ? "ok" : "gold"}">LV ${lv}/${p.maxLv}</span>`,
        `${esc(p.desc)}${maxed ? " · MAXED" : ` · Next: ${fmtMoney(cost)}`}`,
        maxed ? "" : chevHtml(),
        maxed ? "dis" : "",
      );
    });
    setScreen("SECRET LAB", openHub, html);
    sList.querySelectorAll("[data-te-lab]").forEach((el) => {
      el.onclick = () => {
        const p = LAB_PROJECTS.find((x) => x.id === el.dataset.teLab);
        if (!p) return;
        const lv = Number(t.lab.projects[p.id] || 0);
        const cost = scaleCash(p.costs[lv]);
        if ((state.money || 0) < cost) return safeNotice("Insufficient Cash", `Upgrading ${p.name} requires ${fmtMoney(cost)}.`);
        safeConfirm(p.name, `Invest ${fmtMoney(cost)} to reach Level ${lv + 1}?`, () => {
          state.money -= cost;
          t.lab.projects[p.id] = lv + 1;
          if (p.id === "ai_assist" || p.id === "bci") addStat("Smarts", 8);
          if (p.id === "armor") { addStat("Health", 6); addPlayerFame(5); }
          if (p.id === "bci") addStat("Happiness", 6);
          if (p.id === "mars") addPlayerFame(8);
          t.companies.forEach(recalcCompany);
          safeSay(`My Secret Lab upgraded ${p.name} to Level ${lv + 1}!`);
          safeRenderStats(); safeSave();
          openSecretLab();
        });
      };
    });
  }

  function openFoundation() {
    const t = tState();
    const tiers = [scaleCash(1e6), scaleCash(10e6), scaleCash(100e6), scaleCash(1e9)];
    let html =
      `<div class="sec">Your Philanthropy Foundation</div>` +
      rowHtml("", E("1f381"), `Total Donated: ${fmtMoney(t.foundation.donated)}`, `${t.foundation.grants} grants issued · Reduces regulatory heat &amp; boosts Public Love`, "") +
      `<div class="sec">Issue Endowment Grant</div>`;
    tiers.forEach((amt) => {
      html += rowHtml(`data-te-don="${amt}"`, E("1f4b8"), `Donate ${fmtMoney(amt)}`, "Boost Public Love, Fame &amp; lower heat across all companies");
    });
    setScreen("PHILANTHROPY", openHub, html);
    sList.querySelectorAll("[data-te-don]").forEach((el) => {
      el.onclick = () => {
        const amt = Number(el.dataset.teDon);
        if ((state.money || 0) < amt) return safeNotice("Insufficient Cash", `You need ${fmtMoney(amt)}.`);
        state.money -= amt;
        t.foundation.donated += amt;
        t.foundation.grants++;
        const boost = amt >= scaleCash(100e6) ? 14 : amt >= scaleCash(10e6) ? 8 : 4;
        addPublicLove(boost); addPlayerFame(Math.round(boost / 2));
        t.companies.forEach((c) => { c.heat = clampN(c.heat - Math.round(boost * 0.8)); recalcCompany(c); });
        safeSay(`I donated ${fmtMoney(amt)} through my philanthropic foundation.`);
        safeRenderStats(); safeSave();
        openFoundation();
      };
    });
  }

  // ------------------------------------------------------------------ Annual Simulation & Event Card Queue (18 Events)
  const eventQueue = [];
  let eventShowing = false;
  let eventTimer = null;

  function clearEventQueue() {
    eventQueue.length = 0;
    eventShowing = false;
    if (eventTimer) {
      clearTimeout(eventTimer);
      eventTimer = null;
    }
  }

  function uiOverlayBusy() {
    try {
      const wrapEl = typeof evWrap !== "undefined" && evWrap ? evWrap : document.getElementById("evWrap");
      if (wrapEl && wrapEl.classList && wrapEl.classList.contains("open")) return true;
      if (typeof document.querySelector === "function" && document.querySelector(".notice-wrap")) return true;
    } catch {}
    return false;
  }

  function pumpEventQueue(delayMs = 300, waitStart = 0) {
    if (!active || !hasState() || state.dead) return clearEventQueue();
    if (eventShowing || !eventQueue.length) return;
    if (eventTimer) {
      clearTimeout(eventTimer);
      eventTimer = null;
    }
    const started = waitStart || Date.now();
    eventTimer = setTimeout(() => {
      eventTimer = null;
      if (!active || !hasState() || state.dead) return clearEventQueue();
      if (eventShowing || !eventQueue.length) return;
      if (uiOverlayBusy() && Date.now() - started < 60000) {
        return pumpEventQueue(350, started);
      }
      const nextItem = eventQueue.shift();
      if (!nextItem) return;
      eventShowing = true;
      showQueuedEvent(nextItem);
    }, delayMs);
  }

  function showQueuedEvent(item) {
    let advanced = false;
    const finishCard = (waitMs = 350) => {
      if (advanced) return;
      advanced = true;
      eventShowing = false;
      recalcCompany(item.co);
      syncTitanJob(false);
      safeRenderStats();
      safeSave();
      if (eventQueue.length) pumpEventQueue(waitMs);
    };

    const raw = item.build(item.co, finishCard);
    if (!raw || !Array.isArray(raw.choices) || !raw.choices.length) {
      return finishCard(150);
    }

    const wrappedChoices = raw.choices.map(([label, fn, style]) => [
      label,
      () => {
        let deferred = false;
        const holdForNotice = () => { deferred = true; };
        try {
          if (typeof fn === "function") fn(holdForNotice);
        } catch (err) {
          console.warn("[titan-empire] event choice error", err);
        }
        if (!deferred) finishCard(350);
      },
      style,
    ]);

    safeCard({
      tag: raw.tag,
      iconSrc: raw.iconSrc,
      title: raw.title,
      lead: raw.lead,
      rows: raw.rows || [
        ["Company", esc(item.co.name)],
        ["Valuation", fmtMoney(item.co.valuation)],
        ["Treasury", fmtMoney(item.co.cash)],
      ],
      choices: wrappedChoices,
      surprise: wrappedChoices.length > 1,
      close: () => finishCard(250),
    });
  }

  const coSpend = (c, amt) => {
    const pay = Math.max(0, Math.round(amt));
    if (c.cash >= pay) { c.cash -= pay; return "company"; }
    state.money = Math.max(0, (state.money || 0) - pay);
    return "personal";
  };

  const EVENT_POOL = [
    // --- 12 Corporate & CEO Events ---
    {
      id: "antitrust_hearing",
      when: () => true,
      build: (c, done) => ({
        tag: isOldEraNow() ? "Senate Inquiry" : "Congress Hearing",
        iconSrc: E("1f3db-fe0f"),
        title: "Antitrust Subpoena",
        lead: `Lawmakers summoned <b>${esc(c.name)}</b> to testify over market dominance and pricing power.`,
        rows: [
          ["Company", esc(c.name)],
          ["Regulatory Heat", `${Math.round(c.heat)} / 100`],
          ["Defense Fee", fmtMoney(Math.round(c.revenue * 0.05))],
        ],
        choices: [
          ["Hire Elite Defense Team", (hold) => {
            hold();
            const fee = Math.round(c.revenue * 0.05);
            coSpend(c, fee);
            c.heat = clampN(c.heat - 20);
            c.boardTrust = clampN(c.boardTrust + 4);
            safeSay(`My legal team settled ${c.name}'s antitrust inquiry for ${fmtMoney(fee)}.`);
            safeNotice("Hearing Cleared", `Settled cleanly for <b>${fmtMoney(fee)}</b> (-20 Heat, +4 Board Trust).`, () => done(350));
          }, "green"],
          ["Defy Lawmakers Live", (hold) => {
            hold();
            c.hype = clampN(c.hype + 14);
            c.heat = clampN(c.heat + 12);
            addPlayerFame(5);
            addPublicLove(2);
            safeSay(`I fired back at lawmakers during ${c.name}'s hearing and went viral.`);
            safeNotice("Headline Storm", "Fans cheered your bold defiance (+14 Hype, +5 Fame, +12 Heat).", () => done(350));
          }, "dark"],
          ["Blame Competitors", (hold) => {
            hold();
            const ok = chance(0.55 + execSkill(c, "legal") * 0.002);
            c.heat = clampN(c.heat + (ok ? -10 : 9));
            c.boardTrust = clampN(c.boardTrust + (ok ? 3 : -4));
            safeNotice(ok ? "Deflection Worked" : "Backfired", ok ? "Inspectors shifted focus onto rivals (-10 Heat)." : "The committee was unimpressed (+9 Heat).", () => done(350));
          }, "gray"],
        ],
      }),
    },
    {
      id: "swf_invest",
      when: () => true,
      build: (c, done) => {
        const offer = Math.round(c.valuation * 0.1);
        return {
          tag: "Mega Investment",
          iconSrc: E("1f4b0"),
          title: "Sovereign Wealth Fund Offer",
          lead: `A global wealth fund wants to inject <b>${fmtMoney(offer)}</b> into <b>${esc(c.name)}</b> for 4% equity.`,
          rows: [
            ["Offer Cash", fmtMoney(offer)],
            ["Equity Asked", "4.0%"],
            ["Your Stake", `${c.equity.toFixed(1)}%`],
          ],
          choices: [
            ["Accept Capital", (hold) => {
              hold();
              c.cash += offer;
              c.equity = Math.max(5, +(c.equity * 0.96).toFixed(1));
              c.hype = clampN(c.hype + 9);
              c.boardTrust = clampN(c.boardTrust + 5);
              safeSay(`${c.name} accepted ${fmtMoney(offer)} from a sovereign wealth fund.`);
              safeNotice("Capital Wired!", `<b>${fmtMoney(offer)}</b> added to ${esc(c.name)}'s treasury (+9 Hype).`, () => done(350));
            }, "green"],
            ["Counter for 2% Equity", (hold) => {
              hold();
              if (chance(0.45 + execSkill(c, "cfo") * 0.0025)) {
                c.cash += offer;
                c.equity = Math.max(5, +(c.equity * 0.98).toFixed(1));
                c.hype = clampN(c.hype + 12);
                safeNotice("Master Negotiator!", `They agreed to only 2% equity for <b>${fmtMoney(offer)}</b>!`, () => done(350));
              } else {
                safeNotice("Offer Withdrawn", "The fund walked away from your aggressive counteroffer.", () => done(350));
              }
            }, "gold"],
            ["Decline Offer", (hold) => {
              hold();
              c.boardTrust = clampN(c.boardTrust + 2);
              safeNotice("Stay Independent", "You kept full control of your equity.", () => done(350));
            }, "gray"],
          ],
        };
      },
    },
    {
      id: "talent_poach",
      when: () => true,
      build: (c, done) => {
        const bonus = Math.round(c.revenue * 0.04);
        return {
          tag: "Talent Poaching",
          iconSrc: E("1f525"),
          title: "Rival Targets Your Engineers",
          lead: `A deep-pocketed competitor is offering double pay to <b>${esc(c.name)}</b>'s core R&amp;D team!`,
          rows: [
            ["Company", esc(c.name)],
            ["Retention Cost", fmtMoney(bonus)],
            ["R&D Progress", `${Math.round(c.rdProgress)} pts`],
          ],
          choices: [
            ["Match Offers + Stock Grants", (hold) => {
              hold();
              coSpend(c, bonus);
              c.rdProgress += 14;
              c.boardTrust = clampN(c.boardTrust + 6);
              safeNotice("Team Retained!", `Top engineers stayed and momentum jumped (+14 R&amp;D).`, () => done(350));
            }, "green"],
            ["Promote Internal Leads", (hold) => {
              hold();
              c.rdProgress += 6;
              c.hype = clampN(c.hype + 3);
              safeNotice("Fresh Leadership", "Rising stars stepped up into key engineering roles (+6 R&amp;D).", () => done(350));
            }],
            ["Let Them Leave", (hold) => {
              hold();
              c.hype = clampN(c.hype - 6);
              c.rdProgress = Math.max(0, c.rdProgress - 12);
              safeNotice("Brain Drain", "Key architects departed for a rival (-6 Hype, -12 R&amp;D).", () => done(350));
            }, "gray"],
          ],
        };
      },
    },
    {
      id: "innovator_cover",
      when: () => true,
      build: (c, done) => ({
        tag: "Tech Press",
        iconSrc: E("1f3c6"),
        title: "Innovator of the Year!",
        lead: `A major business magazine put you on the cover for <b>${esc(c.name)}</b>'s breakthroughs!`,
        choices: [
          ["Thank Your Team Humbly", (hold) => {
            hold();
            c.hype = clampN(c.hype + 10);
            addPublicLove(8);
            addPlayerFame(6);
            safeSay(`I was named Innovator of the Year for leading ${c.name}.`);
            safeNotice("Cover Hit!", "Readers loved your leadership (+10 Hype, +8 Public Love, +6 Fame).", () => done(350));
          }, "green"],
          ["Tease Next Big Product", (hold) => {
            hold();
            c.hype = clampN(c.hype + 16);
            c.revenue = Math.round(c.revenue * 1.05);
            addPlayerFame(8);
            safeNotice("Pre-Order Frenzy!", "Analysts raised price targets immediately (+16 Hype, +5% Rev).", () => done(350));
          }, "gold"],
        ],
      }),
    },
    {
      id: "supply_crunch",
      when: () => true,
      build: (c, done) => {
        const fee = Math.round(c.revenue * 0.045);
        return {
          tag: "Supply Crisis",
          iconSrc: E("2699-fe0f"),
          title: "Global Bottleneck Hits",
          lead: `Port delays and component shortages threaten <b>${esc(c.name)}</b>'s delivery schedule this year.`,
          rows: [
            ["Company", esc(c.name)],
            ["Expedite Cost", fmtMoney(fee)],
            ["Est. Revenue", fmtMoney(c.revenue)],
          ],
          choices: [
            ["Charter Air Freight", (hold) => {
              hold();
              coSpend(c, fee);
              c.hype = clampN(c.hype + 6);
              c.boardTrust = clampN(c.boardTrust + 5);
              safeNotice("Deliveries Saved", `Customers got orders on time (-${fmtMoney(fee)}, +6 Hype).`, () => done(350));
            }, "green"],
            ["Localize Suppliers", (hold) => {
              hold();
              coSpend(c, Math.round(fee * 0.6));
              c.rdProgress += 8;
              c.revenue = Math.round(c.revenue * 0.96);
              safeNotice("Resilient Shift", "Minor delay now, stronger supply chain long-term (+8 R&amp;D).", () => done(350));
            }],
            ["Absorb Shipping Delays", (hold) => {
              hold();
              c.revenue = Math.round(c.revenue * 0.91);
              c.hype = clampN(c.hype - 9);
              safeNotice("Backorder Anger", "Delayed shipments frustrated buyers (-9% Rev, -9 Hype).", () => done(350));
            }, "gray"],
          ],
        };
      },
    },
    {
      id: "cyber_breach",
      when: () => true,
      build: (c, done) => {
        const cost = Math.round(c.revenue * 0.035);
        return {
          tag: "Security Alert",
          iconSrc: E("1f6e1-fe0f"),
          title: "Major Cyberattack!",
          lead: `Hackers breached <b>${esc(c.name)}</b>'s internal servers and are demanding a steep payout!`,
          rows: [
            ["Company", esc(c.name)],
            ["Patch & Audit", fmtMoney(cost)],
            ["Heat", `${Math.round(c.heat)} / 100`],
          ],
          choices: [
            ["Full Transparency & Patch", (hold) => {
              hold();
              coSpend(c, cost);
              c.heat = clampN(c.heat + 3);
              c.boardTrust = clampN(c.boardTrust + 5);
              addPublicLove(4);
              safeNotice("Integrity Praised", `Swift disclosure earned user trust (-${fmtMoney(cost)}, +4 Public Love).`, () => done(350));
            }, "green"],
            ["Pay Quiet Bug Bounty", (hold) => {
              hold();
              coSpend(c, Math.round(cost * 1.4));
              c.heat = clampN(c.heat - 3);
              const leaked = chance(0.32);
              if (leaked) c.heat = clampN(c.heat + 15);
              safeNotice(leaked ? "Cover-Up Leaked!" : "Kept Quiet", leaked ? "Press exposed the quiet payout (+15 Heat)!" : "Data was scrubbed with no public fallout.", () => done(350));
            }, "dark"],
            ["Refuse & Recover Slowly", (hold) => {
              hold();
              c.hype = clampN(c.hype - 11);
              c.heat = clampN(c.heat + 9);
              c.revenue = Math.round(c.revenue * 0.94);
              safeNotice("Outage Fallout", "Downtime rattled enterprise clients (-11 Hype, -6% Rev).", () => done(350));
            }, "tred"],
          ],
        };
      },
    },
    {
      id: "whistleblower",
      when: () => true,
      build: (c, done) => ({
        tag: "Internal Crisis",
        iconSrc: E("2696-fe0f"),
        title: "Ex-Exec Whistleblower",
        lead: `A former VP at <b>${esc(c.name)}</b> leaked internal memos criticizing aggressive growth targets.`,
        choices: [
          ["Launch Independent Audit", (hold) => {
            hold();
            coSpend(c, Math.round(c.revenue * 0.03));
            c.heat = clampN(c.heat - 10);
            c.boardTrust = clampN(c.boardTrust + 6);
            addPublicLove(5);
            safeNotice("Clean Bill of Health", "Audit reassured investors and regulators (-10 Heat, +6 Board).", () => done(350));
          }, "green"],
          ["Sue Over NDA Violation", (hold) => {
            hold();
            c.heat = clampN(c.heat + 10);
            c.hype = clampN(c.hype - 4);
            addPublicLove(-5);
            safeNotice("Harsh Crackdown", "Critics called the lawsuit intimidation (+10 Heat, -5 Love).", () => done(350));
          }, "dark"],
          ["Promise Cultural Reform", (hold) => {
            hold();
            c.hype = clampN(c.hype + 4);
            c.boardTrust = clampN(c.boardTrust + 2);
            safeNotice("Damage Contained", "The story cooled after your town-hall apology.", () => done(350));
          }, "gray"],
        ],
      }),
    },
    {
      id: "activist_investor",
      when: (c) => c.stage >= 2 || c.equity < 88,
      build: (c, done) => ({
        tag: "Boardroom Drama",
        iconSrc: E("1f4ca"),
        title: "Activist Investor Attack",
        lead: `An aggressive hedge fund bought shares in <b>${esc(c.name)}</b> and is demanding immediate cost cuts!`,
        rows: [
          ["Your Equity", `${c.equity.toFixed(1)}%`],
          ["Board Trust", `${Math.round(c.boardTrust)} / 100`],
          ["Valuation", fmtMoney(c.valuation)],
        ],
        choices: [
          ["Cut Burn & Boost Profit", (hold) => {
            hold();
            c.cash += Math.round(c.revenue * 0.07);
            c.boardTrust = clampN(c.boardTrust + 10);
            c.rdProgress = Math.max(0, c.rdProgress - 10);
            safeNotice("Wall Street Cheered", "Higher margins pleased the board (+10 Board, -10 R&amp;D).", () => done(350));
          }, "green"],
          ["Fight Them Publicly", (hold) => {
            hold();
            const win = chance(0.5 + (c.equity >= 50 ? 0.25 : 0) + execSkill(c, "cfo") * 0.002);
            c.hype = clampN(c.hype + (win ? 11 : -8));
            c.boardTrust = clampN(c.boardTrust + (win ? 8 : -10));
            safeNotice(win ? "Activist Crushed!" : "Bruising Fight", win ? "Shareholders backed your long-term vision!" : "The hedge fund shook investor confidence (-10 Board).", () => done(350));
          }, "dark"],
          ["Promise Special Dividend", (hold) => {
            hold();
            if (c.stage >= 5 && c.dividendPct < 15) c.dividendPct = 15;
            c.boardTrust = clampN(c.boardTrust + 6);
            c.cash = Math.max(0, c.cash - Math.round(c.revenue * 0.03));
            safeNotice("Truce Signed", "Shareholders accepted higher returns (+6 Board).", () => done(350));
          }, "gold"],
        ],
      }),
    },
    {
      id: "viral_meme",
      when: () => true,
      build: (c, done) => ({
        tag: isOldEraNow() ? "Public Spotlight" : "Internet Frenzy",
        iconSrc: E("1f4e2"),
        title: isOldEraNow() ? "Headline Quote Goes Wild" : "Viral CEO Moment",
        lead: `A candid clip of you talking about <b>${esc(c.name)}</b> exploded across the news overnight!`,
        choices: [
          ["Lean Into the Hype", (hold) => {
            hold();
            const hit = chance(0.7);
            c.hype = clampN(c.hype + (hit ? 14 : -7));
            addPlayerFame(hit ? 6 : 3);
            addPublicLove(hit ? 4 : -4);
            safeNotice(hit ? "Pop-Culture Icon!" : "Cringe Backlash", hit ? "Merch and sign-ups surged (+14 Hype, +6 Fame)." : "The joke fell flat (-7 Hype, -4 Public Love).", () => done(350));
          }, "green"],
          ["Turn Attention to Charity", (hold) => {
            hold();
            const gift = Math.min(Math.round(c.cash * 0.03), scaleCash(2e6));
            if (gift > 0) c.cash -= gift;
            addPublicLove(10);
            c.heat = clampN(c.heat - 8);
            safeNotice("Golden PR", "Your generosity dominated headlines (+10 Public Love, -8 Heat).", () => done(350));
          }, "gold"],
          ["Ignore & Keep Building", (hold) => {
            hold();
            c.rdProgress += 6;
            safeNotice("Laser Focused", "No distractions — engineering stayed on track (+6 R&amp;D).", () => done(350));
          }, "gray"],
        ],
      }),
    },
    {
      id: "strike_threat",
      when: () => true,
      build: (c, done) => {
        const raiseCost = Math.round(c.revenue * 0.04);
        return {
          tag: "Workforce Unrest",
          iconSrc: E("1f4bc"),
          title: "Walkout Threat!",
          lead: `Operations staff at <b>${esc(c.name)}</b> are threatening to strike over pay and long hours.`,
          rows: [
            ["Company", esc(c.name)],
            ["Wage Package", fmtMoney(raiseCost)],
            ["Public Impact", "High"],
          ],
          choices: [
            ["Approve Raise & Benefits", (hold) => {
              hold();
              coSpend(c, raiseCost);
              addPublicLove(8);
              c.boardTrust = clampN(c.boardTrust + 4);
              c.heat = clampN(c.heat - 5);
              safeNotice("Deal Celebrated", `Morale soared and hiring boomed (+8 Public Love, -5 Heat).`, () => done(350));
            }, "green"],
            ["Accelerate Automation", (hold) => {
              hold();
              c.rdProgress += 12;
              c.heat = clampN(c.heat + 9);
              addPublicLove(-6);
              safeNotice("Bot Push", "Efficiency rose, though critics blasted the move (+12 R&amp;D, -6 Love).", () => done(350));
            }, "dark"],
            ["Negotiate Compromise", (hold) => {
              hold();
              coSpend(c, Math.round(raiseCost * 0.5));
              addPublicLove(3);
              safeNotice("Strike Averted", "Operations resumed smoothly with partial bonuses.", () => done(350));
            }, "gray"],
          ],
        };
      },
    },
    {
      id: "patent_war",
      when: () => true,
      build: (c, done) => ({
        tag: "IP Battle",
        iconSrc: E("1f52c"),
        title: "Rival Copies Your Tech!",
        lead: `A competitor launched a blatant clone of <b>${esc(c.name)}</b>'s core technology.`,
        choices: [
          ["Sue for Damages", (hold) => {
            hold();
            const win = chance(0.58 + execSkill(c, "legal") * 0.0025);
            if (win) {
              const award = Math.round(c.revenue * 0.14);
              c.cash += award;
              c.hype = clampN(c.hype + 8);
              safeNotice("Victory in Court!", `Won <b>${fmtMoney(award)}</b> in patent damages (+8 Hype)!`, () => done(350));
            } else {
              const fee = Math.round(c.revenue * 0.03);
              coSpend(c, fee);
              safeNotice("Case Dismissed", `Lost legal fees (-${fmtMoney(fee)}) with no injunction.`, () => done(350));
            }
          }, "green"],
          ["Cross-License Deal", (hold) => {
            hold();
            const royalty = Math.round(c.revenue * 0.06);
            c.cash += royalty;
            c.rdProgress += 10;
            safeNotice("Win-Win Royalty", `Collected <b>${fmtMoney(royalty)}</b> and shared patents (+10 R&amp;D).`, () => done(350));
          }, "gold"],
          ["Out-Innovate Them", (hold) => {
            hold();
            c.rdProgress += 16;
            c.hype = clampN(c.hype + 5);
            safeNotice("Faster Roadmap", "Engineers pushed hard to leave the clone obsolete (+16 R&amp;D).", () => done(350));
          }, "gray"],
        ],
      }),
    },
    {
      id: "recession_shock",
      when: () => true,
      build: (c, done) => ({
        tag: "Macro Economy",
        iconSrc: E("1f4c9"),
        title: "Market Downturn!",
        lead: `Higher interest rates cooled spending across the market. How should <b>${esc(c.name)}</b> respond?`,
        rows: [
          ["Company", esc(c.name)],
          ["Treasury", fmtMoney(c.cash)],
          ["Revenue", fmtMoney(c.revenue)],
        ],
        choices: [
          ["Double Down on R&D", (hold) => {
            hold();
            c.revenue = Math.round(c.revenue * 0.94);
            c.rdProgress += 22;
            c.hype = clampN(c.hype + 6);
            safeNotice("Bold Bet", "Short-term dip, huge lead coming out of the slump (+22 R&amp;D).", () => done(350));
          }, "green"],
          ["Freeze Hiring & Cut Burn", (hold) => {
            hold();
            c.cash += Math.round(c.revenue * 0.08);
            c.boardTrust = clampN(c.boardTrust + 7);
            addPublicLove(-3);
            safeNotice("Disciplined Move", "Fortress balance sheet impressed investors (+7 Board).", () => done(350));
          }],
          ["Cut Prices to Grab Share", (hold) => {
            hold();
            c.revenue = Math.round(c.revenue * 1.12);
            c.hype = clampN(c.hype + 8);
            c.cash = Math.max(0, c.cash - Math.round(c.revenue * 0.04));
            safeNotice("Market Share Surge", "Rivals buckled under your price war (+12% Rev, +8 Hype).", () => done(350));
          }, "gold"],
        ],
      }),
    },

    // --- 6 Sector-Specific Signature Events ---
    {
      id: "sec_aerospace",
      when: (c) => c.sector === "aerospace",
      build: (c, done) => ({
        tag: "Aerospace Crisis",
        iconSrc: E("1f680"),
        title: "Emergency Orbital Rescue",
        lead: `A stranded crewed capsule needs an emergency resupply launch from <b>${esc(c.name)}</b> within 48 hours!`,
        choices: [
          ["Launch Rescue Free (Hero PR)", (hold) => {
            hold();
            coSpend(c, Math.round(c.revenue * 0.04));
            c.hype = clampN(c.hype + 18);
            addPlayerFame(10);
            addPublicLove(14);
            c.heat = clampN(c.heat - 10);
            safeSay(`${c.name} flew a daring orbital rescue mission and saved the crew!`);
            safeNotice("Global Heroes!", "World leaders praised you (+18 Hype, +14 Love, +10 Fame, -10 Heat)!", () => done(350));
          }, "green"],
          ["Charge Priority Gov Rate", (hold) => {
            hold();
            const fee = Math.round(c.revenue * 0.16);
            c.cash += fee;
            c.revenue = Math.round(c.revenue * 1.07);
            safeNotice("Lucrative Mission", `Rescue succeeded and netted <b>${fmtMoney(fee)}</b>!`, () => done(350));
          }, "gold"],
        ],
      }),
    },
    {
      id: "sec_ev",
      when: (c) => c.sector === "ev",
      build: (c, done) => ({
        tag: "EV & Robotics",
        iconSrc: E("26a1"),
        title: "Battery Firmware Glitch",
        lead: `Owners reported rare charging stalls across <b>${esc(c.name)}</b>'s latest flagship fleet.`,
        choices: [
          ["Over-the-Air Fix + Free Check", (hold) => {
            hold();
            coSpend(c, Math.round(c.revenue * 0.03));
            c.hype = clampN(c.hype + 6);
            addPublicLove(6);
            safeNotice("Smooth Recovery", "Drivers praised the instant software patch (+6 Hype, +6 Love).", () => done(350));
          }, "green"],
          ["Full Hardware Swap", (hold) => {
            hold();
            coSpend(c, Math.round(c.revenue * 0.06));
            c.boardTrust = clampN(c.boardTrust + 5);
            c.heat = clampN(c.heat - 8);
            safeNotice("Zero Compromises", "Safety regulators applauded your proactive recall (-8 Heat).", () => done(350));
          }],
          ["Downplay Reports", (hold) => {
            hold();
            c.heat = clampN(c.heat + 14);
            c.hype = clampN(c.hype - 10);
            safeNotice("Viral Backlash", "Owners posted stall videos everywhere (+14 Heat, -10 Hype).", () => done(350));
          }, "tred"],
        ],
      }),
    },
    {
      id: "sec_social",
      when: (c) => c.sector === "social",
      build: (c, done) => ({
        tag: "Platform War",
        iconSrc: E("1f4f1"),
        title: "Moderation Showdown",
        lead: `Advertisers are threatening a boycott unless <b>${esc(c.name)}</b> overhauls feed moderation.`,
        choices: [
          ["Tighten Safety Filters", (hold) => {
            hold();
            c.revenue = Math.round(c.revenue * 1.09);
            c.heat = clampN(c.heat - 12);
            c.hype = clampN(c.hype - 3);
            safeNotice("Advertisers Returned", "Blue-chip ad budgets surged (+9% Rev, -12 Heat).", () => done(350));
          }, "green"],
          ["Launch Creator Fund", (hold) => {
            hold();
            coSpend(c, Math.round(c.revenue * 0.04));
            c.metric = Math.round(c.metric * 1.18);
            c.hype = clampN(c.hype + 11);
            safeNotice("Creator Boom!", `Active users jumped to <b>${fmtUsers(c.metric)}</b> (+11 Hype)!`, () => done(350));
          }, "gold"],
          ["Stand Firm on Open Feed", (hold) => {
            hold();
            c.metric = Math.round(c.metric * 1.12);
            c.heat = clampN(c.heat + 10);
            addPlayerFame(4);
            safeNotice("Divided Response", "Engagement spiked while regulators warned you (+10 Heat).", () => done(350));
          }, "dark"],
        ],
      }),
    },
    {
      id: "sec_cloud_ai",
      when: (c) => c.sector === "cloud_ai",
      build: (c, done) => ({
        tag: "Frontier AI",
        iconSrc: E("1f916"),
        title: "Model Capability Leap!",
        lead: `<b>${esc(c.name)}</b>'s internal lab trained a surprise model far ahead of expectations — with weird edge behaviors.`,
        choices: [
          ["Safety Audit Before Launch", (hold) => {
            hold();
            c.rdProgress += 15;
            c.heat = clampN(c.heat - 10);
            c.boardTrust = clampN(c.boardTrust + 6);
            safeNotice("Responsible Lead", "Enterprise buyers signed massive contracts (-10 Heat, +15 R&amp;D).", () => done(350));
          }, "green"],
          ["Ship Immediately for Lead", (hold) => {
            hold();
            c.revenue = Math.round(c.revenue * 1.18);
            c.hype = clampN(c.hype + 15);
            c.heat = clampN(c.heat + 14);
            addPlayerFame(6);
            safeNotice("Global Craze!", "Sign-ups broke every record (+18% Rev, +15 Hype, +14 Heat)!", () => done(350));
          }, "gold"],
          ["Open-Source the Weights", (hold) => {
            hold();
            addPublicLove(12);
            c.rdProgress += 20;
            c.revenue = Math.round(c.revenue * 1.04);
            safeNotice("Developer Hero!", "The entire tech community rallied around your platform (+20 R&amp;D).", () => done(350));
          }, "dark"],
        ],
      }),
    },
    {
      id: "sec_biotech",
      when: (c) => c.sector === "biotech",
      build: (c, done) => ({
        tag: "Global Health",
        iconSrc: E("1f9ec"),
        title: "Breakthrough Drug Pricing",
        lead: `<b>${esc(c.name)}</b>'s top therapy just gained international demand. How will you price it?`,
        choices: [
          ["Tiered Affordable Pricing", (hold) => {
            hold();
            c.revenue = Math.round(c.revenue * 1.07);
            addPublicLove(15);
            c.heat = clampN(c.heat - 12);
            addPlayerFame(6);
            safeNotice("Global Acclaim!", "Millions got access and governments hailed you (+15 Love, -12 Heat).", () => done(350));
          }, "green"],
          ["Premium Patent Pricing", (hold) => {
            hold();
            const bonus = Math.round(c.revenue * 0.18);
            c.cash += bonus;
            c.heat = clampN(c.heat + 14);
            addPublicLove(-8);
            safeNotice("Massive Margins", `Added <b>${fmtMoney(bonus)}</b> profit (+14 Heat, -8 Love).`, () => done(350));
          }, "gold"],
          ["License to Global Partners", (hold) => {
            hold();
            c.cash += Math.round(c.revenue * 0.11);
            c.boardTrust = clampN(c.boardTrust + 7);
            safeNotice("Scale Worldwide", "Royalties rolled in from every continent (+7 Board).", () => done(350));
          }],
        ],
      }),
    },
    {
      id: "sec_hardware",
      when: (c) => c.sector === "hardware",
      build: (c, done) => ({
        tag: "Supply Leak",
        iconSrc: E("1f4bb"),
        title: "Prototype Leaked Online!",
        lead: `Blurry factory photos of <b>${esc(c.name)}</b>'s next-gen device hit every tech blog overnight.`,
        choices: [
          ["Drop Slick Official Teaser", (hold) => {
            hold();
            c.hype = clampN(c.hype + 14);
            addPlayerFame(4);
            safeNotice("Owned the Cycle!", "Your teaser turned leaks into record pre-order buzz (+14 Hype).", () => done(350));
          }, "green"],
          ["Crack Down on Leakers", (hold) => {
            hold();
            c.boardTrust = clampN(c.boardTrust + 6);
            c.heat = clampN(c.heat + 4);
            safeNotice("Tight Security", "Supply partners tightened NDA enforcement (+6 Board).", () => done(350));
          }, "dark"],
          ["Fast-Track Release", (hold) => {
            hold();
            c.revenue = Math.round(c.revenue * 1.13);
            c.cash = Math.max(0, c.cash - Math.round(c.revenue * 0.04));
            safeNotice("Surprise Drop!", "Buyers rushed stores weeks ahead of schedule (+13% Rev).", () => done(350));
          }, "gold"],
        ],
      }),
    },
  ];

  function pickAnnualEvents(t, activeCos) {
    if (!activeCos.length) return [];
    const targetCount = activeCos.length >= 2 || chance(0.35) ? 3 : 2;
    const recent = new Set(Array.isArray(t.lastEventIds) ? t.lastEventIds : []);
    const pickedIds = new Set();
    const out = [];

    for (let i = 0; i < targetCount; i++) {
      const co = activeCos[i % activeCos.length];
      const eligible = EVENT_POOL.filter((ev) => !pickedIds.has(ev.id) && ev.when(co));
      const fresh = eligible.filter((ev) => !recent.has(ev.id));
      const sectorFav = (fresh.length ? fresh : eligible).filter((ev) => ev.id.startsWith("sec_"));
      const choicePool = i === 0 && sectorFav.length && chance(0.65)
        ? sectorFav
        : (fresh.length ? fresh : eligible);
      if (!choicePool.length) break;
      const chosen = pick(choicePool);
      pickedIds.add(chosen.id);
      out.push({ id: chosen.id, co, build: chosen.build });
    }

    t.lastEventIds = [...pickedIds, ...Array.from(recent)].slice(0, 6);
    return out;
  }

  function triggerAnnualEvents(forceCount) {
    if (!active || !hasState() || state.dead) return 0;
    const t = tState();
    const activeCos = activeTitanCompanies();
    if (!t || !activeCos.length) return 0;
    let items = pickAnnualEvents(t, activeCos);
    if (Number.isFinite(forceCount) && forceCount > 0 && items.length > forceCount) {
      items = items.slice(0, forceCount);
    }
    items.forEach((it) => eventQueue.push(it));
    pumpEventQueue(250);
    return items.length;
  }

  function onAgeUpTick() {
    if (!active || !hasState() || state.dead) return;
    const t = tState();
    if (!t || !t.companies.length || t.lastAge === state.age) return;
    t.lastAge = state.age;
    refreshAcquisitionMarket(true);

    t.companies.forEach((c) => {
      if (c.ousted) return;
      const prodMomentum = tickCompanyProducts(c);
      const growth = 1.04 + (c.hype - 50) * 0.004 + (execSkill(c, "coo") - 50) * 0.0018 + prodMomentum + (chance(0.18) ? 0.14 : rint(-6, 9) / 100);
      c.revenue = Math.max(scaleCash(150000), Math.round(c.revenue * Math.max(0.72, Math.min(1.55, growth))));
      const execPay = Object.values(c.execs || {}).reduce((s, e) => s + (Number(e.salary) || 0), 0);
      const grossProfit = Math.round(c.revenue * c.effectiveMargin);
      const rdSpend = Math.round(c.revenue * (c.rdBudgetPct / 100));
      const netProfit = grossProfit - execPay - Math.round(rdSpend * 0.45);
      c.lastProfit = netProfit;
      c.cash += netProfit;

      // Dividend payout to CEO
      if (c.stage >= 5 && c.dividendPct > 0 && netProfit > 0) {
        const div = Math.round(netProfit * (c.dividendPct / 100) * (c.equity / 100));
        if (div > 0) { state.money += div; c.cash -= div; }
      }

      // R&D progress
      const rdPts = (c.rdBudgetPct * 1.15) + (execSkill(c, "cto") * 0.25) + labBonus("ai_assist") * 8 + labBonus("bci") * 6;
      c.rdProgress += rdPts;
      checkTechUnlock(c);

      // Metric drift
      if (c.sector === "social") c.metric = Math.round(c.metric * Math.max(0.9, Math.min(1.45, growth)));

      // Heat & board trust drift
      const legalShield = execSkill(c, "legal") * 0.08 + labBonus("ai_assist") * 2;
      c.heat = clampN(c.heat - Math.max(0, legalShield - 3));
      c.boardTrust = clampN(c.boardTrust + (netProfit > 0 ? 3 : -8) + (c.hype > 65 ? 2 : 0));

      recalcCompany(c);
      c.history.push({ year: yearNow(), rev: c.revenue, profit: netProfit, val: c.valuation, note: netProfit >= 0 ? "Profitable year" : "Heavy R&D burn" });
      if (c.history.length > 40) c.history.shift();

      // Boardroom coup check if public & <50% equity & low trust
      if (c.stage >= 5 && c.equity < 50 && c.boardTrust < 25 && chance(0.55)) {
        c.ousted = true; t.oustedCount++;
        safeSay(`The board voted to oust me as CEO of ${c.name}!`);
        safeNotice("BOARDROOM COUP!", `With only ${c.equity.toFixed(1)}% equity and low trust, the board removed you as CEO of <b>${esc(c.name)}</b>! Fight back via Proxy Vote or start a rival!`);
      }
    });

    // Unlock Secret Lab automatically when wealthy
    if (!t.lab.unlocked && ((state.money || 0) >= scaleCash(25e6) || t.companies.some((c) => c.valuation >= scaleCash(100e6)))) {
      t.lab.unlocked = true;
      safeNotice("Secret Lab Unlocked!", "Your empire wealth unlocked an underground <b>Secret Lab</b> inside Titan Empire!");
    }

    // Sync CEO job (handles boardroom coups, pay, board trust perf, and tenure)
    syncTitanJob(false);

    // Queue 2-3 annual BitLife event cards for active companies
    triggerAnnualEvents();
    safeRenderStats();
    safeSave();
  }

  // ------------------------------------------------------------------ Hooks & Lifecycle (Safe on / off)
  let active = false;
  let bootTimer = null;
  let origOpenBiz = null, wrapOpenBiz = null;
  let origOpenSpec = null, wrapOpenSpec = null;
  let origHireJob = null, wrapHireJob = null;
  let origOpenOcc = null, wrapOpenOcc = null;
  let origOpenJobScreen = null, wrapOpenJobScreen = null;
  let origRenderJobLine = null, wrapRenderJobLine = null;
  let origOpenProfile = null, wrapOpenProfile = null;
  let origCareersObj = null, origCareersList = null, wrapCareersList = null;
  let origCareersCanStart = null, wrapCareersCanStart = null;
  let ageBtnEl = null, ageHandler = null;

  function injectBusinessRow() {
    if (!active || !hasState() || state.dead || typeof sList === "undefined" || !sList) return;
    if (sList.querySelector('[data-jk-titan="entry"]')) return;
    const t = tState();
    const sub = t.companies.length
      ? `${t.companies.length} active · Equity ${fmtMoney(playerTitanWorth())} · Tech, Space, EV, AI &amp; Biotech`
      : "Build conglomerates in aerospace, energy, media, cloud, biotech &amp; hardware";
    const html =
      `<div class="sec" data-jk-titan="sec">Titan Empire</div>` +
      rowHtml('data-jk-titan="entry"', E("1f680"), "Titan Empire", sub);
    sList.insertAdjacentHTML("beforeend", html);
    const el = sList.querySelector('[data-jk-titan="entry"]');
    if (el) el.onclick = () => { safePlay("choice"); openHub(); };
  }

  function injectSpecialRow() {
    if (!active || !hasState() || state.dead || state.age < 18 || typeof sList === "undefined" || !sList) return;
    if (sList.querySelector('[data-jk-titan="sp"]')) return;
    const elHtml = rowHtml('data-jk-titan="sp" data-pack="titan-empire"', E("1f680"), "Titan CEO", "Aerospace, EV, Social, AI, Biotech &amp; Secret Lab");
    sList.insertAdjacentHTML("beforeend", elHtml);
    const el = sList.querySelector('[data-jk-titan="sp"]');
    if (el) el.onclick = () => { safePlay("choice"); openHub(); };
  }

  function injectProfileOccupation() {
    if (!active || !hasState() || !state.job || !state.job.titan) return;
    const evEl = typeof ev !== "undefined" && ev ? ev : document.getElementById("ev");
    if (!evEl || typeof evEl.querySelector !== "function") return;
    const tbody = evEl.querySelector(".prof tbody");
    if (!tbody || tbody.querySelector('[data-jk-titan-prof="1"]')) return;
    const row = `<tr data-jk-titan-prof="1"><td><b>Occupation:</b> ${esc(state.job.t)}</td></tr>`;
    if (typeof tbody.insertAdjacentHTML === "function") {
      tbody.insertAdjacentHTML("beforeend", row);
    }
  }

  function installHooks() {
    injectStyles();
    if (typeof window.openBusiness === "function" && !origOpenBiz) {
      origOpenBiz = window.openBusiness;
      wrapOpenBiz = function (...args) {
        const r = origOpenBiz.apply(this, args);
        if (active) {
          try { injectBusinessRow(); } catch (e) { console.warn("[titan-empire] openBusiness", e); }
        }
        return r;
      };
      window.openBusiness = wrapOpenBiz;
    }
    if (typeof window.openSpecialCareers === "function" && !origOpenSpec) {
      origOpenSpec = window.openSpecialCareers;
      wrapOpenSpec = function (...args) {
        const r = origOpenSpec.apply(this, args);
        if (active) {
          try { injectSpecialRow(); } catch (e) { console.warn("[titan-empire] openSpecialCareers", e); }
        }
        return r;
      };
      window.openSpecialCareers = wrapOpenSpec;
    }
    if (typeof window.hireJob === "function" && !origHireJob) {
      origHireJob = window.hireJob;
      wrapHireJob = function (...args) {
        if (active && hasState() && !state.dead) {
          const co = primaryTitanCompany();
          if (co) {
            safeNotice(
              "Already a CEO",
              `You are currently running <b>${esc(co.name)}</b> as CEO. Sell or exit your Titan company before taking another job.`,
            );
            return;
          }
        }
        return origHireJob.apply(this, args);
      };
      window.hireJob = wrapHireJob;
    }
    if (window.FL_CAREERS && typeof window.FL_CAREERS === "object") {
      if (typeof window.FL_CAREERS.list === "function" && !origCareersList) {
        origCareersObj = window.FL_CAREERS;
        origCareersList = window.FL_CAREERS.list;
        wrapCareersList = function (...args) {
          const out = origCareersList.apply(this, args);
          const list = Array.isArray(out) ? out.slice() : [];
          if (active && hasState() && !state.dead && primaryTitanCompany() && !list.includes("Titan CEO")) {
            list.push("Titan CEO");
          }
          return list;
        };
        window.FL_CAREERS.list = wrapCareersList;
      }
      if (typeof window.FL_CAREERS.canStart === "function" && !origCareersCanStart) {
        origCareersObj = window.FL_CAREERS;
        origCareersCanStart = window.FL_CAREERS.canStart;
        wrapCareersCanStart = function (name, ...rest) {
          if (active && hasState() && !state.dead && name !== "Titan CEO") {
            const co = primaryTitanCompany();
            if (co) {
              safeNotice(
                "One career at a time",
                `You are already CEO of <b>${esc(co.name)}</b>. Sell or exit your Titan company before starting a new career.`,
              );
              return false;
            }
          }
          return origCareersCanStart.call(this, name, ...rest);
        };
        window.FL_CAREERS.canStart = wrapCareersCanStart;
      }
    }
    if (typeof window.openOccupation === "function" && !origOpenOcc) {
      origOpenOcc = window.openOccupation;
      wrapOpenOcc = function (...args) {
        if (active) {
          try { syncTitanJob(true); } catch (e) { console.warn("[titan-empire] openOccupation", e); }
        }
        return origOpenOcc.apply(this, args);
      };
      window.openOccupation = wrapOpenOcc;
    }
    if (typeof window.openJobScreen === "function" && !origOpenJobScreen) {
      origOpenJobScreen = window.openJobScreen;
      wrapOpenJobScreen = function (...args) {
        if (active && hasState() && state.job && state.job.titan) {
          const t = tState();
          const target = (t && t.companies.find((x) => x.id === state.job.titanId && !x.ousted)) || primaryTitanCompany();
          if (target) return openCompany(target.id);
          return openHub();
        }
        return origOpenJobScreen.apply(this, args);
      };
      window.openJobScreen = wrapOpenJobScreen;
    }
    if (typeof window.renderJobLine === "function" && !origRenderJobLine) {
      origRenderJobLine = window.renderJobLine;
      wrapRenderJobLine = function (...args) {
        if (active && !syncingJob) {
          try { syncTitanJob(true); } catch (e) { console.warn("[titan-empire] renderJobLine", e); }
        }
        return origRenderJobLine.apply(this, args);
      };
      window.renderJobLine = wrapRenderJobLine;
    }
    if (typeof window.openProfile === "function" && !origOpenProfile) {
      origOpenProfile = window.openProfile;
      wrapOpenProfile = function (...args) {
        if (active) {
          try { syncTitanJob(true); } catch (e) { console.warn("[titan-empire] openProfile sync", e); }
        }
        const r = origOpenProfile.apply(this, args);
        if (active) {
          try { injectProfileOccupation(); } catch (e) { console.warn("[titan-empire] openProfile inject", e); }
        }
        return r;
      };
      window.openProfile = wrapOpenProfile;
    }
    ageBtnEl = document.getElementById("ageBtn");
    if (ageBtnEl && !ageHandler) {
      ageHandler = () => setTimeout(() => onAgeUpTick(), 180);
      ageBtnEl.addEventListener("click", ageHandler);
    }
    if (hasState()) {
      try { syncTitanJob(false); } catch {}
    }
  }

  function bootInstall(attempt = 0) {
    if (!active) return;
    installHooks();
    if (
      (!origOpenBiz || !origHireJob || !origOpenOcc || !origOpenJobScreen || !origRenderJobLine || !origOpenProfile || !origCareersCanStart || !ageBtnEl) &&
      attempt < 30
    ) {
      bootTimer = setTimeout(() => bootInstall(attempt + 1), 120);
    }
  }

  function removeHooks() {
    clearTimeout(bootTimer);
    bootTimer = null;
    clearEventQueue();
    if (escPromptHandler) {
      document.removeEventListener("keydown", escPromptHandler);
      escPromptHandler = null;
    }
    if (origOpenBiz && window.openBusiness === wrapOpenBiz) {
      window.openBusiness = origOpenBiz;
      origOpenBiz = wrapOpenBiz = null;
    }
    if (origOpenSpec && window.openSpecialCareers === wrapOpenSpec) {
      window.openSpecialCareers = origOpenSpec;
      origOpenSpec = wrapOpenSpec = null;
    }
    if (origHireJob && window.hireJob === wrapHireJob) {
      window.hireJob = origHireJob;
      origHireJob = wrapHireJob = null;
    }
    if (origCareersObj && origCareersList && origCareersObj.list === wrapCareersList) {
      origCareersObj.list = origCareersList;
    }
    if (origCareersObj && origCareersCanStart && origCareersObj.canStart === wrapCareersCanStart) {
      origCareersObj.canStart = origCareersCanStart;
    }
    origCareersObj = origCareersList = wrapCareersList = origCareersCanStart = wrapCareersCanStart = null;
    if (origOpenOcc && window.openOccupation === wrapOpenOcc) {
      window.openOccupation = origOpenOcc;
      origOpenOcc = wrapOpenOcc = null;
    }
    if (origOpenJobScreen && window.openJobScreen === wrapOpenJobScreen) {
      window.openJobScreen = origOpenJobScreen;
      origOpenJobScreen = wrapOpenJobScreen = null;
    }
    if (origRenderJobLine && window.renderJobLine === wrapRenderJobLine) {
      window.renderJobLine = origRenderJobLine;
      origRenderJobLine = wrapRenderJobLine = null;
    }
    if (origOpenProfile && window.openProfile === wrapOpenProfile) {
      window.openProfile = origOpenProfile;
      origOpenProfile = wrapOpenProfile = null;
    }
    if (ageBtnEl && ageHandler) {
      ageBtnEl.removeEventListener("click", ageHandler);
      ageHandler = ageBtnEl = null;
    }
    document.querySelectorAll("[data-jk-titan], [data-jk-titan-prof]").forEach((el) => el.remove());
    document.getElementById(STYLE_ID)?.remove();
  }

  const mod = {
    id: "titan-empire",
    name: "Titan Empire",
    version: VERSION,
    on() {
      if (active) return;
      active = true;
      bootInstall(0);
      console.log(`[titan-empire] v${VERSION} loaded`);
    },
    off() {
      if (!active) return;
      active = false;
      removeHooks();
      console.log(`[titan-empire] v${VERSION} unloaded`);
    },
  };

  window.FL_TITAN = {
    __titanV1: true,
    version: VERSION,
    state: tState,
    open: openHub,
    openCompany,
    openProducts,
    openProductDetail,
    openSecretLab,
    openFoundation,
    netEquity: playerTitanWorth,
    recalc: recalcCompany,
    refreshMarket: refreshAcquisitionMarket,
    syncJob: syncTitanJob,
    activeCompanies: activeTitanCompanies,
    primaryCompany: primaryTitanCompany,
    prompt: bitlifePrompt,
    triggerEvents: triggerAnnualEvents,
    eventCount: () => EVENT_POOL.length,
    tick: onAgeUpTick,
    SECTORS,
    LAB_PROJECTS,
    on: mod.on,
    off: mod.off,
  };

  if (typeof window.__JK_REGISTER_HELPER === "function") {
    window.__JK_REGISTER_HELPER(mod);
  } else if (window.MOD_SOURCES && typeof window.MOD_SOURCES.register === "function") {
    if (!window.MOD_SOURCES.register(mod)) mod.on();
  } else {
    mod.on();
  }
})();
