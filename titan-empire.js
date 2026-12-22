/* NaBlooLife — Titan Empire v1.0.0 (JuanKebab Modpack Edition)
 * Build trillion-dollar conglomerates inspired by Tony Stark, Elon Musk, Jeff Bezos, Mark Zuckerberg & Steve Jobs.
 * State: state.jkTitan (pure JSON, zero collision with state.biz, state.empire, state.celeb, or wall-street.js).
 * API: window.FL_TITAN
 */
(() => {
  "use strict";
  if (window.FL_TITAN && window.FL_TITAN.__titanV1) return;

  const VERSION = "1.0.0";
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
      if (typeof window.blSaveLife === "function") window.blSaveLife();
      else if (typeof saveLife === "function") saveLife();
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
      inspo: "Tony Stark / SpaceX style",
      seedCost: 1200000,
      baseRev: 2600000,
      margin: 0.24,
      mult: 9.5,
      metricLabel: "Launches",
      sigTitle: "Launch & Defense Mission",
      sigSub: "Test rockets, deploy satellites, or bid on defense payloads",
      names: ["Valiant Aerospace", "Aegis Dynamics", "Apex Orbital", "Hyperion Defense", "Starkworks", "Stratos Launch"],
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
      inspo: "Tesla / Optimus / Neuralink style",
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
      inspo: "Mark Zuckerberg / Meta style",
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
      inspo: "Jeff Bezos / OpenAI / NVIDIA style",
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
      inspo: "Longevity / Bio-Billionaire style",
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
      inspo: "Steve Jobs / Apple style",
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
    { id: "ai_assist", name: "Personal AI Assistant", icon: E("1f916"), maxLv: 3, costs: [15e6, 80e6, 350e6], desc: "JARVIS-style assistant: +R&D speed, +Smarts & lower scandal damage" },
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
    `;
    document.head.appendChild(st);
  }
  const barHtml = (lbl, val, col = "#279b3b") =>
    `<span class="jk-te-bar">${esc(lbl)} <i><u style="width:${Math.max(2, clampN(val))}%;background:${col}"></u></i> ${Math.round(clampN(val))}</span>`;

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
    const suggested = pick(sec.names);
    const name = typeof prompt === "function"
      ? (prompt(`Name your ${isOldEraNow() ? sec.oldName : sec.name} company:`, suggested) || "").trim()
      : suggested;
    if (!name) return;
    if ((state.money || 0) < cost) return safeNotice("Insufficient Funds", `You need ${fmtMoney(cost)}.`);
    const t = tState();
    state.money -= cost;
    const co = {
      id: `titan_${t.seq++}_${Date.now().toString(36)}`,
      name: name.slice(0, 36),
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
    safeSay(`I founded ${co.name} (${isOldEraNow() ? sec.oldName : sec.name}) with ${fmtMoney(cost)}.`);
    safeRenderStats();
    safeSave();
    safeNotice("Company Founded!", `<b>${esc(co.name)}</b> is live! Launch products, invest in R&amp;D, hire executives, and scale all the way to IPO.`, () => openCompany(co.id));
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
    const sugg = pick(isOldEraNow() ? sec.oldProducts : sec.products);
    const pName = typeof prompt === "function" ? (prompt(`Name your new ${sec.name} product:`, sugg) || "").trim() : sugg;
    if (!pName) return;
    const cost = Math.max(scaleCash(100000), Math.round(c.revenue * 0.08));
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
      c.products.push({ name: pName.slice(0, 36), year: yearNow(), score, recalled });
      recalcCompany(c);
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
        choices: [["Back to Company", () => openCompany(c.id), recalled ? "gray" : "green"]],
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
        recalcCompany(c); safeRenderStats(); safeSave();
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
      html += `<div class="sec">Shipped Products (${c.products.length})</div>`;
      c.products.slice().reverse().slice(0, 12).forEach((p) => {
        html += rowHtml("", p.recalled ? E("1f4c9") : E("1f3c6"), `${esc(p.name)} <span class="jk-te-pill ${p.score >= 80 ? "ok" : p.recalled ? "warn" : ""}">${p.score}/100</span>`, `Year ${p.year}${p.recalled ? " · Recalled" : ""}`, "");
      });
    }
    setScreen("ANNUAL REPORT", () => openCompany(c.id), html);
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

  // ------------------------------------------------------------------ Annual Simulation & Random Events
  function maybeTriggerEvent(c) {
    if (!chance(0.42)) return;
    const pool = [
      () => ({
        tag: "Congress Hearing",
        iconSrc: E("1f3db-fe0f"),
        title: "Antitrust Subpoena",
        lead: `Lawmakers summoned ${esc(c.name)} to testify on market dominance (Heat: ${Math.round(c.heat)}).`,
        choices: [
          ["Hire Elite Defense Team", () => {
            const fee = Math.round(c.revenue * 0.05);
            c.cash = Math.max(0, c.cash - fee); c.heat = clampN(c.heat - 18);
            safeNotice("Hearing Cleared", `Legal settled cleanly (-${fmtMoney(fee)}, -18 Heat).`);
          }, "green"],
          ["Defy Lawmakers Live", () => {
            c.hype = clampN(c.hype + 12); c.heat = clampN(c.heat + 12); addPlayerFame(4);
            safeNotice("Headline Storm", "Fans cheered your bold defiance (+12 Hype, +12 Heat).");
          }],
        ],
      }),
      () => ({
        tag: "Sovereign Wealth Fund",
        iconSrc: E("1f4b0"),
        title: "Surprise Mega-Investment",
        lead: `A global fund wants to inject ${fmtMoney(Math.round(c.valuation * 0.1))} into ${esc(c.name)} for 4% equity.`,
        choices: [
          ["Accept Capital", () => {
            c.cash += Math.round(c.valuation * 0.1);
            c.equity = Math.max(5, +(c.equity * 0.96).toFixed(1));
            c.hype = clampN(c.hype + 8); recalcCompany(c); safeSave();
          }, "green"],
          ["Decline Offer", () => {} , "gray"],
        ],
      }),
      () => ({
        tag: "Talent Poaching",
        iconSrc: E("1f525"),
        title: "Rival Targets Your Staff",
        lead: `Competitors are offering double pay to ${esc(c.name)}'s senior engineers!`,
        choices: [
          ["Match Offers (Retention Bonus)", () => {
            const cost = Math.round(c.revenue * 0.04);
            c.cash = Math.max(0, c.cash - cost); c.rdProgress += 10; c.boardTrust = clampN(c.boardTrust + 5);
          }, "green"],
          ["Let Them Leave", () => { c.hype = clampN(c.hype - 5); c.rdProgress = Math.max(0, c.rdProgress - 10); }, "gray"],
        ],
      }),
      () => ({
        tag: "Tech Press",
        iconSrc: E("1f3c6"),
        title: "Innovator of the Year!",
        lead: `A major magazine put you on the cover for ${esc(c.name)}'s momentum!`,
        choices: [
          ["Thank the Team", () => { c.hype = clampN(c.hype + 10); addPublicLove(6); addPlayerFame(6); recalcCompany(c); safeSave(); }, "green"],
        ],
      }),
    ];
    safeCard({ ...pick(pool)(), close: true });
  }

  function onAgeUpTick() {
    if (!active || !hasState() || state.dead) return;
    const t = tState();
    if (!t || !t.companies.length || t.lastAge === state.age) return;
    t.lastAge = state.age;
    refreshAcquisitionMarket(true);

    t.companies.forEach((c) => {
      if (c.ousted) return;
      const growth = 1.04 + (c.hype - 50) * 0.004 + (execSkill(c, "coo") - 50) * 0.0018 + (chance(0.18) ? 0.14 : rint(-6, 9) / 100);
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

    // Trigger 1 random event for flagship company
    const activeCos = t.companies.filter((c) => !c.ousted);
    if (activeCos.length) maybeTriggerEvent(pick(activeCos));
    safeRenderStats();
    safeSave();
  }

  // ------------------------------------------------------------------ Hooks & Lifecycle (Safe on / off)
  let active = false;
  let bootTimer = null;
  let origOpenBiz = null, wrapOpenBiz = null;
  let origOpenSpec = null, wrapOpenSpec = null;
  let ageBtnEl = null, ageHandler = null;

  function injectBusinessRow() {
    if (!active || !hasState() || state.dead || typeof sList === "undefined" || !sList) return;
    if (sList.querySelector('[data-jk-titan="entry"]')) return;
    const t = tState();
    const sub = t.companies.length
      ? `${t.companies.length} active · Equity ${fmtMoney(playerTitanWorth())} · Tech, Space, EV, AI &amp; Biotech`
      : "Build SpaceX, Tesla, Meta, Amazon, Stark Industries &amp; more";
    const html =
      `<div class="sec" data-jk-titan="sec">Titan Empire</div>` +
      rowHtml('data-jk-titan="entry"', E("1f680"), `Titan Empire <span class="jk-te-pill gold">TECH CEO</span>`, sub);
    sList.insertAdjacentHTML("beforeend", html);
    const el = sList.querySelector('[data-jk-titan="entry"]');
    if (el) el.onclick = () => { safePlay("choice"); openHub(); };
  }

  function injectSpecialRow() {
    if (!active || !hasState() || state.dead || state.age < 18 || typeof sList === "undefined" || !sList) return;
    if (sList.querySelector('[data-jk-titan="sp"]')) return;
    const elHtml = rowHtml('data-jk-titan="sp"', E("1f680"), "Titan CEO", "Aerospace, EV, Social, AI, Biotech &amp; Secret Lab");
    sList.insertAdjacentHTML("beforeend", elHtml);
    const el = sList.querySelector('[data-jk-titan="sp"]');
    if (el) el.onclick = () => { safePlay("choice"); openHub(); };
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
    ageBtnEl = document.getElementById("ageBtn");
    if (ageBtnEl && !ageHandler) {
      ageHandler = () => setTimeout(() => onAgeUpTick(), 180);
      ageBtnEl.addEventListener("click", ageHandler);
    }
  }

  function bootInstall(attempt = 0) {
    if (!active) return;
    installHooks();
    if ((!origOpenBiz || !ageBtnEl) && attempt < 30) {
      bootTimer = setTimeout(() => bootInstall(attempt + 1), 120);
    }
  }

  function removeHooks() {
    clearTimeout(bootTimer);
    bootTimer = null;
    if (origOpenBiz && window.openBusiness === wrapOpenBiz) {
      window.openBusiness = origOpenBiz;
      origOpenBiz = wrapOpenBiz = null;
    }
    if (origOpenSpec && window.openSpecialCareers === wrapOpenSpec) {
      window.openSpecialCareers = origOpenSpec;
      origOpenSpec = wrapOpenSpec = null;
    }
    if (ageBtnEl && ageHandler) {
      ageBtnEl.removeEventListener("click", ageHandler);
      ageHandler = ageBtnEl = null;
    }
    document.querySelectorAll("[data-jk-titan]").forEach((el) => el.remove());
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
    openSecretLab,
    openFoundation,
    netEquity: playerTitanWorth,
    recalc: recalcCompany,
    refreshMarket: refreshAcquisitionMarket,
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
