/* NaBlooLife Unified Mod Menu v3.1 — Zero-Radius Architectural Utility UI
 * Consolidates Mod Menu Expanded + Sports (Football & NBA) + Investment + Business Empire + Casino (Always Win).
 * Clean {on, off} lifecycle for JuanKebab Modpack or standalone Custom Mod Sources.
 */
(() => {
  "use strict";
  if (window.MOD_MENU && window.MOD_MENU.__unifiedV3) return;

  const VERSION = "3.1.2";
  const POS_KEY = "nl_um_fab_pos_v3";

  // ------------------------------------------------------------------ static tables
  const CAREERS = [
    ["job", "Current job"],
    ["partJob", "Part-time job"],
    ["school", "School"],
    ["futbol", "Football career"],
    ["nba", "NBA career"],
    ["chess", "Chess career"],
    ["gangLife", "Gang"],
    ["drift", "Drift career"],
    ["racing", "Street racing"],
    ["judge", "Judge"],
    ["artCareer", "Artist"],
    ["art", "Painting"],
    ["politics", "Politics"],
    ["zoo", "Zoo"],
    ["acting", "Acting"],
    ["music", "Music"],
    ["musician", "Musician"],
    ["fighter", "Fighting"],
    ["cartel", "Cartel"],
    ["mafia", "Mafia"],
    ["drugEmpire", "Drug empire"],
    ["biz", "Business"],
    ["empire", "Business empire"],
    ["royal", "Royalty"],
    ["bootCamp", "Boot camp"],
    ["veteran", "Military record"],
  ];

  const GOOD_RE =
    /(perf|skill|rel$|^rel|rep|fame|respect|popular|morale|fitness|energy|health|happiness|smarts|looks|talent|form|rating|ovr|trust|loyal|charisma|prestige|discipline|confidence|chemistry|approval|support|stamina|speed|strength|shoot|pass|dribbl|defen|control|angle|line)/i;
  const BAD_RE =
    /(heat|suspic|stress|injur|debt|wanted|addict|ban|fatigue|enemy|risk|anger|damage|penalt|warn|strike|loss|cost|age|year|month|week|count|num|idx|index|id$)/i;
  const LIMIT = 150;

  const PERSON_KEYS = ["parents", "family", "lovers", "spouse", "exes", "friends"];
  const ASSET_KEYS = [
    "cars",
    "props",
    "eliteVehicles",
    "aircraft",
    "watercraft",
    "boats",
    "planes",
    "jewelry",
    "jewellery",
    "personalJewelry",
    "personalJewellery",
    "jewels",
    "heirlooms",
    "paintings",
    "metals",
  ];

  const NATIVE_SCREENS = {
    Profile: "openProfile",
    Relationships: "openRelationships",
    "Family tree": "openFamilyTree",
    Love: "openLove",
    Exes: "openExes",
    Pets: "openPets",
    Assets: "openAssets",
    Properties: "openProperties",
    Bank: "openBank",
    Business: "openBusiness",
    Marketplace: "openMarketplace",
    Occupation: "openOccupation",
    "Special careers": "openSpecialCareers",
    School: "openSchool",
    Education: "openEducation",
    College: "openCollege",
    Military: "openMilitary",
    Activities: "openActivities",
    Vacation: "openVacation",
    Emigrate: "openEmigrate",
    Identity: "openIdentity",
    Salon: "openSalon",
    Accessories: "openAccessories",
    Doctor: "openDoctorMenu",
    Therapy: "openTherapy",
    "Mind & body": "openMindBodyAct",
    Movies: "openMovies",
    Royalty: "openRoyalty",
    Adoption: "openAdoption",
    Fertility: "openFertility",
    Lottery: "openLottery",
    "Main menu": "openMainMenu",
  };

  const LICENSES = [
    ["car", "CAR", "Driver's License", "Cars and driving"],
    ["motorcycle", "MOTO", "Motorcycle License", "Sport bikes"],
    ["cdl", "CDL", "Commercial License (CDL)", "Bus, truck, taxi and limo jobs"],
    ["boat", "BOAT", "Boat Captain License", "Boats and yachts"],
    ["pilot", "AIR", "Private Pilot License", "Airplanes"],
    ["heli", "HELI", "Helicopter License", "Helicopters"],
    ["firearm", "GUN", "Firearm Permit", "In-game legal gun purchases"],
    ["hunt", "HUNT", "Hunting License", "Legal hunting for current year"],
  ];

  // Football constants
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
  const FUT_ATTRS = [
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
        { id: "atletico-madrid", name: "Atletico Madrid", rep: 90, logo: "" },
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

  // Investment constants
  const MARKET_TYPES = ["stocks", "crypto", "penny", "funds"];
  const DEFAULT_TAX_RATE = 0.111;
  const DEFAULT_NEWS_ACC = 0.65;

  // NBA Career constants
  const NBA_SKILLS = [
    ["shoot", "Shooting"],
    ["finish", "Finishing"],
    ["play", "Playmaking"],
    ["def", "Defense"],
    ["reb", "Rebounding"],
    ["ath", "Athleticism"],
  ];
  const NBA_POS = {
    PG: { n: "Point Guard", w: { shoot: 1.1, finish: 0.8, play: 1.6, def: 0.8, reb: 0.4, ath: 1 } },
    SG: { n: "Shooting Guard", w: { shoot: 1.6, finish: 1, play: 0.9, def: 0.8, reb: 0.5, ath: 1 } },
    SF: { n: "Small Forward", w: { shoot: 1.2, finish: 1.2, play: 0.8, def: 1, reb: 0.8, ath: 1.1 } },
    PF: { n: "Power Forward", w: { shoot: 0.8, finish: 1.3, play: 0.6, def: 1.1, reb: 1.4, ath: 1 } },
    C: { n: "Center", w: { shoot: 0.5, finish: 1.5, play: 0.5, def: 1.3, reb: 1.7, ath: 0.9 } },
  };
  const NBA_TROPHIES = [
    ["champ", "NBA Champion"],
    ["fmvp", "Finals MVP"],
    ["mvp", "Regular Season MVP"],
    ["dpoy", "Defensive Player of the Year"],
    ["roy", "Rookie of the Year"],
    ["smoy", "Sixth Man of the Year"],
    ["asmvp", "All-Star Game MVP"],
    ["alld", "All-Defensive First Team"],
    ["scorer", "NBA Scoring Champion"],
  ];
  const NBA_FALLBACK_TEAMS = [
    { abbr: "ATL", name: "Atlanta Hawks", conf: "E", rep: 68, logo: "bball/ball.png" },
    { abbr: "BOS", name: "Boston Celtics", conf: "E", rep: 92, logo: "bball/ball.png" },
    { abbr: "BKN", name: "Brooklyn Nets", conf: "E", rep: 60, logo: "bball/ball.png" },
    { abbr: "CHA", name: "Charlotte Hornets", conf: "E", rep: 56, logo: "bball/ball.png" },
    { abbr: "CHI", name: "Chicago Bulls", conf: "E", rep: 64, logo: "bball/ball.png" },
    { abbr: "CLE", name: "Cleveland Cavaliers", conf: "E", rep: 82, logo: "bball/ball.png" },
    { abbr: "DAL", name: "Dallas Mavericks", conf: "W", rep: 85, logo: "bball/ball.png" },
    { abbr: "DEN", name: "Denver Nuggets", conf: "W", rep: 88, logo: "bball/ball.png" },
    { abbr: "DET", name: "Detroit Pistons", conf: "E", rep: 58, logo: "bball/ball.png" },
    { abbr: "GSW", name: "Golden State Warriors", conf: "W", rep: 82, logo: "bball/ball.png" },
    { abbr: "HOU", name: "Houston Rockets", conf: "W", rep: 76, logo: "bball/ball.png" },
    { abbr: "IND", name: "Indiana Pacers", conf: "E", rep: 78, logo: "bball/ball.png" },
    { abbr: "LAC", name: "LA Clippers", conf: "W", rep: 74, logo: "bball/ball.png" },
    { abbr: "LAL", name: "Los Angeles Lakers", conf: "W", rep: 86, logo: "bball/ball.png" },
    { abbr: "MEM", name: "Memphis Grizzlies", conf: "W", rep: 75, logo: "bball/ball.png" },
    { abbr: "MIA", name: "Miami Heat", conf: "E", rep: 77, logo: "bball/ball.png" },
    { abbr: "MIL", name: "Milwaukee Bucks", conf: "E", rep: 84, logo: "bball/ball.png" },
    { abbr: "MIN", name: "Minnesota Timberwolves", conf: "W", rep: 84, logo: "bball/ball.png" },
    { abbr: "NOP", name: "New Orleans Pelicans", conf: "W", rep: 66, logo: "bball/ball.png" },
    { abbr: "NYK", name: "New York Knicks", conf: "E", rep: 85, logo: "bball/ball.png" },
    { abbr: "OKC", name: "Oklahoma City Thunder", conf: "W", rep: 91, logo: "bball/ball.png" },
    { abbr: "ORL", name: "Orlando Magic", conf: "E", rep: 79, logo: "bball/ball.png" },
    { abbr: "PHI", name: "Philadelphia 76ers", conf: "E", rep: 76, logo: "bball/ball.png" },
    { abbr: "PHX", name: "Phoenix Suns", conf: "W", rep: 78, logo: "bball/ball.png" },
    { abbr: "POR", name: "Portland Trail Blazers", conf: "W", rep: 57, logo: "bball/ball.png" },
    { abbr: "SAC", name: "Sacramento Kings", conf: "W", rep: 73, logo: "bball/ball.png" },
    { abbr: "SAS", name: "San Antonio Spurs", conf: "W", rep: 77, logo: "bball/ball.png" },
    { abbr: "TOR", name: "Toronto Raptors", conf: "E", rep: 61, logo: "bball/ball.png" },
    { abbr: "UTA", name: "Utah Jazz", conf: "W", rep: 55, logo: "bball/ball.png" },
    { abbr: "WAS", name: "Washington Wizards", conf: "E", rep: 52, logo: "bball/ball.png" },
  ];

  // Business Empire constants
  const BIZ_STAGES = ["Local", "Regional", "National", "Global"];

  // Casino Games constants
  const CASINO_GAMES = [
    ["roulette", "ROULETTE"],
    ["slots", "SLOTS"],
    ["high-low", "HIGH-LOW"],
    ["craps", "CRAPS"],
    ["keno", "KENO"],
    ["sports-betting", "SPORTSBOOK"],
    ["texas", "TEXAS HOLD'EM"],
  ];
  const CASINO_CAPS = [
    [1e7, "$10M"],
    [1e8, "$100M"],
    [1e9, "$1B"],
    [1e12, "$1T"],
    [Number.MAX_SAFE_INTEGER, "ALL-IN"],
  ];
  const CASINO_WIN_MULTS = [
    [2, "2X"],
    [5, "5X"],
    [10, "10X"],
    [50, "50X"],
  ];

  // ------------------------------------------------------------------ pure helpers
  const clamp = (v, min, max) => Math.max(min, Math.min(max, Number(v) || 0));
  const isObj = (v) => v !== null && typeof v === "object";
  const own = (o, k) => isObj(o) && Object.prototype.hasOwnProperty.call(o, k);
  const safeKey = (k) => !["__proto__", "prototype", "constructor"].includes(String(k));
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const st = () => (typeof state !== "undefined" && state ? state : window.state || null);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const gameYear = () => {
    const s = st();
    return (Number(s && s.birthYear) || 2000) + (Number(s && s.age) || 0);
  };
  function fmtMoney(n) {
    const num = Number(n) || 0;
    if (typeof usd === "function") {
      try {
        return usd(Math.round(num));
      } catch {
        // fallback
      }
    }
    const sign = num < 0 ? "-" : "";
    return sign + "$" + Math.round(Math.abs(num)).toLocaleString("en-US");
  }
  function fmtShort(n) {
    const num = Number(n) || 0;
    const abs = Math.abs(num);
    const sign = num < 0 ? "-" : "";
    if (abs >= 1e12) return `${sign}$${(abs / 1e12).toFixed(2)}T`;
    if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(2)}B`;
    if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(2)}M`;
    if (abs >= 1e3) return `${sign}$${(abs / 1e3).toFixed(1)}K`;
    return `${sign}$${Math.round(abs)}`;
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

  // ------------------------------------------------------------------ lifecycle state
  let active = false;
  let bootTimer = null;
  let autoShieldTimer = null;
  let toastTimer = null;
  let mounted = false;
  let styleEl = null;
  let fab = null;
  let back = null;
  let panel = null;
  let askBack = null;
  let askBox = null;
  let askTitle = null;
  let askInput = null;
  let askResolve = null;

  // Hook originals for clean off()
  const hookUndos = [];
  let docClickHandler = null;
  let docKeyHandler = null;
  let vpResizeHandler = null;

  // Runtime state
  const odds = { mode: "normal", min: 90, scope: "taps" };
  const hire = { checks: false, rules: false };
  let tapping = false;
  let forced = 0;
  let burst = false;
  let checkingHire = false;
  let autoTaxShield = false;
  let savedTaxRate = DEFAULT_TAX_RATE;
  let savedNewsAcc = DEFAULT_NEWS_ACC;

  // Business & Casino runtime overrides
  let bizEcoLock = null; // null or number (e.g. 1.25 / 1.5)
  let bizSelectedId = null;
  let casinoAlwaysWin = false;
  let casinoWinMult = 2;
  let casinoBetCap = 1e7;
  let casinoNekoLuck = false;
  let hasSavedNeko = false;
  let savedStateNeko = undefined;
  let casinoObs = null;
  let logObs = null;
  let lastCasinoLife = 0;
  let casinoLifeStamp = "";
  let lastFlippedWin = null;
  let insideCasinoAdjust = false;

  const undoStack = [];
  const redoStack = [];
  let historyLife = null;

  // Navigation state
  let primaryTab = "QUICK";
  let sportsMode = "FOOTBALL";
  const subTabs = {
    FOOTBALL: "STATS",
    NBA: "STATS",
    INVEST: "INSIDER",
    BIZ: "EMPIRE",
    LIFE: "CHAR",
    RULES: "ODDS",
    DATA: "SEARCH",
  };
  let dataSearch = "";
  let futLeagueId = "ALL";
  let futClubSearch = "";
  let futDirtyScreen = false;
  let nbaConfFilter = "ALL";
  let nbaTeamSearch = "";
  let invInsiderFilter = "ALL";
  let invMarketFilter = "ALL";
  let invMarketSearch = "";
  let invSelectedId = null;

  // UI refs
  let statusStrip = null;
  let undoBtn = null;
  let redoBtn = null;
  let tabsBar = null;
  let subBar = null;
  let body = null;
  let toastEl = null;

  // ------------------------------------------------------------------ CSS (Zero-Radius Architectural Utility)
  const CSS = `
    #umFab, #umFab *, #umPanel, #umPanel *, #umBack, #umAskBack, #umAskBack * {
      box-sizing: border-box !important;
      border-radius: 0 !important;
    }
    #umFab {
      position: fixed; z-index: 2147482990; left: 12px; bottom: 88px;
      width: 44px; height: 44px; padding: 0; margin: 0;
      background: #0c0e11; color: #eef1f6;
      border: 1.5px solid #e5e7eb;
      font: 800 10px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      letter-spacing: 0.08em; text-transform: uppercase;
      display: flex; align-items: center; justify-content: center;
      cursor: grab; touch-action: none; user-select: none;
      box-shadow: 2px 2px 0 #000;
    }
    #umFab.warn { border-color: #f59e0b; color: #f59e0b; }
    #umFab:active { cursor: grabbing; background: #1a1e26; }

    #umBack {
      position: fixed; inset: 0; z-index: 2147482991;
      background: rgba(0, 0, 0, 0.72); display: none;
    }
    #umPanel {
      position: fixed; z-index: 2147482992; left: 50%; top: 50%;
      transform: translate(-50%, -50%);
      width: min(410px, 96vw); height: min(760px, 88dvh); min-height: min(440px, 82vh);
      display: none; flex-direction: column;
      background: #0c0e11; color: #eef1f6;
      border: 1px solid #3c4556;
      box-shadow: 0 0 0 1px #000;
      font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      font-variant-numeric: tabular-nums;
      text-align: left; overflow: hidden;
    }
    #umPanel button { font-family: inherit; cursor: pointer; }
    #umPanel button:disabled { opacity: 0.35; cursor: default; }

    /* Header */
    #umPanel .um-head {
      display: flex; align-items: stretch; justify-content: space-between;
      background: #13161b; border-bottom: 1px solid #272d38; flex: none;
    }
    #umPanel .um-brand {
      flex: 1; min-width: 0; padding: 8px 10px;
      display: flex; flex-direction: column; justify-content: center; gap: 2px;
    }
    #umPanel .um-title {
      font: 800 11px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      letter-spacing: 0.12em; text-transform: uppercase; color: #eef1f6;
    }
    #umPanel .um-status {
      font: 500 11px/1.2 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      color: #8a94a6; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    #umPanel .um-hacts { display: flex; align-items: stretch; flex: none; }
    #umPanel .um-hbtn {
      border: 0; border-left: 1px solid #272d38; background: transparent;
      color: #c5ccd8; padding: 0 11px;
      font: 700 10px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      letter-spacing: 0.06em; text-transform: uppercase;
    }
    #umPanel .um-hbtn:hover:not(:disabled) { background: #1a1e26; color: #fff; }
    #umPanel .um-hbtn.close { color: #eef1f6; font-size: 14px; padding: 0 13px; }

    /* Primary Tabs (single crisp horizontal row) */
    #umPanel .um-tabs {
      display: flex; overflow-x: auto; scrollbar-width: none;
      background: #0c0e11; border-bottom: 1px solid #272d38; flex: none;
      touch-action: pan-x; -webkit-overflow-scrolling: touch;
      cursor: grab; user-select: none;
    }
    #umPanel .um-tabs::-webkit-scrollbar { display: none; }
    #umPanel .um-tab {
      flex: 1 0 auto; border: 0; border-right: 1px solid #1d222b;
      border-bottom: 2px solid transparent;
      background: transparent; color: #7e889b;
      padding: 9px 11px;
      font: 700 10.5px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      letter-spacing: 0.08em; text-transform: uppercase; white-space: nowrap;
      user-select: none;
    }
    #umPanel .um-tab:last-child { border-right: 0; }
    #umPanel .um-tab.on {
      color: #ffffff; background: #13161b; border-bottom-color: #ffffff;
    }

    /* Sub Tabs */
    #umPanel .um-subtabs {
      display: flex; overflow-x: auto; scrollbar-width: none;
      background: #13161b; border-bottom: 1px solid #272d38; flex: none;
      touch-action: pan-x; -webkit-overflow-scrolling: touch;
      cursor: grab; user-select: none;
    }
    #umPanel .um-subtabs::-webkit-scrollbar { display: none; }
    #umPanel .um-tabs.dragging, #umPanel .um-tabs.dragging button,
    #umPanel .um-subtabs.dragging, #umPanel .um-subtabs.dragging button {
      cursor: grabbing !important;
    }
    #umPanel .um-subtab {
      flex: 1 0 auto; border: 0; border-right: 1px solid #272d38;
      background: transparent; color: #8a94a6; padding: 7px 8px;
      font: 700 10px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      letter-spacing: 0.06em; text-transform: uppercase; white-space: nowrap;
      user-select: none;
    }
    #umPanel .um-subtab:last-child { border-right: 0; }
    #umPanel .um-subtab.on { background: #eef1f6; color: #0c0e11; }

    /* Mode Switcher (e.g. FOOTBALL | NBA inside SPORTS) */
    #umPanel .um-modebar {
      display: grid; grid-template-columns: 1fr 1fr; gap: 0;
      margin: 0 0 8px; border: 1px solid #353d4d; background: #0c0e11;
    }
    #umPanel .um-modebtn {
      border: 0; border-right: 1px solid #353d4d; background: #13161b; color: #8a94a6;
      padding: 8px 6px;
      font: 800 11px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      letter-spacing: 0.08em; text-transform: uppercase;
    }
    #umPanel .um-modebtn:last-child { border-right: 0; }
    #umPanel .um-modebtn.on { background: #eef1f6; color: #0c0e11; }

    /* Body */
    #umPanel .um-body {
      flex: 1; overflow-y: auto; overflow-x: hidden; padding: 10px 10px 14px;
      overscroll-behavior: contain; background: #0c0e11;
      touch-action: pan-y; will-change: transform;
    }
    #umPanel .um-body.swiping {
      user-select: none; cursor: grabbing;
    }

    /* Section Header */
    #umPanel .um-sec {
      display: flex; align-items: center; justify-content: space-between;
      margin: 12px 0 6px; padding-bottom: 4px;
      border-bottom: 1px solid #272d38;
      font: 700 10px/1.2 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      letter-spacing: 0.1em; text-transform: uppercase; color: #7e889b;
    }
    #umPanel .um-sec:first-child { margin-top: 2px; }

    /* Summary Strip inside tabs */
    #umPanel .um-strip {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 8px 9px; margin: 0 0 8px;
      background: #13161b; border: 1px solid #272d38;
      font: 500 11.5px/1.35 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      color: #c5ccd8;
    }
    #umPanel .um-strip strong { color: #ffffff; }

    /* Note & Warn */
    #umPanel .um-note {
      font-size: 11.5px; line-height: 1.45; color: #8a94a6; margin: 4px 0 8px;
    }
    #umPanel .um-warn {
      padding: 9px 10px; margin: 4px 0 8px;
      background: #171410; border: 1px solid #6b4e16; border-left: 3px solid #f59e0b;
      font-size: 12px; line-height: 1.45; color: #e5d5b5;
    }

    /* Buttons & Grids */
    #umPanel .um-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; margin: 0 0 6px; }
    #umPanel .um-grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; margin: 0 0 6px; }
    #umPanel .um-grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; margin: 0 0 6px; }
    #umPanel .um-btn {
      display: block; width: 100%; margin: 0 0 5px; padding: 9px 10px;
      background: #161a21; color: #eef1f6; border: 1px solid #2c3340;
      font-size: 12px; font-weight: 600; text-align: left; line-height: 1.25;
    }
    #umPanel .um-grid .um-btn, #umPanel .um-grid-3 .um-btn, #umPanel .um-grid-4 .um-btn {
      margin: 0; text-align: center; padding: 8px 6px;
    }
    #umPanel .um-btn.wide { grid-column: 1 / -1; }
    #umPanel .um-btn:hover:not(:disabled) { background: #1e242e; border-color: #4b5568; }
    #umPanel .um-btn.primary { background: #eef1f6; color: #0c0e11; border-color: #eef1f6; font-weight: 700; }
    #umPanel .um-btn.primary:hover:not(:disabled) { background: #ffffff; }
    #umPanel .um-btn.on { background: #112418; color: #4ade80; border-color: #22c55e; }
    #umPanel .um-btn.warn { background: #231a0c; color: #fbbf24; border-color: #d97706; }
    #umPanel .um-btn.danger { background: #241113; color: #f87171; border-color: #dc2626; }

    #umPanel .um-mini {
      border: 1px solid #3c4556; background: #1a1e26; color: #eef1f6;
      padding: 5px 8px;
      font: 700 10.5px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      text-transform: uppercase; letter-spacing: 0.05em; flex: none;
    }
    #umPanel .um-mini:hover:not(:disabled) { background: #262c38; }
    #umPanel .um-mini.on { background: #112418; color: #4ade80; border-color: #22c55e; }

    /* Collapsible Group */
    #umPanel .um-group { margin: 0 0 6px; border: 1px solid #272d38; background: #111419; }
    #umPanel .um-group-hd {
      display: flex; align-items: center; justify-content: space-between;
      width: 100%; padding: 8px 10px; border: 0; background: #161a21;
      color: #eef1f6; font-size: 12px; font-weight: 700; text-align: left;
    }
    #umPanel .um-group-hd:hover { background: #1d222c; }
    #umPanel .um-group-in { padding: 6px 8px; border-top: 1px solid #222731; }

    /* Key-Value & Stepper Rows */
    #umPanel .um-row {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 6px 0; border-bottom: 1px solid #1e232c;
    }
    #umPanel .um-row:last-child { border-bottom: 0; }
    #umPanel .um-lbl { flex: 1; min-width: 0; font-size: 12px; color: #d6dce6; overflow-wrap: anywhere; }
    #umPanel .um-sublbl { font-size: 10.5px; color: #7e889b; margin-top: 2px; }
    #umPanel .um-in {
      width: 112px; padding: 6px 7px;
      background: #090b0e; color: #ffffff; border: 1px solid #353d4d;
      font: 600 12px/1.2 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      text-align: right;
    }
    #umPanel .um-in:focus, #umPanel .um-search:focus, #umPanel .um-select:focus {
      outline: none; border-color: #eef1f6;
    }
    #umPanel .um-search, #umPanel .um-select {
      width: 100%; padding: 8px 9px; margin: 0 0 6px;
      background: #090b0e; color: #eef1f6; border: 1px solid #353d4d;
      font-size: 12.5px;
    }

    /* Stepper */
    #umPanel .um-step { display: flex; align-items: stretch; gap: 0; flex: none; }
    #umPanel .um-step button {
      border: 1px solid #353d4d; background: #161a21; color: #eef1f6;
      padding: 5px 8px; min-width: 30px;
      font: 700 11px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    }
    #umPanel .um-step button + button, #umPanel .um-step button + .um-val, #umPanel .um-step .um-val + button {
      margin-left: -1px;
    }
    #umPanel .um-step button:hover { background: #232936; z-index: 1; }
    #umPanel .um-step .um-val {
      min-width: 44px; padding: 5px 6px; text-align: center;
      background: #090b0e; color: #ffffff; border: 1px solid #353d4d;
      font: 700 12px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      cursor: pointer; display: flex; align-items: center; justify-content: center;
    }

    /* Chips */
    #umPanel .um-chips { display: flex; flex-wrap: wrap; gap: 4px; margin: 0 0 7px; }
    #umPanel .um-chip {
      border: 1px solid #2c3340; background: #13161b; color: #8a94a6;
      padding: 5px 8px;
      font: 700 10px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      text-transform: uppercase; letter-spacing: 0.05em;
    }
    #umPanel .um-chip.on { background: #eef1f6; color: #0c0e11; border-color: #eef1f6; }

    /* List Boxes (Clubs, Assets, Holdings) */
    #umPanel .um-list { border: 1px solid #272d38; background: #111419; margin: 0 0 8px; }
    #umPanel .um-list.scroll { max-height: 210px; overflow-y: auto; }
    #umPanel .um-item {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 7px 9px; border-bottom: 1px solid #1e232c; font-size: 12px;
    }
    #umPanel .um-item:last-child { border-bottom: 0; }
    #umPanel .um-item.pick { cursor: pointer; }
    #umPanel .um-item.pick:hover { background: #191e27; }
    #umPanel .um-item.sel { background: #1b222e; border-left: 3px solid #eef1f6; padding-left: 6px; }
    #umPanel .um-item.warn-hold { border-left: 3px solid #ef4444; background: #1a1113; }
    #umPanel .um-meta {
      font: 500 10.5px/1.3 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      color: #7e889b; margin-top: 2px;
    }
    #umPanel .um-right { display: flex; align-items: center; gap: 6px; flex: none; }
    #umPanel .um-badge {
      padding: 3px 6px; border: 1px solid #353d4d; background: #0c0e11; color: #c5ccd8;
      font: 700 10px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      text-transform: uppercase;
    }
    #umPanel .um-pct {
      font: 700 11.5px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      padding: 3px 5px; border: 1px solid transparent;
    }
    #umPanel .um-pct.pos { color: #4ade80; border-color: #1c4a2b; background: #0e1d13; }
    #umPanel .um-pct.neg { color: #f87171; border-color: #5c1f22; background: #1f1012; }

    /* Card */
    #umPanel .um-card {
      padding: 9px; margin: 0 0 8px;
      background: #13161b; border: 1px solid #353d4d;
    }

    /* License Tag */
    #umPanel .um-tag {
      width: 42px; height: 28px; flex: none;
      display: flex; align-items: center; justify-content: center;
      border: 1px solid #353d4d; background: #0c0e11; color: #8a94a6;
      font: 800 10px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    }
    #umPanel .um-tag.held { border-color: #22c55e; color: #4ade80; background: #0e1d13; }

    /* Bottom Toast */
    #umPanel .um-toast {
      flex: none; min-height: 28px; padding: 6px 10px;
      background: #13161b; border-top: 1px solid #272d38;
      font: 600 11px/1.3 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      color: #8a94a6; display: flex; align-items: center;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    #umPanel .um-toast.live { color: #4ade80; background: #0e1812; border-top-color: #22c55e; }

    /* Custom Prompt Modal */
    #umAskBack {
      position: fixed; inset: 0; z-index: 2147482999;
      background: rgba(0, 0, 0, 0.78); display: none;
      align-items: center; justify-content: center; padding: 16px;
    }
    #umAskBack.open { display: flex; }
    #umAskBox {
      width: min(330px, 92vw); background: #13161b; color: #eef1f6;
      border: 1px solid #eef1f6; padding: 12px;
      font-family: ui-sans-serif, system-ui, sans-serif;
    }
    #umAskTitle {
      font: 700 11.5px/1.3 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      text-transform: uppercase; letter-spacing: 0.06em; color: #eef1f6; margin: 0 0 8px;
    }
    #umAskInput {
      width: 100%; padding: 9px; margin: 0 0 10px;
      background: #090b0e; color: #fff; border: 1px solid #3c4556;
      font: 700 14px/1.2 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    }
    #umAskInput:focus { outline: none; border-color: #ffffff; }
    #umAskActs { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
    #umAskActs button {
      padding: 8px; border: 1px solid #3c4556; background: #1a1e26; color: #eef1f6;
      font: 700 11px/1 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      text-transform: uppercase; cursor: pointer;
    }
    #umAskActs button.ok { background: #eef1f6; color: #0c0e11; border-color: #eef1f6; }
  `;

  // ------------------------------------------------------------------ Save / Undo engine
  const lifeStamp = () => {
    const s = st();
    return s ? JSON.stringify([s.lifeId || null, s.first, s.birthYear, s.age]) : "";
  };
  function syncHistory() {
    const stamp = lifeStamp();
    if (stamp !== historyLife) {
      historyLife = stamp;
      undoStack.length = redoStack.length = 0;
    }
  }
  function updateHistoryUI() {
    if (undoBtn) undoBtn.disabled = !undoStack.length;
    if (redoBtn) redoBtn.disabled = !redoStack.length;
  }
  function reachable(target) {
    const s = st();
    if (!s) return false;
    if (target === s) return true;
    const seen = new Set();
    const queue = [s];
    for (let i = 0; i < queue.length && i < 50000; i++) {
      const o = queue[i];
      if (!isObj(o) || seen.has(o)) continue;
      seen.add(o);
      for (const k of Object.keys(o)) {
        const v = o[k];
        if (v === target) return true;
        if (isObj(v) && !seen.has(v)) queue.push(v);
      }
    }
    return false;
  }
  function refreshGame() {
    for (const fn of ["renderStats", "renderJobLine", "updateDockTab", "syncProfile"]) {
      try {
        if (typeof window[fn] === "function") window[fn]();
      } catch {
        // ignore
      }
    }
    try {
      if (typeof window.blSaveLife === "function") Promise.resolve(window.blSaveLife()).catch(() => {});
      else if (typeof saveLife === "function") Promise.resolve(saveLife()).catch(() => {});
    } catch {
      // ignore
    }
    updateStatusStrip();
    updateHistoryUI();
  }
  function toast(msg, isLive = true) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.toggle("live", !!isLive);
    clearTimeout(toastTimer);
    if (isLive) {
      toastTimer = setTimeout(() => {
        if (toastEl) {
          toastEl.classList.remove("live");
          toastEl.textContent = `READY · JUANKEBAB MODPACK v${VERSION}`;
        }
      }, 2800);
    }
  }
  function apply(changes, msg) {
    syncHistory();
    const s = st();
    if (!active || !s || s.dead) return 0;
    const done = [];
    const checked = new Map();
    for (const [obj, key, value] of changes) {
      if (!obj || !safeKey(key) || Object.is(obj[key], value) || (typeof value === "number" && !Number.isFinite(value)))
        continue;
      if (!checked.has(obj)) checked.set(obj, reachable(obj));
      if (!checked.get(obj)) continue;
      const had = own(obj, key);
      const old = obj[key];
      try {
        obj[key] = value;
        done.push([obj, key, old, had, value]);
      } catch (e) {
        console.warn("[mod-menu] edit rejected", key, e);
      }
    }
    if (done.length) {
      undoStack.push(done);
      if (undoStack.length > 60) undoStack.shift();
      redoStack.length = 0;
      historyLife = lifeStamp();
      refreshGame();
      if (msg) toast(msg);
      else toast(`APPLIED ${done.length} CHANGE${done.length > 1 ? "S" : ""}`);
    } else {
      updateHistoryUI();
      if (msg) toast("NO CHANGES NEEDED", false);
    }
    return done.length;
  }
  function replay(reverse) {
    syncHistory();
    const s = st();
    if (!active || !s || s.dead) return;
    const from = reverse ? undoStack : redoStack;
    const to = reverse ? redoStack : undoStack;
    const last = from[from.length - 1];
    if (!last) {
      updateHistoryUI();
      return;
    }
    if (
      last.some(
        ([obj, key, old, had, next]) =>
          !reachable(obj) ||
          (reverse ? !Object.is(obj[key], next) : had ? !Object.is(obj[key], old) : own(obj, key)),
      )
    ) {
      from.pop();
      updateHistoryUI();
      toast("SKIPPED STALE HISTORY ENTRY", false);
      return;
    }
    from.pop();
    for (const [obj, key, old, had, next] of reverse ? [...last].reverse() : last) {
      if (reverse) {
        if (had) obj[key] = old;
        else delete obj[key];
      } else {
        obj[key] = next;
      }
    }
    to.push(last);
    historyLife = lifeStamp();
    refreshGame();
    render();
    toast(reverse ? `UNDID ${last.length} CHANGE(S)` : `REDID ${last.length} CHANGE(S)`);
  }

  // ------------------------------------------------------------------ Prompt modal
  function closeAsk(val) {
    if (askBack) askBack.classList.remove("open");
    const r = askResolve;
    askResolve = null;
    if (r) r(val);
  }
  function ask(label, defVal, mode = "decimal") {
    return new Promise((resolve) => {
      askResolve = resolve;
      askTitle.textContent = label;
      askInput.value = defVal == null ? "" : String(defVal);
      askInput.inputMode = mode === "text" ? "text" : "decimal";
      askBack.classList.add("open");
      setTimeout(() => {
        askInput.focus();
        askInput.select();
      }, 20);
    });
  }

  // ------------------------------------------------------------------ Common UI builders
  const sec = (parent, text, rightText) => {
    const d = el("div", "um-sec");
    d.appendChild(el("span", "", text));
    if (rightText) d.appendChild(el("span", "", rightText));
    parent.appendChild(d);
    return d;
  };
  const note = (parent, text) => parent.appendChild(el("div", "um-note", text));
  const warn = (parent, text) => parent.appendChild(el("div", "um-warn", text));
  function mkBtn(parent, label, fn, cls = "") {
    const b = el("button", "um-btn" + (cls ? " " + cls : ""), label);
    b.type = "button";
    b.addEventListener("click", () => fn(b));
    parent.appendChild(b);
    return b;
  }
  function mkGroup(parent, label, fill, open = false) {
    const box = el("div", "um-group");
    const hd = el("button", "um-group-hd");
    hd.type = "button";
    const lbl = el("span", "", label);
    const ind = el("span", "", open ? "[-]" : "[+]");
    hd.append(lbl, ind);
    const inner = el("div", "um-group-in");
    let filled = false;
    const set = (on) => {
      if (on && !filled) {
        filled = true;
        fill(inner);
      }
      inner.style.display = on ? "block" : "none";
      ind.textContent = on ? "[-]" : "[+]";
    };
    hd.addEventListener("click", () => set(inner.style.display === "none"));
    box.append(hd, inner);
    parent.appendChild(box);
    set(!!open);
    return box;
  }
  function stepperRow(parent, label, valText, onMinus, onPlus, onMax, onTapVal, minusLbl = "-5", plusLbl = "+5", maxLbl = "99") {
    const row = el("div", "um-row");
    row.appendChild(el("div", "um-lbl", label));
    const step = el("div", "um-step");
    const bMin = el("button", "", minusLbl);
    bMin.type = "button";
    bMin.addEventListener("click", onMinus);
    const vBtn = el("span", "um-val", valText);
    if (onTapVal) vBtn.addEventListener("click", onTapVal);
    const bAdd = el("button", "", plusLbl);
    bAdd.type = "button";
    bAdd.addEventListener("click", onPlus);
    step.append(bMin, vBtn, bAdd);
    if (onMax) {
      const bMax = el("button", "", maxLbl);
      bMax.type = "button";
      bMax.addEventListener("click", onMax);
      step.appendChild(bMax);
    }
    row.appendChild(step);
    parent.appendChild(row);
    return row;
  }
  function valueRow(parent, obj, key, label) {
    const s = st();
    const v = obj[key];
    const row = el("div", "um-row");
    row.appendChild(el("div", "um-lbl", label || String(key)));
    if (obj === s && ["lifeId", "dead", "birthYear", "gender", "birthGender", "country", "city"].includes(key)) {
      row.appendChild(el("span", "um-badge", String(v)));
      parent.appendChild(row);
      return;
    }
    if (typeof v === "boolean") {
      const b = el("button", "um-mini" + (v ? " on" : ""), v ? "YES" : "NO");
      b.type = "button";
      b.addEventListener("click", () => {
        apply([[obj, key, !obj[key]]]);
        b.textContent = obj[key] ? "YES" : "NO";
        b.classList.toggle("on", !!obj[key]);
      });
      row.appendChild(b);
    } else {
      const input = el("input", "um-in");
      input.type = "text";
      if (typeof v === "number") input.inputMode = "decimal";
      const toStr = (x) => (x === null ? "null" : x === undefined ? "" : String(x));
      input.value = toStr(v);
      input.addEventListener("change", () => {
        const old = obj[key];
        const raw = input.value;
        let next;
        if (typeof old === "number") {
          next = Number(raw.replace(/[,\s$]/g, ""));
          if (!raw.trim() || !Number.isFinite(next)) return void (input.value = toStr(old));
        } else if (typeof old === "string") {
          next = raw;
        } else {
          try {
            next = JSON.parse(raw);
          } catch {
            next = raw;
          }
          if (isObj(next)) return void (input.value = toStr(old));
        }
        if (typeof next === "string" && /[<>]/.test(next)) return void (input.value = toStr(old));
        if (
          typeof next === "number" &&
          (obj === (s && s.stats) || /^(rel|cond|condition|grades|perf|health|happiness|smarts|looks|mh|ins)$/i.test(key)) &&
          typeof old === "number" &&
          old >= 0 &&
          old <= 100
        ) {
          next = clamp(next, 0, 100);
        }
        apply([[obj, key, next]], `${label || key} = ${next}`);
        input.value = toStr(obj[key]);
      });
      row.appendChild(input);
    }
    parent.appendChild(row);
  }
  const titleOf = (key, v) => {
    const nm = isObj(v) && (v.name || v.t || v.title || (v.first && `${v.first} ${v.last || ""}`));
    const sz = Array.isArray(v) ? ` [${v.length}]` : "";
    return typeof nm === "string" ? `${key} · ${nm}` : `${key}${sz}`;
  };
  function fields(parent, obj, depth) {
    const keys = Object.keys(obj).filter((k) => safeKey(k) && typeof obj[k] !== "function");
    const plain = keys.filter((k) => !isObj(obj[k]));
    const nested = keys.filter((k) => isObj(obj[k]));
    plain.slice(0, LIMIT).forEach((k) => valueRow(parent, obj, k));
    if (depth < 7)
      nested.slice(0, LIMIT).forEach((k) => mkGroup(parent, titleOf(k, obj[k]), (inner) => fields(inner, obj[k], depth + 1)));
    if (!keys.length) note(parent, "Nothing stored here yet.");
    if (plain.length > LIMIT || nested.length > LIMIT) note(parent, `First ${LIMIT} shown. Use DATA > SEARCH.`);
  }
  function goodStats(obj, out = [], depth = 0, seen = new Set()) {
    if (depth > 3 || seen.has(obj) || Array.isArray(obj)) return out;
    seen.add(obj);
    for (const k of Object.keys(obj)) {
      const v = obj[k];
      if (isObj(v)) goodStats(v, out, depth + 1, seen);
      else if (typeof v === "number" && v >= 0 && v < 100 && GOOD_RE.test(k) && !BAD_RE.test(k)) out.push([obj, k, 100]);
    }
    return out;
  }
  const records = (...keys) => {
    const s = st();
    if (!s) return [];
    return [
      ...new Set(
        keys.flatMap((k) => (Array.isArray(s[k]) ? s[k] : isObj(s[k]) ? [s[k]] : [])).filter(isObj),
      ),
    ];
  };
  const nums = (list, keys, value) =>
    list.flatMap((o) => keys.filter((k) => typeof o[k] === "number" && Number.isFinite(o[k])).map((k) => [o, k, value]));
  const setExisting = (o, pairs) => (isObj(o) ? pairs.filter(([k]) => own(o, k)).map(([k, v]) => [o, k, v]) : []);
  const selected = (parent, o, keys) =>
    keys.forEach((k) => {
      if (own(o, k) && !isObj(o[k]) && typeof o[k] !== "function") valueRow(parent, o, k);
    });
  function objectSections(parent, keys) {
    const s = st();
    let found = 0;
    for (const k of keys) {
      if (s && isObj(s[k]) && Object.keys(s[k]).length) {
        found++;
        mkGroup(parent, titleOf(k, s[k]), (inner) => fields(inner, s[k], 1));
      }
    }
    if (!found) note(parent, "No matching records yet in this life.");
  }
  function collection(parent, list, edit, describe) {
    const input = el("input", "um-search");
    input.type = "search";
    input.placeholder = "Filter by name, role, or type...";
    const results = el("div");
    let page = 0;
    const per = 25;
    const run = () => {
      results.replaceChildren();
      const q = input.value.trim().toLowerCase();
      const filtered = list.filter((x) => describe(x).toLowerCase().includes(q));
      const pages = Math.max(1, Math.ceil(filtered.length / per));
      page = Math.min(page, pages - 1);
      note(results, `${filtered.length} records · Page ${page + 1}/${pages}`);
      for (const x of filtered.slice(page * per, (page + 1) * per)) mkGroup(results, describe(x), (inner) => edit(inner, x));
      if (pages > 1) {
        const nav = el("div", "um-grid");
        results.appendChild(nav);
        const prev = mkBtn(nav, "PREV", () => {
          page--;
          run();
        });
        prev.disabled = page === 0;
        const next = mkBtn(nav, "NEXT", () => {
          page++;
          run();
        });
        next.disabled = page + 1 >= pages;
      }
    };
    input.addEventListener("input", () => {
      page = 0;
      run();
    });
    parent.append(input, results);
    run();
  }
  function nativeButtons(parent, names) {
    const grid = el("div", "um-grid");
    let added = 0;
    for (const label of names) {
      const fn = NATIVE_SCREENS[label];
      if (typeof window[fn] !== "function") continue;
      added++;
      mkBtn(grid, label, () => {
        try {
          closePanel();
          window[fn]();
        } catch (e) {
          console.warn("[mod-menu] native screen", fn, e);
          openPanel();
          toast(`${label.toUpperCase()} UNAVAILABLE IN THIS LIFE`, false);
        }
      });
    }
    if (added) parent.appendChild(grid);
  }

  // ------------------------------------------------------------------ TAB 1: QUICK
  function renderQuickTab() {
    const s = st();
    if (!s) return warn(body, "No active life loaded.");

    sec(body, "Bank & Cash");
    const gm = el("div", "um-grid-4");
    for (const [amt, lbl] of [
      [1e4, "+10K"],
      [1e6, "+1M"],
      [1e9, "+1B"],
      [1e12, "+1T"],
    ]) {
      mkBtn(gm, lbl, () => {
        apply([[s, "money", Math.min(Number.MAX_SAFE_INTEGER, (Number(s.money) || 0) + amt)]], `BANK ${lbl}`);
      });
    }
    body.appendChild(gm);

    const gm2 = el("div", "um-grid-3");
    mkBtn(gm2, "+100K CASH", () => apply([[s, "cash", Math.min(Number.MAX_SAFE_INTEGER, (Number(s.cash) || 0) + 1e5)]], "CASH +100K"));
    mkBtn(gm2, "+10M CASH", () => apply([[s, "cash", Math.min(Number.MAX_SAFE_INTEGER, (Number(s.cash) || 0) + 1e7)]], "CASH +10M"));
    mkBtn(gm2, "CUSTOM BANK...", async () => {
      const raw = await ask("SET BANK BALANCE:", Math.round(Number(s.money) || 0));
      if (raw === null) return;
      const n = Number(String(raw).replace(/[,\s$]/g, ""));
      if (!Number.isFinite(n)) return;
      apply([[s, "money", clamp(n, -1e15, Number.MAX_SAFE_INTEGER)]], `BANK = ${fmtShort(n)}`);
      render();
    });
    body.appendChild(gm2);

    sec(body, "Instant Actions");
    const ga = el("div", "um-grid");
    if (s.stats) {
      mkBtn(
        ga,
        "MAX MAIN STATS",
        () => {
          apply(
            Object.keys(s.stats)
              .filter((k) => typeof s.stats[k] === "number")
              .map((k) => [s.stats, k, 100]),
            "MAIN STATS SET TO 100",
          );
          render();
        },
        "primary",
      );
    }
    mkBtn(
      ga,
      "MAX RELATIONSHIPS",
      () => {
        const people = records(...PERSON_KEYS);
        apply(
          people.filter((p) => p && !p.dead && typeof p.rel === "number").map((p) => [p, "rel", 100]),
          "ALL LIVING RELATIONSHIPS = 100",
        );
      },
      "on",
    );
    mkBtn(ga, "HEAL BODY & MIND", () => {
      const ch = [
        [s, "ills", []],
        [s, "conds", []],
        [s, "depressed", null],
        ...setExisting(s.mind, [
          ["mh", 100],
          ["ins", 0],
          ["low", 0],
        ]),
      ];
      if (isObj(s.mh)) {
        if (typeof s.mh.stress === "number") ch.push([s.mh, "stress", 0]);
        if (Array.isArray(s.mh.conds)) ch.push([s.mh, "conds", []]);
      }
      apply(ch, "HEALED BODY & MENTAL HEALTH");
    });
    mkBtn(ga, "FERTILITY 100 + OFF BC", () => {
      const ch = [[s, "bc", false]];
      if (isObj(s.attrs)) ch.push([s.attrs, "Fertility", 100]);
      else ch.push([s, "attrs", { Fertility: 100 }]);
      if (s.sterilized) ch.push([s, "sterilized", false]);
      for (const L of s.lovers || []) {
        if (!L || L.dead) continue;
        ch.push([L, "bc", false], [L, "fertility", 100]);
        if (L.sterilized) ch.push([L, "sterilized", false]);
        if (isObj(L.relExt)) {
          ch.push([L.relExt, "bcMethod", "none"], [L.relExt, "sterilized", false], [L.relExt, "ovulationBoostAge", s.age]);
        }
      }
      apply(ch, "FERTILITY 100% & ALL BIRTH CONTROL OFF");
    });
    mkBtn(ga, "MAX FAME & RESPECT", () => {
      const ch = [...nums([s], ["respect", "fameFloor"], 100), ...nums(records("art"), ["fame"], 100)];
      if (isObj(s.music) && typeof s.music.pop === "number") ch.push([s.music, "pop", 100]);
      apply(ch, "FAME / RESPECT / POP MAXED");
    });
    mkBtn(ga, "CLEAN RECORD", () =>
      apply(
        [
          [s, "record", 0],
          [s, "felony", null],
          [s, "expelled", null],
          [s, "homeless", null],
        ],
        "CRIMINAL & SCHOOL RECORD CLEARED",
      ),
    );
    mkBtn(
      ga,
      s.prison ? "EXIT PRISON" : "PRISON: NONE",
      () => s.prison && apply([[s, "prison", null]], "RELEASED FROM PRISON"),
      s.prison ? "warn" : "",
    );
    if (typeof ageBtnEl !== "undefined" && ageBtnEl) {
      mkBtn(ga, "AGE UP (+1 YR)", () => {
        closePanel();
        ageBtnEl.click();
      });
    }
    body.appendChild(ga);

    if (s.stats) {
      sec(body, "Direct Edit");
      mkGroup(
        body,
        "Stats, Balance & Age",
        (inner) => {
          valueRow(inner, s, "money", "Bank Balance");
          valueRow(inner, s, "cash", "Cash on Hand");
          valueRow(inner, s, "age", "Age");
          Object.keys(s.stats).forEach((k) => valueRow(inner, s.stats, k));
          if (typeof s.respect === "number") valueRow(inner, s, "respect", "Respect");
        },
        true,
      );
    }
  }

  // ------------------------------------------------------------------ TAB 2: FOOTBALL (merged futbol-cheat.js)
  function trophyArt(name) {
    const hit = TROPHY_ART.find(([re]) => re.test(String(name || "")));
    return hit ? `trophies/${hit[1]}.png` : null;
  }
  function bornCode() {
    const s = st();
    if (!s) return "";
    if (!s.birthCountry) s.birthCountry = (s.immigration && s.immigration.from) || s.country || "";
    return s.birthCountry;
  }
  function bornName() {
    const code = bornCode();
    const C = typeof COUNTRIES !== "undefined" ? COUNTRIES : window.COUNTRIES;
    const raw = (C && C[code] && C[code][0]) || String(code || "National Team");
    return NAT_ALIAS[raw] || raw;
  }
  function flagIcon() {
    const code = bornCode();
    return code ? `flags/${code}.png` : "emoji/1f310.png";
  }
  function getLeagues() {
    const raw =
      window.FL_FUTBOL_DATA && Array.isArray(window.FL_FUTBOL_DATA.leagues)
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
    const s = st();
    if (!s) return null;
    if (!isObj(s.futbol)) {
      if (!autoInit) return null;
      s.futbol = {};
    }
    const f = s.futbol;
    if (f.v !== 1) f.v = 1;
    if (typeof f.active !== "boolean") f.active = false;
    if (typeof f.pro !== "boolean") f.pro = false;
    if (typeof f.youth !== "boolean") f.youth = !f.pro;
    if (!Number.isInteger(f.pos) || !POSITIONS[f.pos]) f.pos = 0;
    f.skill = clamp(f.skill == null ? 60 : f.skill, 1, 99);
    if (!isObj(f.attrs)) f.attrs = {};
    FUT_ATTRS.forEach((a) => {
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
    if (!isObj(f.mods)) f.mods = { atk: 0, def: 0, luck: 0 };
    f.mods.atk = Number(f.mods.atk) || 0;
    f.mods.def = Number(f.mods.def) || 0;
    f.mods.luck = Number(f.mods.luck) || 0;
    if (!isObj(f.contract)) f.contract = { wage: f.wage, years: 0, release: 0 };
    if (!isObj(f.nat)) f.nat = { called: false, caps: 0, goals: 0, debut: 0, hist: [] };
    if (!Array.isArray(f.nat.hist)) f.nat.hist = [];
    if (!isObj(f.career)) f.career = { apps: 0, goals: 0, assists: 0, seasons: 0 };
    if (!Array.isArray(f.trophies)) f.trophies = [];
    if (!Array.isArray(f.history)) f.history = [];
    return f;
  }
  function syncFutbolJob(f) {
    const s = st();
    if (!s || !f) return;
    if (f.active && !f.retired && f.club) {
      const title = f.youth ? "Youth Player" : f.pro ? "Professional Footballer" : "Footballer";
      s.job = {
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
    try {
      if (typeof window.FL_FUT_SYNC === "function") window.FL_FUT_SYNC();
    } catch {
      // ignore
    }
    refreshGame();
  }
  function isFutbolScreenOpen() {
    const scr = document.getElementById("screen");
    const ttl = typeof sTitle !== "undefined" ? sTitle : document.getElementById("sTitle");
    return !!(scr && scr.classList.contains("open") && ttl && /football/i.test(ttl.textContent || ""));
  }
  function futMutate(fn, msg, autoInit = false) {
    const f = ensureFutbol(autoInit);
    if (!f) {
      toast("NO ACTIVE FOOTBALL CAREER", false);
      return;
    }
    fn(f);
    syncFutbolJob(f);
    if (isFutbolScreenOpen()) futDirtyScreen = true;
    render();
    if (msg) toast(msg);
  }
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

  function renderFootballTab() {
    const f = ensureFutbol(false);
    const sub = subTabs.FOOTBALL;

    // Summary strip
    const strip = el("div", "um-strip");
    if (!f || (!f.active && !f.retired)) {
      strip.appendChild(el("span", "", "NO ACTIVE FOOTBALL CAREER"));
    } else {
      const pos = POSITIONS[f.pos] ? POSITIONS[f.pos].id : "ST";
      const club = f.club ? f.club.name : "Free Agent";
      const stLbl = f.retired ? "RET" : f.youth ? "YOUTH" : "PRO";
      const info = el("span");
      info.innerHTML = `<strong>${esc(pos)} ${Math.round(f.skill)}</strong> · ${esc(club)} · ${stLbl} · TROPHIES:${f.trophies.length}${f.injury ? ` · INJ:${f.injury.weeks}W` : ""}`;
      strip.appendChild(info);
    }
    if (window.FL_FUTBOL && typeof window.FL_FUTBOL.open === "function") {
      const ob = el("button", "um-mini", "OPEN");
      ob.type = "button";
      ob.addEventListener("click", () => {
        closePanel();
        window.FL_FUTBOL.open();
      });
      strip.appendChild(ob);
    }
    body.appendChild(strip);

    if (sub === "STATS") {
      if (!f) return warn(body, "Start Football Career via Special Careers, or use FOOTBALL > CLUB to force Turn Pro / Instant Transfer.");

      sec(body, "Presets");
      const gp = el("div", "um-grid");
      mkBtn(
        gp,
        "GOD MODE (ALL 99 + CLEAR INJURY/BAN)",
        () =>
          futMutate((x) => {
            x.skill = 99;
            x.potential = 99;
            FUT_ATTRS.forEach((a) => (x.attrs[a.id] = 99));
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
          }, "FOOTBALL GOD MODE APPLIED"),
        "primary wide",
      );
      mkBtn(gp, "MAX SKILL & ATTRS (99)", () =>
        futMutate((x) => {
          x.skill = 99;
          FUT_ATTRS.forEach((a) => (x.attrs[a.id] = 99));
        }, "SKILL & 9 ATTRIBUTES = 99"),
      );
      mkBtn(gp, "MAX POTENTIAL + GIFTED", () =>
        futMutate((x) => {
          x.potential = 99;
          x.gifted = true;
        }, "POTENTIAL 99 + GIFTED ON"),
      );
      body.appendChild(gp);

      sec(body, "Overall & Potential");
      stepperRow(
        body,
        "Overall Skill (1-99)",
        String(Math.round(f.skill)),
        () => futMutate((x) => (x.skill = clamp(x.skill - 5, 1, 99)), "OVR -5"),
        () => futMutate((x) => (x.skill = clamp(x.skill + 5, 1, 99)), "OVR +5"),
        () => futMutate((x) => (x.skill = 99), "OVR = 99"),
        async () => {
          const raw = await ask("SET OVERALL SKILL (1-99)", Math.round(f.skill));
          const n = raw !== null ? Math.round(parseFloat(raw)) : NaN;
          if (Number.isFinite(n)) futMutate((x) => (x.skill = clamp(n, 1, 99)), `OVR = ${clamp(n, 1, 99)}`);
        },
      );
      stepperRow(
        body,
        "Potential (55-99)",
        String(Math.round(f.potential)),
        () => futMutate((x) => (x.potential = clamp(x.potential - 5, 55, 99)), "POT -5"),
        () => futMutate((x) => (x.potential = clamp(x.potential + 5, 55, 99)), "POT +5"),
        () => futMutate((x) => (x.potential = 99), "POT = 99"),
        async () => {
          const raw = await ask("SET POTENTIAL (55-99)", Math.round(f.potential));
          const n = raw !== null ? Math.round(parseFloat(raw)) : NaN;
          if (Number.isFinite(n)) futMutate((x) => (x.potential = clamp(n, 55, 99)), `POT = ${clamp(n, 55, 99)}`);
        },
      );

      sec(body, "Traits");
      const gt = el("div", "um-grid-3");
      mkBtn(gt, `GIFTED: ${f.gifted ? "ON" : "OFF"}`, () => futMutate((x) => (x.gifted = !x.gifted), "TOGGLED GIFTED"), f.gifted ? "on" : "");
      mkBtn(gt, `CAPTAIN: ${f.captain ? "ON" : "OFF"}`, () => futMutate((x) => (x.captain = !x.captain), "TOGGLED CAPTAIN"), f.captain ? "on" : "");
      mkBtn(gt, `SCOUTED: ${f.scouted ? "ON" : "OFF"}`, () => futMutate((x) => (x.scouted = !x.scouted), "TOGGLED SCOUTED"), f.scouted ? "on" : "");
      body.appendChild(gt);

      sec(body, "Position");
      const gpos = el("div", "um-grid-3");
      POSITIONS.forEach((p, idx) => {
        mkBtn(gpos, p.id, () => futMutate((x) => (x.pos = idx), `POSITION = ${p.n} (${p.id})`), f.pos === idx ? "on" : "");
      });
      body.appendChild(gpos);

      sec(body, "9 Attributes", "TAP VALUE TO EDIT");
      FUT_ATTRS.forEach((a) => {
        const cur = Math.round(Number(f.attrs[a.id]) || 0);
        stepperRow(
          body,
          a.n,
          String(cur),
          () => futMutate((x) => (x.attrs[a.id] = clamp((x.attrs[a.id] || 0) - 5, 1, 99)), `${a.n.toUpperCase()} -5`),
          () => futMutate((x) => (x.attrs[a.id] = clamp((x.attrs[a.id] || 0) + 5, 1, 99)), `${a.n.toUpperCase()} +5`),
          () => futMutate((x) => (x.attrs[a.id] = 99), `${a.n.toUpperCase()} = 99`),
          async () => {
            const raw = await ask(`SET ${a.n.toUpperCase()} (1-99)`, cur);
            const n = raw !== null ? Math.round(parseFloat(raw)) : NaN;
            if (Number.isFinite(n)) futMutate((x) => (x.attrs[a.id] = clamp(n, 1, 99)), `${a.n.toUpperCase()} = ${clamp(n, 1, 99)}`);
          },
        );
      });
    } else if (sub === "MATCH") {
      if (!f) return warn(body, "Start Football Career first to edit match condition & simulation boosts.");

      sec(body, "Condition & Relations");
      const gc = el("div", "um-grid");
      mkBtn(
        gc,
        "PERFECT CONDITION (ALL MAX)",
        () =>
          futMutate((x) => {
            x.fit = 99;
            x.fatigue = 0;
            x.form = 100;
            x.fame = 100;
            x.hype = 100;
            x.coachRel = 100;
            x.clubRel = 100;
            x.injury = null;
            x.ban = 0;
          }, "ALL CONDITION & RELATIONS MAXED"),
        "primary wide",
      );
      mkBtn(gc, `FIT 99 / FAT 0 (${Math.round(f.fit)}/${Math.round(f.fatigue)})`, () =>
        futMutate((x) => {
          x.fit = 99;
          x.fatigue = 0;
        }, "FIT 99 / FATIGUE 0"),
      );
      mkBtn(gc, `FORM 100 (${Math.round(f.form)}%)`, () => futMutate((x) => (x.form = 100), "FORM = 100"));
      mkBtn(gc, `FAME & HYPE 100`, () =>
        futMutate((x) => {
          x.fame = 100;
          x.hype = 100;
        }, "FAME & HYPE = 100"),
      );
      mkBtn(gc, `COACH & CLUB 100`, () =>
        futMutate((x) => {
          x.coachRel = 100;
          x.clubRel = 100;
        }, "COACH & CLUB REL = 100"),
      );
      mkBtn(
        gc,
        f.injury ? `HEAL INJURY (${f.injury.weeks}W)` : "INJURY: HEALTHY",
        () => futMutate((x) => (x.injury = null), "INJURY HEALED"),
        f.injury ? "warn" : "",
      );
      mkBtn(
        gc,
        f.ban ? `CLEAR BAN (${f.ban})` : "BAN: NONE",
        () => futMutate((x) => (x.ban = 0), "BAN CLEARED"),
        f.ban ? "warn" : "",
      );
      body.appendChild(gc);

      sec(body, "Season & Training");
      const ga = el("div", "um-grid");
      mkBtn(
        ga,
        `UNLIMITED TRAINING (${f.trainLeft || 0})`,
        () =>
          futMutate((x) => {
            x.trainLeft = 99;
            x.extraYear = -1;
            x.intLeft = 99;
          }, "TRAINING = 99 + EXTRA UNLOCKED"),
        "wide",
      );
      mkBtn(
        ga,
        `UCL / CONTINENTAL: ${f.qualified ? "QUALIFIED" : "NO"}`,
        () => futMutate((x) => (x.qualified = !x.qualified), `CONTINENTAL: ${!f.qualified ? "ON" : "OFF"}`),
        (f.qualified ? "on " : "") + "wide",
      );
      mkBtn(
        ga,
        "UNLOCK REPLAY SEASON",
        () =>
          futMutate((x) => {
            x.simulatedAge = -1;
            x.pending = false;
            x.flowDone = false;
          }, "SEASON LOCK RESET"),
        "wide",
      );
      body.appendChild(ga);

      sec(body, "Match Simulation Boost");
      const m = f.mods || { atk: 0, def: 0, luck: 0 };
      const gb = el("div", "um-grid-3");
      mkBtn(gb, "BOOST +30", () => futMutate((x) => (x.mods = { atk: 30, def: 30, luck: 30 }), "BOOST +30"), "on");
      mkBtn(gb, "OP +100", () => futMutate((x) => (x.mods = { atk: 100, def: 100, luck: 100 }), "OP BOOST +100"), "warn");
      mkBtn(gb, "RESET 0", () => futMutate((x) => (x.mods = { atk: 0, def: 0, luck: 0 }), "BOOST RESET"), "danger");
      body.appendChild(gb);

      [
        ["atk", "Attack Boost"],
        ["def", "Defense Boost"],
        ["luck", "Luck Boost"],
      ].forEach(([key, lbl]) => {
        stepperRow(
          body,
          lbl,
          String(m[key] || 0),
          () => futMutate((x) => (x.mods[key] = clamp((x.mods[key] || 0) - 5, -50, 200)), `${key.toUpperCase()} -5`),
          () => futMutate((x) => (x.mods[key] = clamp((x.mods[key] || 0) + 5, -50, 200)), `${key.toUpperCase()} +5`),
          () => futMutate((x) => (x.mods[key] = 100), `${key.toUpperCase()} = 100`),
          async () => {
            const raw = await ask(`SET ${key.toUpperCase()} (-50 TO 200)`, m[key] || 0);
            const n = raw !== null ? Math.round(parseFloat(raw)) : NaN;
            if (Number.isFinite(n)) futMutate((x) => (x.mods[key] = clamp(n, -50, 200)), `${key.toUpperCase()} = ${clamp(n, -50, 200)}`);
          },
          "-5",
          "+5",
          "100",
        );
      });
      note(body, "Note: game resets f.mods on Age Up. Re-enable before Play Season if needed.");
    } else if (sub === "CLUB") {
      sec(body, "Career Status");
      const gs = el("div", "um-grid");
      mkBtn(
        gs,
        "FORCE TURN PRO",
        () =>
          futMutate(
            (x) => {
              x.active = true;
              x.retired = false;
              x.pro = true;
              x.youth = false;
              if (!x.club) {
                const l = getLeagues()[0];
                x.club = buildClubRef(l, l.clubs[0], 1);
                x.clubTrack = x.club.name;
                x.joinedYear = gameYear();
              }
              if (!x.wage || x.wage < 100000) x.wage = estimateWage(x.club, x.skill, x.fame);
              if (!x.contract || !x.contract.years) x.contract = { wage: x.wage, years: 4, release: x.wage * 10 };
              else x.contract.wage = x.wage;
            },
            "FORCED PRO STATUS",
            true,
          ),
        "primary",
      );
      mkBtn(
        gs,
        "UN-RETIRE",
        () =>
          futMutate(
            (x) => {
              x.retired = false;
              x.active = true;
              if (!x.club) {
                const l = getLeagues()[0];
                x.club = buildClubRef(l, l.clubs[0], 1);
              }
            },
            "CAREER RE-ACTIVATED",
            true,
          ),
        f && f.retired ? "warn" : "",
      );
      if (window.FL_FUTBOL && typeof window.FL_FUTBOL.start === "function") {
        mkBtn(
          gs,
          "START NORMAL CAREER",
          () => {
            closePanel();
            window.FL_FUTBOL.start();
          },
          "wide",
        );
      }
      body.appendChild(gs);

      if (f) {
        sec(body, "Contract & Wage", `${fmtShort(f.wage)}/YR · ${(f.contract && f.contract.years) || 0}Y`);
        const gw = el("div", "um-grid-4");
        [
          [1e6, "$1M"],
          [1e7, "$10M"],
          [5e7, "$50M"],
          [1e8, "$100M"],
        ].forEach(([amt, lbl]) => {
          mkBtn(gw, lbl, () =>
            futMutate((x) => {
              x.wage = amt;
              x.contract.wage = amt;
              if (!x.contract.years) x.contract.years = 4;
              if (!x.contract.release) x.contract.release = amt * 10;
            }, `WAGE = ${lbl}/YR`),
          );
        });
        body.appendChild(gw);

        const gw2 = el("div", "um-grid");
        mkBtn(gw2, "CUSTOM WAGE...", async () => {
          const raw = await ask("ANNUAL WAGE ($)", f.wage || 1000000);
          const n = raw !== null ? Math.round(parseFloat(raw)) : NaN;
          if (Number.isFinite(n) && n >= 0)
            futMutate((x) => {
              x.wage = n;
              x.contract.wage = n;
            }, `WAGE = ${fmtShort(n)}/YR`);
        });
        mkBtn(gw2, "CONTRACT YEARS...", async () => {
          const raw = await ask("CONTRACT YEARS REMAINING", (f.contract && f.contract.years) || 4);
          const n = raw !== null ? Math.round(parseFloat(raw)) : NaN;
          if (Number.isFinite(n) && n >= 0) futMutate((x) => (x.contract.years = clamp(n, 0, 20)), `CONTRACT = ${clamp(n, 0, 20)}Y`);
        });
        mkBtn(gw2, "RELEASE CLAUSE...", async () => {
          const raw = await ask("RELEASE CLAUSE ($)", (f.contract && f.contract.release) || 0);
          const n = raw !== null ? Math.round(parseFloat(raw)) : NaN;
          if (Number.isFinite(n) && n >= 0) futMutate((x) => (x.contract.release = n), `CLAUSE = ${fmtShort(n)}`);
        });
        mkBtn(gw2, "UNLOCK AGENT", () =>
          futMutate((x) => {
            x.joinedYear = gameYear() - 5;
            x.clubRel = Math.min(x.clubRel, 65);
          }, "AGENT TRANSFER UNLOCKED"),
        );
        body.appendChild(gw2);
      }

      sec(body, "Instant Transfer");
      const leagues = getLeagues();
      const sel = el("select", "um-select");
      sel.innerHTML =
        `<option value="ALL">All Leagues (${leagues.length})</option>` +
        leagues
          .slice()
          .sort((a, b) => (b.rep || 0) - (a.rep || 0))
          .map((l) => `<option value="${esc(l.id)}">${esc(l.name)} — ${esc(l.country || "")}</option>`)
          .join("");
      sel.value = futLeagueId;
      body.appendChild(sel);

      const search = el("input", "um-search");
      search.type = "search";
      search.placeholder = "Search club, league, or country...";
      search.value = futClubSearch;
      body.appendChild(search);

      const listBox = el("div", "um-list scroll");
      body.appendChild(listBox);

      const populateClubs = () => {
        listBox.replaceChildren();
        const q = futClubSearch.trim().toLowerCase();
        const items = [];
        for (const l of leagues) {
          if (futLeagueId !== "ALL" && l.id !== futLeagueId) continue;
          for (const c of l.clubs || []) items.push({ l, c, div: 1 });
          for (const c of l.tier2 || []) items.push({ l, c, div: 2 });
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
        if (!filtered.length) return listBox.appendChild(el("div", "um-item", "No matching clubs."));
        const curName = f && f.club ? f.club.name : "";
        const curLid = f && f.club ? f.club.lId : "";
        filtered.forEach(({ l, c, div }) => {
          const isCur = curName === c.name && curLid === l.id;
          const row = el("div", `um-item pick${isCur ? " sel" : ""}`);
          row.innerHTML = `<div><strong>${esc(c.name)}</strong>${isCur ? " [CUR]" : ""}<div class="um-meta">${esc(div === 2 ? l.tier2Name || l.name + " 2" : l.name)} · ${esc(l.country || "")}</div></div><span class="um-badge">REP ${c.rep || 70}</span>`;
          row.addEventListener("click", () => {
            futMutate(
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
                x.wage = Math.max(x.wage || 0, estimateWage(ref, x.skill, x.fame));
                x.contract = { wage: x.wage, years: Math.max(4, (x.contract && x.contract.years) || 4), release: x.wage * 12 };
              },
              `SIGNED WITH ${c.name.toUpperCase()}`,
              true,
            );
          });
          listBox.appendChild(row);
        });
      };
      sel.addEventListener("change", () => {
        futLeagueId = sel.value;
        populateClubs();
      });
      search.addEventListener("input", () => {
        futClubSearch = search.value;
        populateClubs();
      });
      populateClubs();
    } else if (sub === "CAREER") {
      if (!f) return warn(body, "Start Football Career first to edit career stats, national team & trophies.");

      sec(body, "Career Totals", "TAP VALUE TO EDIT");
      [
        ["apps", "Appearances"],
        ["goals", "Goals"],
        ["assists", "Assists"],
        ["seasons", "Seasons Played"],
      ].forEach(([key, lbl]) => {
        const cur = Number(f.career[key]) || 0;
        stepperRow(
          body,
          lbl,
          String(cur),
          () => futMutate((x) => (x.career[key] = Math.max(0, (Number(x.career[key]) || 0) + 10)), `${lbl.toUpperCase()} +10`),
          () => futMutate((x) => (x.career[key] = Math.max(0, (Number(x.career[key]) || 0) + 50)), `${lbl.toUpperCase()} +50`),
          null,
          async () => {
            const raw = await ask(`SET ${lbl.toUpperCase()}`, cur);
            const n = raw !== null ? Math.round(parseFloat(raw)) : NaN;
            if (Number.isFinite(n) && n >= 0) futMutate((x) => (x.career[key] = n), `${lbl.toUpperCase()} = ${n}`);
          },
          "+10",
          "+50",
        );
      });

      sec(body, `National Team (${bornName()})`);
      const gn = el("div", "um-grid");
      mkBtn(
        gn,
        f.nat.called ? "CALLED UP: YES" : "FORCE NATIONAL CALL-UP",
        () =>
          futMutate((x) => {
            x.nat.called = true;
            if (!x.nat.debut) x.nat.debut = gameYear();
            x.nat.caps = Math.max(1, Number(x.nat.caps) || 0);
          }, `CALLED UP TO ${bornName().toUpperCase()}`),
        (f.nat.called ? "on " : "primary ") + "wide",
      );
      mkBtn(gn, `CAPS: ${f.nat.caps} (+10)`, () =>
        futMutate((x) => {
          x.nat.called = true;
          if (!x.nat.debut) x.nat.debut = gameYear();
          x.nat.caps = (Number(x.nat.caps) || 0) + 10;
        }, "NAT CAPS +10"),
      );
      mkBtn(gn, `GOALS: ${f.nat.goals} (+10)`, () =>
        futMutate((x) => {
          x.nat.called = true;
          if (!x.nat.debut) x.nat.debut = gameYear();
          x.nat.goals = (Number(x.nat.goals) || 0) + 10;
        }, "NAT GOALS +10"),
      );
      mkBtn(gn, "EDIT CAPS...", async () => {
        const raw = await ask("NATIONAL TEAM CAPS", f.nat.caps || 0);
        const n = raw !== null ? Math.round(parseFloat(raw)) : NaN;
        if (Number.isFinite(n) && n >= 0)
          futMutate((x) => {
            x.nat.called = n > 0;
            if (n > 0 && !x.nat.debut) x.nat.debut = gameYear();
            x.nat.caps = n;
          }, `NAT CAPS = ${n}`);
      });
      mkBtn(gn, "EDIT NAT GOALS...", async () => {
        const raw = await ask("NATIONAL TEAM GOALS", f.nat.goals || 0);
        const n = raw !== null ? Math.round(parseFloat(raw)) : NaN;
        if (Number.isFinite(n) && n >= 0)
          futMutate((x) => {
            x.nat.called = true;
            if (!x.nat.debut) x.nat.debut = gameYear();
            x.nat.goals = n;
          }, `NAT GOALS = ${n}`);
      });
      body.appendChild(gn);

      sec(body, "Spawn Trophies", `TOTAL: ${f.trophies.length}`);
      const gtr = el("div", "um-grid");
      mkBtn(
        gtr,
        "GOAT PACK (+7 MAJOR TROPHIES)",
        () =>
          futMutate((x) => {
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
          }, "+7 GOAT TROPHIES ADDED"),
        "warn wide",
      );
      const quickTrophies = [
        ["Ballon d'Or", "individual", "emoji/1f3c6.png", () => "World football", "Ballon d'Or"],
        ["Golden Boot", "individual", "emoji/1f3c5.png", (x) => (x.club && x.club.lName) || "League", "Golden Boot"],
        ["Golden Glove", "individual", "emoji/1f9e4.png", (x) => (x.club && x.club.lName) || "League", "Golden Glove"],
        ["Yashin Trophy", "individual", "emoji/1f9e4.png", () => "World football", "Yashin Trophy"],
        ["Kopa Trophy", "individual", "emoji/1f3c6.png", () => "World football", "Kopa Trophy"],
        ["Player of the Season", "individual", "emoji/1f3c6.png", (x) => (x.club && x.club.lName) || "League", "Player of Season"],
        [() => (f.club && f.club.lName) || "Premier League", "club", () => f.club && (f.club.lLogo || f.club.logo), (x) => (x.club && x.club.name) || "Club", "League Title"],
        [() => (f.club && f.club.cup) || "Domestic Cup", "cup", () => f.club && (f.club.cupLogo || f.club.logo), (x) => (x.club && x.club.name) || "Club", "Domestic Cup"],
        [() => (f.club && f.club.continental) || "Champions League", "continental", () => f.club && f.club.logo, (x) => (x.club && x.club.name) || "Club", "UCL / Continental"],
        [() => `${bornName()} · World Cup`, "nation", () => flagIcon(), () => "National team", "World Cup"],
        [() => `${bornName()} · European Championship`, "nation", () => flagIcon(), () => "National team", "Euro / Continental"],
        [() => `${bornName()} · Copa America`, "nation", () => flagIcon(), () => "National team", "Copa America"],
      ];
      quickTrophies.forEach(([nm, kind, ico, subFn, lbl]) => {
        mkBtn(gtr, lbl, () =>
          futMutate((x) => {
            const name = typeof nm === "function" ? nm(x) : nm;
            spawnTrophy(x, name, kind, typeof ico === "function" ? ico(x) : ico, subFn(x));
          }, `+1 ${lbl.toUpperCase()}`),
        );
      });
      mkBtn(gtr, "CUSTOM TROPHY...", async () => {
        const nm = await ask("TROPHY NAME", "Champions League", "text");
        if (nm && nm.trim())
          futMutate((x) => spawnTrophy(x, nm.trim(), "individual", "emoji/1f3c6.png", (x.club && x.club.name) || "Custom"), `+1 ${nm.trim().toUpperCase()}`);
      });
      mkBtn(
        gtr,
        "REMOVE LAST TROPHY",
        () =>
          futMutate((x) => {
            if (x.trophies.length) x.trophies.pop();
          }, f.trophies.length ? "REMOVED LAST TROPHY" : "TROPHY CABINET EMPTY"),
        "danger",
      );
      body.appendChild(gtr);
    }
  }

  // ------------------------------------------------------------------ TAB 2B: NBA CAREER (inside SPORTS)
  function getNbaTeams() {
    if (window.FL_NBA_DATA && Array.isArray(window.FL_NBA_DATA.teams) && window.FL_NBA_DATA.teams.length) {
      return window.FL_NBA_DATA.teams;
    }
    return NBA_FALLBACK_TEAMS;
  }
  function nbaTeamByAbbr(abbr) {
    const list = getNbaTeams();
    return list.find((t) => t.abbr === abbr) || list[0];
  }
  function nbaOvr(n) {
    if (!n || !n.sk) return 50;
    const p = NBA_POS[n.pos] || NBA_POS.PG;
    let sum = 0;
    let wt = 0;
    NBA_SKILLS.forEach(([k]) => {
      const w = p.w[k] || 1;
      sum += (Number(n.sk[k]) || 50) * w;
      wt += w;
    });
    const body = window.FL_BODY && typeof window.FL_BODY.edge === "function" ? Math.round(window.FL_BODY.edge("basketball", n.pos || "PG") / 6) : 0;
    return clamp(Math.round(sum / (wt || 1)) + body, 1, 99);
  }
  function ensureNba(createIfMissing) {
    const s = st();
    if (!s) return null;
    if (!isObj(s.nba) || !isObj(s.nba.sk)) {
      if (!createIfMissing) return isObj(s.nba) ? s.nba : null;
      s.nba = {
        active: true,
        retired: false,
        pos: "PG",
        stage: "pro",
        sk: { shoot: 85, finish: 85, play: 85, def: 85, reb: 80, ath: 88 },
        pot: 99,
        fit: 100,
        hype: 95,
        fame: 50,
        trust: 85,
        inj: null,
        trainLeft: 4,
        intLeft: 2,
        last: s.age || 19,
        yrsPro: 1,
        pickNo: 1,
        school: "Duke",
        team: "LAL",
        contract: { kind: "Supermax", sal: 65000000, yrs: 5, two: false },
        endorse: { brand: "Apex Kicks", pay: 25000000 },
        seasons: [],
        awards: [],
        champs: 0,
        allstar: 0,
        legacy: null,
        past: [],
      };
    }
    const n = s.nba;
    if (!isObj(n.sk)) n.sk = { shoot: 75, finish: 75, play: 75, def: 75, reb: 75, ath: 75 };
    NBA_SKILLS.forEach(([k]) => {
      if (typeof n.sk[k] !== "number") n.sk[k] = 70;
    });
    if (!NBA_POS[n.pos]) n.pos = "PG";
    if (!Array.isArray(n.seasons)) n.seasons = [];
    if (!Array.isArray(n.awards)) n.awards = [];
    if (typeof n.champs !== "number") n.champs = 0;
    if (typeof n.allstar !== "number") n.allstar = 0;
    if (typeof n.pot !== "number") n.pot = 80;
    if (typeof n.fit !== "number") n.fit = 90;
    if (typeof n.trust !== "number") n.trust = 60;
    if (typeof n.fame !== "number") n.fame = 20;
    if (typeof n.hype !== "number") n.hype = 50;
    return n;
  }
  function syncNbaJob(n) {
    const s = st();
    if (!s || !n) return;
    if (n.active && !n.retired && n.stage === "pro" && n.contract) {
      const t = nbaTeamByAbbr(n.team);
      s.job = {
        t: n.contract.two ? "Two-way Player" : "NBA Player",
        c: "Basketball",
        emp: t ? t.name : "NBA",
        pay: Math.round(Number(n.contract.sal) || 15000000),
        icon: t && t.logo ? t.logo : "bball/ball.png",
        nba: true,
        athlete: true,
        perf: clamp(30 + nbaOvr(n) * 0.65, 10, 99),
        yrs: Math.max(1, Number(n.contract.yrs) || 1),
      };
    }
  }
  function nbaMutate(fn, msg, syncJobFlag = false) {
    const n = ensureNba(true);
    if (!n) return;
    fn(n);
    if (syncJobFlag) syncNbaJob(n);
    refreshGame();
    render();
    if (msg) toast(msg);
  }
  function ensureNbaLeague(n) {
    if (!isObj(n.lg)) {
      n.lg = {};
      getNbaTeams().forEach((t) => {
        n.lg[t.abbr] = { str: t.rep || 70, w: 41, rs: 0 };
      });
    }
    return n.lg;
  }

  function renderNbaTab() {
    const s = st();
    if (!s) return warn(body, "No active life loaded.");
    const n = ensureNba(false);
    const hasCareer = !!(n && isObj(n.sk) && (n.active || n.retired));
    const sub = subTabs.NBA;

    const strip = el("div", "um-strip");
    if (!hasCareer) {
      strip.appendChild(el("span", "", "NO ACTIVE NBA CAREER"));
    } else {
      const t = n.team ? nbaTeamByAbbr(n.team) : null;
      const stageTxt = n.retired ? "RET" : n.stage === "pro" ? (t ? t.abbr : "PRO") : String(n.stage || "HS").toUpperCase();
      const info = el("span");
      info.innerHTML = `<strong>${esc(n.pos || "PG")} ${nbaOvr(n)}</strong> · ${esc(stageTxt)} · RINGS:${n.champs || 0} · AS:${n.allstar || 0}${n.inj ? ` · INJ` : ""}`;
      strip.appendChild(info);
    }
    if (window.FL_NBA && typeof window.FL_NBA.open === "function") {
      const ob = el("button", "um-mini", "OPEN");
      ob.type = "button";
      ob.addEventListener("click", () => {
        closePanel();
        window.FL_NBA.open();
      });
      strip.appendChild(ob);
    }
    body.appendChild(strip);

    if (sub === "STATS") {
      sec(body, "Quick Presets");
      const gp = el("div", "um-grid");
      mkBtn(
        gp,
        "GOD MODE (99 ALL + MAX)",
        () =>
          nbaMutate(
            (x) => {
              x.active = true;
              x.retired = false;
              NBA_SKILLS.forEach(([k]) => (x.sk[k] = 99));
              x.pot = 99;
              x.fit = 100;
              x.trust = 100;
              x.fame = 100;
              x.hype = 100;
              x.inj = null;
              x.trainLeft = Math.max(x.trainLeft || 0, 99);
              x.intLeft = Math.max(x.intLeft || 0, 99);
            },
            "NBA GOD MODE ACTIVATED (99 OVR)",
            true,
          ),
        "primary",
      );
      mkBtn(
        gp,
        hasCareer && n.stage === "pro" ? "HEAL INJURY + 100 FIT" : "FORCE PRO (#1 PICK)",
        () => {
          if (hasCareer && n.stage === "pro") {
            nbaMutate((x) => { x.inj = null; x.fit = 100; }, "INJURY HEALED & FITNESS 100");
          } else {
            nbaMutate(
              (x) => {
                x.active = true;
                x.retired = false;
                x.stage = "pro";
                x.pickNo = 1;
                x.team = x.team || "LAL";
                x.yrsPro = Math.max(1, x.yrsPro || 1);
                x.contract = x.contract || { kind: "Supermax", sal: 65000000, yrs: 5, two: false };
                x.inj = null;
                x.fit = 100;
              },
              "PROMOTED TO NBA PRO (#1 OVERALL PICK)",
              true,
            );
          }
        },
        "on",
      );
      mkBtn(gp, "REFILL TRAIN & PRESS", () => nbaMutate((x) => { x.trainLeft = 99; x.intLeft = 99; }, "TRAIN & INTERVIEWS = 99"));
      if (window.FL_NBA && typeof window.FL_NBA.draft === "function") {
        mkBtn(gp, "TRIGGER DRAFT LOTTERY", () => {
          closePanel();
          try { window.FL_NBA.draft(); } catch { openPanel(); toast("DRAFT UNAVAILABLE", false); }
        });
      } else {
        mkBtn(gp, "HEAL INJURY", () => nbaMutate((x) => { x.inj = null; x.fit = 100; }, "NBA INJURY CLEARED"));
      }
      body.appendChild(gp);

      if (!hasCareer) {
        return note(body, "Tap GOD MODE or FORCE PRO above to jump straight into an NBA career, or start via Special Careers > Pro Athlete.");
      }

      sec(body, "Position");
      const gpos = el("div", "um-grid-3");
      Object.keys(NBA_POS).forEach((posKey) => {
        mkBtn(gpos, `${posKey} · ${NBA_POS[posKey].n.split(" ")[0]}`, () => nbaMutate((x) => (x.pos = posKey), `NBA POS = ${posKey}`, true), n.pos === posKey ? "on" : "");
      });
      body.appendChild(gpos);

      sec(body, "6 Core Skills", "TAP VALUE TO EDIT");
      NBA_SKILLS.forEach(([k, label]) => {
        const cur = Math.round(Number(n.sk[k]) || 50);
        stepperRow(
          body,
          label,
          String(cur),
          () => nbaMutate((x) => (x.sk[k] = clamp((x.sk[k] || 50) - 5, 15, 99)), `${label.toUpperCase()} -5`, true),
          () => nbaMutate((x) => (x.sk[k] = clamp((x.sk[k] || 50) + 5, 15, 99)), `${label.toUpperCase()} +5`, true),
          () => nbaMutate((x) => (x.sk[k] = 99), `${label.toUpperCase()} = 99`, true),
          async () => {
            const raw = await ask(`SET ${label.toUpperCase()} (15-99)`, cur);
            const v = raw !== null ? Math.round(parseFloat(raw)) : NaN;
            if (Number.isFinite(v)) nbaMutate((x) => (x.sk[k] = clamp(v, 15, 99)), `${label.toUpperCase()} = ${clamp(v, 15, 99)}`, true);
          },
        );
      });

      sec(body, "Potential & Meters");
      for (const [key, label, minV, maxV] of [
        ["pot", "Potential", 45, 99],
        ["fit", "Fitness", 0, 100],
        ["trust", "Coach Trust", 0, 100],
        ["fame", "Fame", 0, 100],
        ["hype", "Draft Hype", 0, 100],
      ]) {
        const cur = Math.round(Number(n[key]) || 0);
        stepperRow(
          body,
          label,
          String(cur),
          () => nbaMutate((x) => (x[key] = clamp((x[key] || 0) - 10, minV, maxV)), `${label.toUpperCase()} -10`),
          () => nbaMutate((x) => (x[key] = clamp((x[key] || 0) + 10, minV, maxV)), `${label.toUpperCase()} +10`),
          () => nbaMutate((x) => (x[key] = maxV), `${label.toUpperCase()} = ${maxV}`),
          async () => {
            const raw = await ask(`SET ${label.toUpperCase()} (${minV}-${maxV})`, cur);
            const v = raw !== null ? Math.round(parseFloat(raw)) : NaN;
            if (Number.isFinite(v)) nbaMutate((x) => (x[key] = clamp(v, minV, maxV)), `${label.toUpperCase()} = ${clamp(v, minV, maxV)}`);
          },
          "-10",
          "+10",
          String(maxV),
        );
      }
    } else if (sub === "TEAM & DEAL") {
      sec(body, "Contract & Endorsements");
      const curDeal = n && n.contract ? `${n.contract.kind || "Contract"} · ${fmtShort(n.contract.sal)}/yr · ${n.contract.yrs}y` : "No active contract";
      const curEnd = n && n.endorse ? `${n.endorse.brand} · ${fmtShort(n.endorse.pay)}/yr` : "No endorsement";
      note(body, `DEAL: ${curDeal} | ENDORSE: ${curEnd}`);

      const gc = el("div", "um-grid");
      mkBtn(
        gc,
        "SUPERMAX ($65M / 5Y)",
        () =>
          nbaMutate(
            (x) => {
              x.active = true;
              x.retired = false;
              x.stage = "pro";
              x.team = x.team || "LAL";
              x.contract = { kind: "Supermax", sal: 65000000, yrs: 5, two: false };
            },
            "SIGNED $65M/YR SUPERMAX (5 YRS)",
            true,
          ),
        "primary",
      );
      mkBtn(
        gc,
        "MEGA DEAL ($120M / 5Y)",
        () =>
          nbaMutate(
            (x) => {
              x.active = true;
              x.retired = false;
              x.stage = "pro";
              x.team = x.team || "LAL";
              x.contract = { kind: "Supermax", sal: 120000000, yrs: 5, two: false };
            },
            "SIGNED $120M/YR MEGA DEAL",
            true,
          ),
        "on",
      );
      mkBtn(gc, "CUSTOM SALARY...", async () => {
        const raw = await ask("ANNUAL NBA SALARY ($):", n && n.contract ? n.contract.sal : 50000000);
        if (raw === null) return;
        const v = Number(String(raw).replace(/[,\s$]/g, ""));
        if (!Number.isFinite(v) || v < 0) return;
        nbaMutate(
          (x) => {
            x.stage = "pro";
            x.contract = { kind: "Custom Max", sal: Math.round(v), yrs: (x.contract && x.contract.yrs) || 5, two: false };
          },
          `NBA SALARY = ${fmtShort(v)}/YR`,
          true,
        );
      });
      mkBtn(gc, "SIGNATURE SHOE ($50M/Y)", () =>
        nbaMutate((x) => (x.endorse = { brand: "Apex Kicks Signature", pay: 50000000 }), "SIGNED $50M/YR SHOE DEAL"),
      );
      mkBtn(gc, "TEAM 82-0 & STR 99", () =>
        nbaMutate((x) => {
          const ab = x.team || "LAL";
          x.team = ab;
          const lg = ensureNbaLeague(x);
          lg[ab] = { str: 99, w: 82, rs: 0 };
        }, "TEAM STANDINGS SET TO 82-0 (STR 99)"),
      );
      mkBtn(
        gc,
        n && n.retired ? "UN-RETIRE COMEBACK" : "INDUCT HALL OF FAME",
        () => {
          if (n && n.retired) {
            nbaMutate((x) => { x.active = true; x.retired = false; x.stage = "pro"; x.fit = 100; x.inj = null; }, "RETURNED FROM RETIREMENT", true);
          } else {
            nbaMutate((x) => {
              x.legacy = Object.assign({}, x.legacy || {}, { score: 100, hof: true, champs: Math.max(1, x.champs || 0), y: gameYear(), how: "legend" });
            }, "HALL OF FAME LEGACY LOCKED");
          }
        },
        n && n.retired ? "warn" : "",
      );
      body.appendChild(gc);

      sec(body, "Instant Trade (30 NBA Teams)");
      const chips = el("div", "um-chips");
      for (const [cf, lbl] of [["ALL", "ALL (30)"], ["E", "EAST"], ["W", "WEST"]]) {
        const ch = el("button", `um-chip${nbaConfFilter === cf ? " on" : ""}`, lbl);
        ch.type = "button";
        ch.addEventListener("click", () => {
          nbaConfFilter = cf;
          render();
        });
        chips.appendChild(ch);
      }
      body.appendChild(chips);

      const search = el("input", "um-search");
      search.type = "search";
      search.placeholder = "Filter team name or abbr (LAL, BOS, GSW)...";
      search.value = nbaTeamSearch;
      body.appendChild(search);

      const listBox = el("div", "um-list scroll");
      body.appendChild(listBox);

      const populateTeams = () => {
        listBox.replaceChildren();
        const q = nbaTeamSearch.trim().toLowerCase();
        const teams = getNbaTeams().filter((t) => {
          if (nbaConfFilter !== "ALL" && t.conf !== nbaConfFilter) return false;
          if (!q) return true;
          return String(t.name || "").toLowerCase().includes(q) || String(t.abbr || "").toLowerCase().includes(q);
        });
        if (!teams.length) return listBox.appendChild(el("div", "um-item", "No matching NBA teams."));
        const curAbbr = n ? n.team : "";
        teams.forEach((t) => {
          const isCur = curAbbr === t.abbr;
          const row = el("div", `um-item pick${isCur ? " sel" : ""}`);
          row.innerHTML = `<div><strong>${esc(t.name)}</strong> (${esc(t.abbr)})${isCur ? " [CUR]" : ""}<div class="um-meta">${t.conf === "E" ? "Eastern" : "Western"} Conference${t.coach ? ` · Coach ${esc(t.coach)}` : ""}</div></div><span class="um-badge">REP ${t.rep || 75}</span>`;
          row.addEventListener("click", () => {
            nbaMutate(
              (x) => {
                x.active = true;
                x.retired = false;
                x.stage = "pro";
                x.team = t.abbr;
                x.contract = x.contract || { kind: "Max", sal: 45000000, yrs: 4, two: false };
              },
              `TRADED TO ${t.name.toUpperCase()}`,
              true,
            );
          });
          listBox.appendChild(row);
        });
      };
      search.addEventListener("input", () => {
        nbaTeamSearch = search.value;
        populateTeams();
      });
      populateTeams();
    } else if (sub === "TROPHIES") {
      sec(body, "GOAT Legacy Packs");
      const gp = el("div", "um-grid");
      mkBtn(
        gp,
        "GOAT SEASON PACK (+ALL AWARDS)",
        () =>
          nbaMutate((x) => {
            const y = gameYear();
            x.champs = (x.champs || 0) + 1;
            x.allstar = (x.allstar || 0) + 1;
            for (const [k, a] of [
              ["champ", "NBA Champion"],
              ["fmvp", "Finals MVP"],
              ["mvp", "Regular Season MVP"],
              ["dpoy", "Defensive Player of the Year"],
              ["scorer", "NBA Scoring Champion"],
              ["asmvp", "All-Star Game MVP"],
            ]) {
              x.awards.push({ y, a, k });
            }
            x.fame = 100;
          }, "ADDED FULL GOAT SEASON TROPHY PACK"),
        "primary",
      );
      mkBtn(
        gp,
        "+1 RING & +1 ALL-STAR",
        () =>
          nbaMutate((x) => {
            x.champs = (x.champs || 0) + 1;
            x.allstar = (x.allstar || 0) + 1;
            x.awards.push({ y: gameYear(), a: "NBA Champion", k: "champ" });
          }, "+1 NBA CHAMPIONSHIP RING"),
        "on",
      );
      body.appendChild(gp);

      sec(body, "Grant Individual Honors");
      const ga = el("div", "um-grid");
      NBA_TROPHIES.forEach(([k, label]) => {
        mkBtn(ga, `+ ${label.toUpperCase()}`, () =>
          nbaMutate((x) => {
            if (k === "champ") x.champs = (x.champs || 0) + 1;
            if (k === "asmvp") x.allstar = (x.allstar || 0) + 1;
            x.awards.push({ y: gameYear(), a: label, k });
          }, `AWARDED ${label.toUpperCase()}`),
        );
      });
      body.appendChild(ga);

      const list = n && Array.isArray(n.awards) ? n.awards : [];
      sec(body, "Trophy Cabinet", `${list.length}`);
      if (!list.length) {
        note(body, "No NBA honors yet.");
      } else {
        const box = el("div", "um-list scroll");
        list
          .slice()
          .reverse()
          .forEach((aw, revIdx) => {
            const origIdx = list.length - 1 - revIdx;
            const row = el("div", "um-item");
            row.innerHTML = `<div><strong>${esc(aw.a)}</strong><div class="um-meta">${esc(aw.y)} · ${esc(aw.k)}</div></div>`;
            const del = el("button", "um-mini", "DEL");
            del.type = "button";
            del.addEventListener("click", () => {
              nbaMutate((x) => {
                const removed = x.awards.splice(origIdx, 1)[0];
                if (removed && removed.k === "champ" && x.champs > 0) x.champs--;
              }, "REMOVED NBA AWARD");
            });
            row.appendChild(del);
            box.appendChild(row);
          });
        body.appendChild(box);
      }
    }
  }

  function renderSportsTab() {
    const modeBar = el("div", "um-modebar");
    for (const [id, lbl] of [["FOOTBALL", "FOOTBALL"], ["NBA", "NBA CAREER"]]) {
      const b = el("button", `um-modebtn${sportsMode === id ? " on" : ""}`, lbl);
      b.type = "button";
      b.addEventListener("click", () => {
        if (sportsMode === id) return;
        sportsMode = id;
        body.scrollTop = 0;
        render();
      });
      modeBar.appendChild(b);
    }
    body.appendChild(modeBar);
    if (sportsMode === "NBA") renderNbaTab();
    else renderFootballTab();
  }

  // ------------------------------------------------------------------ TAB 3: INVEST (merged invest-cheat.js)
  function getInv(autoInit = false) {
    const s = st();
    if (!s) return null;
    if (window.INVEST && typeof window.INVEST.state === "function") {
      if (s.inv || autoInit) {
        try {
          return window.INVEST.state();
        } catch {
          // fallback
        }
      }
    }
    return s.inv || null;
  }
  function getCatalog(inv) {
    const items = [];
    const seen = new Set();
    const heldSet = new Set((inv && Array.isArray(inv.hold) ? inv.hold : []).filter((h) => h && !h.bond).map((h) => h.id));
    if (window.INVEST && typeof window.INVEST.list === "function") {
      MARKET_TYPES.forEach((type) => {
        try {
          (window.INVEST.list(type) || []).forEach((a) => {
            if (!a || !a.id || seen.has(a.id)) return;
            seen.add(a.id);
            const sec = inv && inv.sec ? inv.sec[a.id] : null;
            if (!sec) return;
            items.push({ id: a.id, name: a.name || a.id, tick: a.tick || a.id, type: a.type || type, asset: a, sec });
          });
        } catch {
          // ignore
        }
      });
    }
    const hasListApi = !!(window.INVEST && typeof window.INVEST.list === "function");
    if (inv && inv.sec) {
      Object.keys(inv.sec).forEach((id) => {
        if (seen.has(id)) return;
        const sec = inv.sec[id];
        if (!isObj(sec)) return;
        if (hasListApi && !sec.dead && !heldSet.has(id)) return;
        let name = id;
        let tick = id;
        const type = sec.state ? "crypto" : "stocks";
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
  function getHeldMap(inv) {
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
  function openAssetTrade(item) {
    if (!item || !item.asset || !window.INVEST || typeof window.INVEST.investCard !== "function") {
      return toast("OPEN ASSETS > INVESTMENTS TO TRADE", false);
    }
    closePanel();
    try {
      window.INVEST.investCard(item.asset);
    } catch {
      if (typeof window.INVEST.open === "function") window.INVEST.open();
    }
  }

  function renderInvestTab() {
    const s = st();
    const inv = getInv(false);
    const sub = subTabs.INVEST;

    const strip = el("div", "um-strip");
    const bank = s ? Number(s.money) || 0 : 0;
    if (!inv) {
      strip.innerHTML = `<span>BANK <strong>${esc(fmtShort(bank))}</strong> · MARKET NOT LOADED</span>`;
      const b = el("button", "um-mini", "INIT");
      b.type = "button";
      b.addEventListener("click", () => {
        getInv(true);
        render();
        toast("INVESTMENT MARKET INITIALIZED");
      });
      strip.appendChild(b);
      body.appendChild(strip);
      return warn(body, "Investment market not initialized in this life. Tap INIT above or open Assets > Investments.");
    }

    const worth = getPortfolioWorth(inv);
    const evCount = Array.isArray(inv.evaded) ? inv.evaded.length : 0;
    const span = el("span");
    span.innerHTML = `PORT <strong>${esc(fmtShort(worth))}</strong> · BANK ${esc(fmtShort(bank))}${evCount ? ` · AUDIT:${evCount}` : ""}`;
    strip.appendChild(span);
    if (window.INVEST && typeof window.INVEST.open === "function") {
      const b = el("button", "um-mini", "OPEN");
      b.type = "button";
      b.addEventListener("click", () => {
        closePanel();
        window.INVEST.open();
      });
      strip.appendChild(b);
    }
    body.appendChild(strip);

    if (sub === "INSIDER") {
      const chips = el("div", "um-chips");
      [
        ["ALL", "All"],
        ["stocks", "Stocks"],
        ["crypto", "Crypto"],
        ["penny", "Penny"],
        ["funds", "Funds"],
      ].forEach(([val, lbl]) => {
        const c = el("button", `um-chip${invInsiderFilter === val ? " on" : ""}`, lbl);
        c.type = "button";
        c.addEventListener("click", () => {
          invInsiderFilter = val;
          render();
        });
        chips.appendChild(c);
      });
      body.appendChild(chips);

      const all = getCatalog(inv).filter((x) => !x.sec.dead && (invInsiderFilter === "ALL" || x.type === invInsiderFilter));
      const heldMap = getHeldMap(inv);

      const riskyHolds = all
        .filter((x) => heldMap.has(x.id) && (Number(x.sec.next) || 0) <= -0.15)
        .sort((a, b) => (Number(a.sec.next) || 0) - (Number(b.sec.next) || 0));
      if (riskyHolds.length) {
        sec(body, "Holdings Crash Alert", `${riskyHolds.length}`);
        const box = el("div", "um-list");
        riskyHolds.forEach((x) => {
          const h = heldMap.get(x.id);
          const row = el("div", "um-item warn-hold");
          row.innerHTML = `<div><strong>${esc(x.name)}</strong> <span class="um-meta">${esc(x.tick)}</span><div class="um-meta">HOLD ${esc(fmtShort(h.value))} · ${esc(fmtPrice(x.sec.price))}</div></div>`;
          const right = el("div", "um-right");
          right.appendChild(el("span", "um-pct neg", fmtPct(x.sec.next)));
          if (x.asset) {
            const tb = el("button", "um-mini", "SELL");
            tb.type = "button";
            tb.addEventListener("click", () => openAssetTrade(x));
            right.appendChild(tb);
          }
          row.appendChild(right);
          box.appendChild(row);
        });
        body.appendChild(box);
      }

      const gainers = all
        .filter((x) => (Number(x.sec.next) || 0) > 0)
        .sort((a, b) => (Number(b.sec.next) || 0) - (Number(a.sec.next) || 0))
        .slice(0, 10);
      sec(body, "Next-Year Top Gainers", "100% EXACT");
      if (!gainers.length) {
        note(body, "No positive gainers in this filter.");
      } else {
        const box = el("div", "um-list");
        gainers.forEach((x) => {
          const row = el("div", "um-item");
          const sb = x.sec.nstate ? ` · ${String(x.sec.nstate).toUpperCase()}` : "";
          row.innerHTML = `<div><strong>${esc(x.name)}</strong>${heldMap.has(x.id) ? " [HELD]" : ""}<div class="um-meta">${esc(x.type.toUpperCase())} · ${esc(fmtPrice(x.sec.price))}${esc(sb)}</div></div>`;
          const right = el("div", "um-right");
          right.appendChild(el("span", "um-pct pos", fmtPct(x.sec.next)));
          if (x.asset) {
            const tb = el("button", "um-mini", "TRADE");
            tb.type = "button";
            tb.addEventListener("click", () => openAssetTrade(x));
            right.appendChild(tb);
          }
          row.appendChild(right);
          box.appendChild(row);
        });
        body.appendChild(box);
      }

      const losers = all
        .filter((x) => (Number(x.sec.next) || 0) < -0.15)
        .sort((a, b) => (Number(a.sec.next) || 0) - (Number(b.sec.next) || 0))
        .slice(0, 6);
      sec(body, "Crash / Rug-Pull Alerts");
      if (!losers.length) {
        note(body, "No major crashes detected.");
      } else {
        const box = el("div", "um-list");
        losers.forEach((x) => {
          const row = el("div", "um-item");
          row.innerHTML = `<div><strong>${esc(x.name)}</strong><div class="um-meta">${esc(x.type.toUpperCase())} · ${esc(fmtPrice(x.sec.price))}</div></div>`;
          row.appendChild(el("span", "um-pct neg", fmtPct(x.sec.next)));
          box.appendChild(row);
        });
        body.appendChild(box);
      }

      if (window.INVEST && window.INVEST.CFG) {
        sec(body, "Financial News Accuracy");
        const acc100 = window.INVEST.CFG.newsAccuracy >= 0.99;
        mkBtn(
          body,
          acc100 ? "NEWS ACCURACY: 100% (ON)" : "UPGRADE FINANCIAL NEWS TO 100%",
          () => {
            if (acc100) {
              window.INVEST.CFG.newsAccuracy = savedNewsAcc;
              toast(`NEWS ACCURACY RESET TO ${Math.round(savedNewsAcc * 100)}%`);
            } else {
              window.INVEST.CFG.newsAccuracy = 1.0;
              toast("FINANCIAL NEWS ACCURACY = 100%");
            }
            render();
          },
          acc100 ? "on" : "warn",
        );
      }
    } else if (sub === "MARKET") {
      sec(body, "Macro Sentiment");
      [
        ["stockHealth", "Stock Market Health"],
        ["bondHealth", "Bond Market Health"],
      ].forEach(([key, lbl]) => {
        const cur = Math.round(Number(inv[key]) || 50);
        const row = el("div", "um-row");
        row.appendChild(el("div", "um-lbl", lbl));
        const step = el("div", "um-step");
        for (const [val, t] of [
          [10, "10"],
          [50, "50"],
          [99, "99"],
        ]) {
          const b = el("button", "", t);
          b.type = "button";
          b.addEventListener("click", () => {
            inv[key] = val;
            refreshGame();
            render();
            toast(`${lbl.toUpperCase()} = ${val}`);
          });
          step.appendChild(b);
        }
        step.insertBefore(el("span", "um-val", String(cur)), step.children[1]);
        row.appendChild(step);
        body.appendChild(row);
      });

      sec(body, "Target Asset (Pump & Dump)");
      const heldMap = getHeldMap(inv);
      const catalog = getCatalog(inv);
      const liveAssets = catalog.filter((x) => !x.sec.dead);
      if (!invSelectedId || !liveAssets.some((x) => x.id === invSelectedId)) {
        const fh = liveAssets.find((x) => heldMap.has(x.id));
        invSelectedId = fh ? fh.id : liveAssets[0] ? liveAssets[0].id : null;
      }

      const chips = el("div", "um-chips");
      [
        ["ALL", "All"],
        ["HELD", `Held (${heldMap.size})`],
        ["stocks", "Stocks"],
        ["crypto", "Crypto"],
        ["penny", "Penny"],
        ["funds", "Funds"],
      ].forEach(([val, lbl]) => {
        const c = el("button", `um-chip${invMarketFilter === val ? " on" : ""}`, lbl);
        c.type = "button";
        c.addEventListener("click", () => {
          invMarketFilter = val;
          render();
        });
        chips.appendChild(c);
      });
      body.appendChild(chips);

      const search = el("input", "um-search");
      search.type = "search";
      search.placeholder = "Search ticker or name (BTC, AAPL...)";
      search.value = invMarketSearch;
      body.appendChild(search);

      const listEl = el("div", "um-list scroll");
      const deckEl = el("div");
      body.append(listEl, deckEl);

      const populateAssets = () => {
        listEl.replaceChildren();
        const q = invMarketSearch.trim().toLowerCase();
        const filtered = liveAssets
          .filter((x) => {
            if (invMarketFilter === "HELD" && !heldMap.has(x.id)) return false;
            if (invMarketFilter !== "ALL" && invMarketFilter !== "HELD" && x.type !== invMarketFilter) return false;
            if (!q) return true;
            return x.name.toLowerCase().includes(q) || x.tick.toLowerCase().includes(q) || x.id.toLowerCase().includes(q);
          })
          .slice(0, 50);
        if (!filtered.length) return listEl.appendChild(el("div", "um-item", "No matching assets."));
        filtered.forEach((x) => {
          const row = el("div", `um-item pick${x.id === invSelectedId ? " sel" : ""}`);
          const nxt = Number(x.sec.next) || 0;
          row.innerHTML = `<div><strong>${esc(x.name)}</strong>${heldMap.has(x.id) ? " [HELD]" : ""}<div class="um-meta">${esc(x.tick)} · ${esc(fmtPrice(x.sec.price))}</div></div><span class="um-pct ${nxt >= 0 ? "pos" : "neg"}">${esc(fmtPct(nxt))}</span>`;
          row.addEventListener("click", () => {
            invSelectedId = x.id;
            populateAssets();
            renderDeck();
          });
          listEl.appendChild(row);
        });
      };

      const renderDeck = () => {
        deckEl.replaceChildren();
        const item = liveAssets.find((x) => x.id === invSelectedId);
        if (!item) return;
        const secObj = item.sec;
        const isCrypto = item.type === "crypto";
        const held = heldMap.get(item.id);

        const card = el("div", "um-card");
        card.innerHTML = `<div style="margin-bottom:8px"><strong>${esc(item.name)}</strong> <span class="um-badge">${esc(item.tick)}</span><div class="um-meta">PRICE ${esc(fmtPrice(secObj.price))} · NEXT ${esc(fmtPct(secObj.next))}${held ? ` · HELD ${esc(fmtShort(held.value))}` : ""}</div></div>`;
        if (item.asset) {
          mkBtn(card, `OPEN TRADE ${item.tick}`, () => openAssetTrade(item), "primary");
        }

        sec(card, "Live Price Manipulation");
        const gl = el("div", "um-grid-3");
        mkBtn(
          gl,
          "CRASH -80%",
          () => {
            applyLivePrice(secObj, secObj.price * 0.2, isCrypto);
            refreshGame();
            render();
            toast(`${item.tick} CRASHED -80% TO ${fmtPrice(secObj.price)}`);
          },
          "danger",
        );
        mkBtn(
          gl,
          "DIP -40%",
          () => {
            applyLivePrice(secObj, secObj.price * 0.6, isCrypto);
            refreshGame();
            render();
            toast(`${item.tick} -40% TO ${fmtPrice(secObj.price)}`);
          },
          "danger",
        );
        mkBtn(
          gl,
          "PUMP 2X",
          () => {
            applyLivePrice(secObj, secObj.price * 2, isCrypto);
            refreshGame();
            render();
            toast(`${item.tick} PUMPED 2X TO ${fmtPrice(secObj.price)}`);
          },
          "on",
        );
        mkBtn(
          gl,
          "MOON 5X",
          () => {
            applyLivePrice(secObj, secObj.price * 5, isCrypto);
            refreshGame();
            render();
            toast(`${item.tick} PUMPED 5X TO ${fmtPrice(secObj.price)}`);
          },
          "on",
        );
        mkBtn(
          gl,
          "WHALE 10X",
          () => {
            applyLivePrice(secObj, secObj.price * 10, isCrypto);
            refreshGame();
            render();
            toast(`${item.tick} PUMPED 10X TO ${fmtPrice(secObj.price)}`);
          },
          "warn",
        );
        mkBtn(gl, "SET PRICE...", async () => {
          const raw = await ask(`SET LIVE PRICE FOR ${item.tick} ($)`, secObj.price);
          const n = raw !== null ? parseFloat(raw) : NaN;
          if (Number.isFinite(n) && n > 0) {
            applyLivePrice(secObj, n, isCrypto);
            refreshGame();
            render();
            toast(`${item.tick} PRICE = ${fmtPrice(secObj.price)}`);
          }
        });
        card.appendChild(gl);

        sec(card, "Rig Next-Year Return");
        const gn = el("div", "um-grid-3");
        mkBtn(
          gn,
          "RIG +150%",
          () => {
            applyNextReturn(secObj, 1.5, isCrypto);
            render();
            toast(`${item.tick} NEXT = +150%`);
          },
          "on",
        );
        mkBtn(
          gn,
          "MANIA +400%",
          () => {
            applyNextReturn(secObj, 4.0, isCrypto);
            render();
            toast(`${item.tick} NEXT = +400%`);
          },
          "on",
        );
        mkBtn(
          gn,
          "CRASH -75%",
          () => {
            applyNextReturn(secObj, -0.75, isCrypto);
            render();
            toast(`${item.tick} NEXT = -75%`);
          },
          "danger",
        );
        mkBtn(
          gn,
          "CUSTOM NEXT %...",
          async () => {
            const raw = await ask(`NEXT RETURN % FOR ${item.tick}`, Math.round((secObj.next || 0) * 100));
            const pct = raw !== null ? parseFloat(raw) : NaN;
            if (Number.isFinite(pct)) {
              applyNextReturn(secObj, pct / 100, isCrypto);
              render();
              toast(`${item.tick} NEXT = ${fmtPct(secObj.next)}`);
            }
          },
          "wide",
        );
        card.appendChild(gn);
        if (isCrypto) note(card, "Historical crypto (<=2026) uses real price table on Age Up; use Live Price before trading for instant effect.");
        deckEl.appendChild(card);
      };

      search.addEventListener("input", () => {
        invMarketSearch = search.value;
        populateAssets();
      });
      populateAssets();
      renderDeck();

      const deadList = catalog.filter((x) => x.sec && x.sec.dead);
      if (deadList.length) {
        sec(body, "Revive Failed Assets", String(deadList.length));
        const dBox = el("div", "um-list scroll");
        deadList.slice(0, 20).forEach((x) => {
          const row = el("div", "um-item");
          row.innerHTML = `<div><strong>${esc(x.name)}</strong><div class="um-meta">${esc(x.tick)} · FAILED</div></div>`;
          const rb = el("button", "um-mini", "REVIVE");
          rb.type = "button";
          rb.addEventListener("click", () => {
            applyLivePrice(x.sec, x.type === "crypto" ? 1 : 5, x.type === "crypto");
            x.sec.nstate = "recovery";
            x.sec.next = 0.5;
            refreshGame();
            render();
            toast(`REVIVED ${x.tick}`);
          });
          row.appendChild(rb);
          dBox.appendChild(row);
        });
        body.appendChild(dBox);
      }
    } else if (sub === "SHIELD") {
      const evaded = Array.isArray(inv.evaded) ? inv.evaded : [];
      const auditChance = Math.min(60, evaded.length * 12);
      const evadedTax = evaded.reduce((sum, e) => sum + (Number(e.tax) || 0), 0);
      const taxZero = window.INVEST && window.INVEST.CFG && window.INVEST.CFG.taxRate === 0;

      sec(body, "Tax Shield & Anti-Audit");
      const tc = el("div", "um-card");
      tc.innerHTML = `<div class="um-meta" style="margin-bottom:8px;color:#d6dce6">EVASION CASES: <b>${evaded.length}</b> · AUDIT RISK: <b style="color:${auditChance ? "#f87171" : "#4ade80"}">${auditChance}%</b>${evadedTax ? ` · OWED: <b>${esc(fmtShort(evadedTax))}</b>` : ""}</div>`;
      const gt = el("div", "um-grid");
      mkBtn(
        gt,
        evaded.length ? `WIPE ${evaded.length} AUDIT CASES` : "AUDIT TRAIL CLEAN (0)",
        () => {
          inv.evaded = [];
          render();
          toast("TAX EVASION TRAIL WIPED");
        },
        (evaded.length ? "warn " : "on ") + "wide",
      );
      mkBtn(
        gt,
        `AUTO-WIPE: ${autoTaxShield ? "ON" : "OFF"}`,
        () => {
          autoTaxShield = !autoTaxShield;
          if (autoTaxShield) inv.evaded = [];
          paintFab();
          render();
          toast(`AUTO-WIPE AUDIT ${autoTaxShield ? "ON" : "OFF"}`);
        },
        autoTaxShield ? "on" : "",
      );
      if (window.INVEST && window.INVEST.CFG) {
        mkBtn(
          gt,
          `TAX HAVEN 0%: ${taxZero ? "ON" : "OFF"}`,
          () => {
            if (taxZero) {
              window.INVEST.CFG.taxRate = savedTaxRate;
              toast(`TAX RATE RESTORED (${(savedTaxRate * 100).toFixed(1)}%)`);
            } else {
              window.INVEST.CFG.taxRate = 0;
              toast("TAX HAVEN 0% ACTIVE");
            }
            paintFab();
            render();
          },
          taxZero ? "on" : "",
        );
      }
      tc.appendChild(gt);
      body.appendChild(tc);

      sec(body, "Financial Advisor");
      if (inv.adv && inv.adv.p) {
        const adv = inv.adv;
        const ac = el("div", "um-card");
        ac.innerHTML = `<div class="um-meta" style="margin-bottom:8px;color:#d6dce6">ADVISOR: <b>${esc(adv.p.first)} ${esc(adv.p.last)}</b> · FEE: <b>${((Number(adv.fee) || 0) * 100).toFixed(1)}%</b> · REL: <b>${Math.round(Number(adv.p.rel) || 0)}%</b></div>`;
        const ga = el("div", "um-grid");
        mkBtn(
          ga,
          "SET FEE 0%",
          () => {
            adv.fee = 0;
            render();
            toast("ADVISOR FEE = 0%");
          },
          adv.fee === 0 ? "on" : "",
        );
        mkBtn(
          ga,
          "MAX REL + ANTI-RESIGN",
          () => {
            adv.p.rel = 100;
            adv.warn = 0;
            adv.lowYears = 0;
            render();
            toast("ADVISOR REL 100% + ANTI-RESIGN");
          },
          "on",
        );
        ac.appendChild(ga);
        body.appendChild(ac);
      } else {
        mkBtn(body, "OPEN FINANCIAL ADVISOR", () => {
          if (window.INVEST && typeof window.INVEST.openAdvisor === "function") {
            closePanel();
            window.INVEST.openAdvisor();
          } else toast("OPEN ASSETS > INVESTMENTS > ADVISOR", false);
        });
      }

      const bonds = (inv.hold || []).filter((h) => h && h.bond);
      sec(body, "Bonds Protection", `${bonds.length} ACTIVE`);
      if (!bonds.length) {
        note(body, "No active bonds held.");
      } else {
        const gb = el("div", "um-grid");
        mkBtn(
          gb,
          "ZERO DEFAULT RISK (0%)",
          () => {
            bonds.forEach((b) => {
              if (b.bond) b.bond.def = 0;
            });
            render();
            toast(`DEFAULT RISK = 0% FOR ${bonds.length} BONDS`);
          },
          "on",
        );
        mkBtn(
          gb,
          "MATURE NEXT AGE UP",
          () => {
            const nextAge = (Number(s && s.age) || 18) + 1;
            bonds.forEach((b) => {
              b.mat = Math.min(Number(b.mat) || nextAge, nextAge);
            });
            render();
            toast("ALL BONDS SET TO MATURE NEXT YEAR");
          },
          "warn",
        );
        body.appendChild(gb);
      }
    }
  }

  // ------------------------------------------------------------------ TAB 4: BIZ (Business Empire)
  function getEmpire(autoInit = false) {
    const s = st();
    if (!s) return null;
    if (window.FL_EMP && typeof window.FL_EMP.state === "function" && (s.empire || autoInit)) {
      try {
        return window.FL_EMP.state();
      } catch {
        // fallback
      }
    }
    if (!isObj(s.empire)) {
      if (!autoInit) return null;
      s.empire = { cos: [], market: [], rivals: {}, eco: 1, tickAge: -1, mktYear: -1, nid: 1 };
    }
    const e = s.empire;
    if (!Array.isArray(e.cos)) e.cos = [];
    if (!Array.isArray(e.market)) e.market = [];
    if (!isObj(e.rivals)) e.rivals = {};
    if (typeof e.eco !== "number") e.eco = 1;
    return e;
  }
  function bizCoValue(c) {
    if (window.FL_EMP && typeof window.FL_EMP.myValue === "function") {
      try {
        return Number(window.FL_EMP.myValue(c)) || 0;
      } catch {
        // fallback
      }
    }
    return Math.max(0, (Number(c.cash) || 0) - (Number(c.debt) || 0) + (Number(c.locs) || 1) * 250000) * (Number(c.own) || 1);
  }
  function godCompany(c) {
    c.stage = 3;
    c.locs = Math.max(Number(c.locs) || 1, 50);
    c.rep = 100;
    c.debt = 0;
    c.cash = Math.max(Number(c.cash) || 0, 50000000);
    c.own = 1;
    c.mkt = 2;
    c.union = false;
    c.neg = 0;
    if (!isObj(c.mgr)) c.mgr = { ops: 3, mkt: 3, fin: 3 };
    else c.mgr.ops = c.mgr.mkt = c.mgr.fin = 3;
    if (!isObj(c.hype)) c.hype = {};
    if (Array.isArray(c.stock)) c.stock.forEach((f) => (c.hype[f] = 100));
  }

  function renderBizTab() {
    const s = st();
    if (!s) return warn(body, "No active life loaded.");
    const e = getEmpire(false);
    const cos = e && Array.isArray(e.cos) ? e.cos : [];
    const sub = subTabs.BIZ;

    const totalStake = cos.reduce((acc, c) => acc + bizCoValue(c), 0);
    const ecoVal = e && typeof e.eco === "number" ? e.eco : 1;
    const strip = el("div", "um-strip");
    strip.innerHTML = `<span><strong>${cos.length} CO</strong> · STAKE ${fmtShort(totalStake)} · ECO ${ecoVal.toFixed(2)}X${bizEcoLock !== null ? " [LOCK]" : ""}</span>`;
    if (window.FL_EMP && typeof window.FL_EMP.open === "function") {
      const ob = el("button", "um-mini", "OPEN");
      ob.type = "button";
      ob.addEventListener("click", () => {
        closePanel();
        window.FL_EMP.open();
      });
      strip.appendChild(ob);
    }
    body.appendChild(strip);

    if (sub === "EMPIRE") {
      sec(body, "Empire Bulk Controls");
      const gb = el("div", "um-grid");
      mkBtn(
        gb,
        "GOD ALL COMPANIES",
        () => {
          const emp = getEmpire(true);
          if (!emp || !emp.cos.length) return toast("NO COMPANIES OWNED YET", false);
          emp.cos.forEach(godCompany);
          refreshGame();
          render();
          toast(`GOD MODE APPLIED TO ${emp.cos.length} COMPAN${emp.cos.length === 1 ? "Y" : "IES"}`);
        },
        "primary",
      );
      mkBtn(
        gb,
        "FORCE HARVEST (TICK)",
        () => {
          if (window.FL_EMP && typeof window.FL_EMP.tick === "function") {
            try {
              if (bizEcoLock !== null && e) e.eco = bizEcoLock;
              window.FL_EMP.tick();
              if (bizEcoLock !== null && e) e.eco = bizEcoLock;
              refreshGame();
              render();
              toast("FORCED YEARLY EMPIRE HARVEST");
            } catch {
              toast("EMPIRE TICK FAILED (NEED AGE 18+)", false);
            }
          } else {
            toast("FL_EMP MODULE NOT LOADED", false);
          }
        },
        "on",
      );
      body.appendChild(gb);

      if (!cos.length) {
        return warn(body, "No Business Empire companies yet. Start or buy one via Business > Business Empire (age 18+), or discount listings in BIZ > MARKET.");
      }

      if (!cos.some((c) => c.id === bizSelectedId)) bizSelectedId = cos[0].id;
      sec(body, "Select Company", `${cos.length}`);
      const list = el("div", "um-list scroll");
      cos.forEach((c) => {
        const isSel = c.id === bizSelectedId;
        const row = el("div", `um-item pick${isSel ? " sel" : ""}`);
        row.innerHTML = `<div><strong>${esc(c.name)}</strong>${c.pub ? " [IPO]" : ""}<div class="um-meta">${esc(BIZ_STAGES[c.stage] || "Local")} · ${c.locs} loc · Rep ${Math.round(c.rep || 0)} · Own ${Math.round((c.own || 0) * 100)}%</div></div><span class="um-badge">${fmtShort(bizCoValue(c))}</span>`;
        row.addEventListener("click", () => {
          bizSelectedId = c.id;
          render();
        });
        list.appendChild(row);
      });
      body.appendChild(list);

      const c = cos.find((x) => x.id === bizSelectedId) || cos[0];
      sec(body, `Editor: ${c.name}`);
      const ga = el("div", "um-grid");
      mkBtn(ga, "GOD THIS COMPANY", () => { godCompany(c); refreshGame(); render(); toast(`${c.name.toUpperCase()} MAXED`); }, "primary");
      mkBtn(ga, "+$50M CO CASH", () => { c.cash = (Number(c.cash) || 0) + 5e7; refreshGame(); render(); toast("COMPANY CASH +$50M"); }, "on");
      mkBtn(ga, "+$500M CO CASH", () => { c.cash = (Number(c.cash) || 0) + 5e8; refreshGame(); render(); toast("COMPANY CASH +$500M"); });
      mkBtn(ga, "WIPE DEBT ($0)", () => { c.debt = 0; c.neg = 0; refreshGame(); render(); toast("COMPANY DEBT WIPED"); }, "warn");
      mkBtn(ga, "100% OWNERSHIP", () => { c.own = 1; refreshGame(); render(); toast("OWNERSHIP = 100%"); });
      mkBtn(ga, c.pub ? "DELIST (PRIVATE)" : "FORCE IPO (PUBLIC)", () => {
        c.pub = !c.pub;
        if (c.pub && !c.shares) c.shares = 1e6;
        refreshGame();
        render();
        toast(c.pub ? "COMPANY TAKEN PUBLIC (IPO)" : "COMPANY TAKEN PRIVATE");
      });
      mkBtn(ga, "MAX MANAGERS (3/3/3)", () => {
        c.mgr = { ops: 3, mkt: 3, fin: 3 };
        refreshGame();
        render();
        toast("ALL EXECUTIVES SET TO LVL 3");
      });
      mkBtn(ga, "HYPE 100 + NO UNION", () => {
        c.union = false;
        if (!isObj(c.hype)) c.hype = {};
        if (Array.isArray(c.stock)) c.stock.forEach((f) => (c.hype[f] = 100));
        c.rep = 100;
        refreshGame();
        render();
        toast("PRODUCT HYPE 100 & UNION CLEARED");
      });
      body.appendChild(ga);

      stepperRow(
        body,
        "Locations",
        String(c.locs || 1),
        () => { c.locs = Math.max(1, (Number(c.locs) || 1) - 5); refreshGame(); render(); },
        () => { c.locs = (Number(c.locs) || 1) + 10; refreshGame(); render(); },
        () => { c.locs = (Number(c.locs) || 1) + 50; refreshGame(); render(); },
        async () => {
          const raw = await ask("SET LOCATIONS COUNT:", c.locs || 1);
          const v = raw !== null ? Math.round(parseFloat(raw)) : NaN;
          if (Number.isFinite(v) && v >= 1) { c.locs = clamp(v, 1, 10000); refreshGame(); render(); }
        },
        "-5",
        "+10",
        "+50",
      );

      sec(body, "Stage & Dividend");
      const gs = el("div", "um-grid-4");
      BIZ_STAGES.forEach((stName, idx) => {
        mkBtn(gs, stName.toUpperCase(), () => { c.stage = idx; refreshGame(); render(); toast(`STAGE = ${stName.toUpperCase()}`); }, c.stage === idx ? "on" : "");
      });
      body.appendChild(gs);

      const gd = el("div", "um-grid-3");
      for (const [p, lbl] of [[0, "DIV 0%"], [0.5, "DIV 50%"], [1, "DIV 100%"]]) {
        mkBtn(gd, lbl, () => { c.pay = p; refreshGame(); render(); toast(`DIVIDEND PAYOUT = ${Math.round(p * 100)}%`); }, Math.abs((c.pay || 0) - p) < 0.05 ? "on" : "");
      }
      body.appendChild(gd);

      mkGroup(body, "Raw Company Fields", (inner) => {
        valueRow(inner, c, "name", "Company Name");
        valueRow(inner, c, "rep", "Reputation");
        valueRow(inner, c, "cash", "Company Cash");
        valueRow(inner, c, "debt", "Company Debt");
        valueRow(inner, c, "mkt", "Marketing (0-2)");
      });
    } else if (sub === "MARKET") {
      sec(body, "Economy Multiplier");
      const ge = el("div", "um-grid");
      for (const [val, lbl] of [
        [0.75, "RECESSION (0.75X)"],
        [1.0, "NORMAL (1.00X)"],
        [1.25, "BOOM (1.25X)"],
        [1.5, "HYPER BOOM (1.50X)"],
      ]) {
        mkBtn(
          ge,
          lbl,
          () => {
            const emp = getEmpire(true);
            emp.eco = val;
            if (bizEcoLock !== null) bizEcoLock = val;
            refreshGame();
            render();
            toast(`ECONOMY SET TO ${val.toFixed(2)}X`);
          },
          Math.abs(ecoVal - val) < 0.03 ? (val >= 1.2 ? "on" : "warn") : "",
        );
      }
      body.appendChild(ge);

      mkBtn(
        body,
        `LOCK ECONOMY ACROSS AGE UP: ${bizEcoLock !== null ? `ON (${bizEcoLock.toFixed(2)}X)` : "OFF"}`,
        () => {
          const emp = getEmpire(true);
          if (bizEcoLock !== null) {
            bizEcoLock = null;
            toast("ECONOMY LOCK DISABLED");
          } else {
            bizEcoLock = emp.eco || 1.25;
            toast(`ECONOMY LOCKED AT ${bizEcoLock.toFixed(2)}X`);
          }
          paintFab();
          render();
        },
        bizEcoLock !== null ? "warn" : "",
      );

      sec(body, "Rivals & Market Listings");
      const gm = el("div", "um-grid");
      mkBtn(
        gm,
        "CRUSH ALL RIVALS (STR=1)",
        () => {
          const emp = getEmpire(true);
          let count = 0;
          Object.values(emp.rivals || {}).forEach((arr) => {
            if (!Array.isArray(arr)) return;
            arr.forEach((r) => {
              if (!isObj(r)) return;
              r.strength = 1;
              r.locs = 1;
              count++;
            });
          });
          refreshGame();
          render();
          toast(count ? `CRUSHED ${count} RIVALS TO STR 1 / 1 LOC` : "NO RIVALS SPAWNED YET", !!count);
        },
        "primary",
      );
      mkBtn(
        gm,
        "DISCOUNT LISTINGS (-90%)",
        () => {
          const emp = getEmpire(true);
          if (!emp.market.length && window.FL_EMP && typeof window.FL_EMP.makeListing === "function") {
            while (emp.market.length < 9) emp.market.push(window.FL_EMP.makeListing());
          }
          emp.market.forEach((l) => {
            l.ask = Math.max(100, Math.round((Number(l.ask) || 10000) * 0.1));
            l.motive = 1;
            l.issues = [];
            l.dd = true;
          });
          refreshGame();
          render();
          toast(`DISCOUNTED ${emp.market.length} LISTINGS (-90% & CLEAN)`);
        },
        "on",
      );
      mkBtn(
        gm,
        "ALL LISTINGS = $1",
        () => {
          const emp = getEmpire(true);
          if (!emp.market.length && window.FL_EMP && typeof window.FL_EMP.makeListing === "function") {
            while (emp.market.length < 9) emp.market.push(window.FL_EMP.makeListing());
          }
          emp.market.forEach((l) => {
            l.ask = 1;
            l.motive = 1;
            l.issues = [];
            l.dd = true;
          });
          refreshGame();
          render();
          toast(`SET ${emp.market.length} MARKET LISTINGS TO $1`);
        },
        "warn",
      );
      mkBtn(gm, "REFRESH 9 LISTINGS", () => {
        const emp = getEmpire(true);
        if (window.FL_EMP && typeof window.FL_EMP.makeListing === "function") {
          emp.market = [];
          for (let i = 0; i < 9; i++) emp.market.push(window.FL_EMP.makeListing());
          refreshGame();
          render();
          toast("GENERATED 9 FRESH LISTINGS");
        } else {
          toast("FL_EMP NOT AVAILABLE", false);
        }
      });
      body.appendChild(gm);

      const mList = e && Array.isArray(e.market) ? e.market : [];
      note(body, `Market listings currently available: ${mList.length}. Discounting clears lawsuits/hidden debts and sets seller motive to eager.`);
    }
  }

  // ------------------------------------------------------------------ TAB 5: CASINO (Always Win, VIP Cap, Neko Luck)
  function syncCasinoBaseline() {
    const s = st();
    if (!s) return;
    const stamp = `${s.lifeId || ""}|${s.first || ""}|${s.birthYear || ""}`;
    if (stamp !== casinoLifeStamp) {
      casinoLifeStamp = stamp;
      lastCasinoLife = Number(s.casinoLife) || 0;
      lastFlippedWin = null;
    }
  }
  function isNekoActive() {
    if (casinoNekoLuck) return true;
    const s = st();
    if (s && s.neko) return true;
    try {
      return typeof window.nekoLuck === "function" && !!window.nekoLuck();
    } catch {
      return false;
    }
  }
  function applyNekoState(enable) {
    const s = st();
    if (!s) return;
    if (enable) {
      if (!hasSavedNeko) {
        hasSavedNeko = true;
        savedStateNeko = own(s, "neko") ? s.neko : undefined;
      }
      s.neko = true;
    } else if (hasSavedNeko) {
      if (savedStateNeko === undefined) delete s.neko;
      else s.neko = savedStateNeko;
      hasSavedNeko = false;
      savedStateNeko = undefined;
    }
  }
  function rewriteCasinoLostLog(text, profit) {
    const str = String(text || "").trim();
    if (/^I lost\b/i.test(str) && /(?:\bat\b|\bon a hand of blackjack\b)/i.test(str)) {
      return str.replace(/^I lost\s+.+?(?=\s+(?:at|on)\b)/i, `I won ${fmtMoney(profit)}`);
    }
    if (/^Perd[ií]\b/i.test(str) && /\ben\b/i.test(str)) {
      return str.replace(/^Perd[ií]\s+.+?(?=\s+en\b)/i, `Gané ${fmtMoney(profit)}`);
    }
    if (/^(?:Saya|Aku)\s+kalah\b/i.test(str) && /\bdi\b/i.test(str)) {
      return str.replace(/^(Saya|Aku)\s+kalah\s+.+?(?=\s+di\b)/i, `$1 menang ${fmtMoney(profit)}`);
    }
    return null;
  }
  function rewriteCasinoLostNotice(text, profit) {
    const str = String(text || "");
    if (!/You lost\b/i.test(str)) return null;
    const out = /\s+(?:at|on)\b/i.test(str)
      ? str.replace(/You lost\s+.+?(?=\s+(?:at|on)\b)/i, `You won ${fmtMoney(profit)}`)
      : str.replace(/You lost\s+\S+/i, `You won ${fmtMoney(profit)}`);
    return out.replace(/\.$/, "!");
  }
  function patchCasinoLogDom() {
    if (!active || !casinoAlwaysWin) return;
    checkCasinoAlwaysWin();
    if (!lastFlippedWin || lastFlippedWin.logUsed || Date.now() - lastFlippedWin.at > 5000) return;
    const logEl = document.getElementById("log");
    if (!logEl) return;
    const ps = logEl.querySelectorAll("p");
    for (let i = ps.length - 1; i >= Math.max(0, ps.length - 4); i--) {
      const p = ps[i];
      if (!p || p.dataset.jkWinLog) continue;
      const rewritten = rewriteCasinoLostLog(p.textContent, lastFlippedWin.profit);
      if (rewritten) {
        p.dataset.jkWinLog = "1";
        p.textContent = rewritten;
        lastFlippedWin.logUsed = true;
        try {
          if (typeof window.blSaveLife === "function") Promise.resolve(window.blSaveLife()).catch(() => {});
          else if (typeof saveLife === "function") Promise.resolve(saveLife()).catch(() => {});
        } catch {
          // ignore
        }
        break;
      }
    }
  }
  function checkCasinoAlwaysWin() {
    const s = st();
    if (!s) return null;
    syncCasinoBaseline();
    const cur = Number(s.casinoLife) || 0;
    if (!active || !casinoAlwaysWin || s.dead || insideCasinoAdjust) {
      lastCasinoLife = cur;
      return null;
    }
    const delta = cur - lastCasinoLife;
    if (delta < 0) {
      insideCasinoAdjust = true;
      try {
        const lost = -delta;
        const nekoFactor = isNekoActive() ? 1.2 : 1;
        const profit = Math.max(1, Math.round(lost * Math.max(1, casinoWinMult - 1) * nekoFactor));
        const totalAdd = lost + profit;
        s.money = Math.min(Number.MAX_SAFE_INTEGER, (Number(s.money) || 0) + totalAdd);
        s.casinoLife = cur + totalAdd;
        lastCasinoLife = s.casinoLife;
        lastFlippedWin = { lost, profit, at: Date.now(), noticeUsed: false, logUsed: false };
        return lastFlippedWin;
      } finally {
        insideCasinoAdjust = false;
      }
    }
    lastCasinoLife = cur;
    return null;
  }
  function patchCasinoModalDom() {
    if (!active) return;
    const evEl = document.getElementById("ev");
    if (!evEl) return;
    const s = st();
    // 1. VIP High-Roller Bet Limit unlock on #cgRange or native blackjack .gm-range
    if (s && casinoBetCap > 1e7) {
      const range = evEl.querySelector("#cgRange, input.gm-range");
      if (range) {
        const bank = Math.max(10, Math.floor(Number(s.money) || 0));
        const cap = Math.max(10, Math.min(bank, casinoBetCap));
        const step = cap >= 1e9 ? 1e6 : cap >= 1e7 ? 1e5 : cap >= 1e6 ? 1e3 : cap >= 1e4 ? 100 : 10;
        const alignedMax = Math.max(step, Math.floor(cap / step) * step);
        if (Number(range.max) < alignedMax) {
          range.max = String(alignedMax);
          range.step = String(step);
        }
      }
    }
    // 2. Always Win result banner + life log rewrite inside #cgEnd / Blackjack
    if (casinoAlwaysWin) {
      checkCasinoAlwaysWin();
      patchCasinoLogDom();
      if (lastFlippedWin && Date.now() - lastFlippedWin.at < 2500) {
        const resEl = evEl.querySelector("#cgEnd .bj-result, .bj-result");
        if (resEl && !resEl.dataset.jkWinPatched) {
          const txt = String(resEl.textContent || "");
          if (/lost|lose|bust|fold|no prize|so close|dealer wins/i.test(txt)) {
            resEl.dataset.jkWinPatched = "1";
            resEl.textContent = `YOU WON! (+${fmtMoney(lastFlippedWin.profit)})`;
            resEl.style.color = "#0b8a3c";
          }
        }
      }
    }
  }

  function renderCasinoTab() {
    const s = st();
    if (!s) return warn(body, "No active life loaded.");
    syncCasinoBaseline();

    const lifePL = Number(s.casinoLife) || 0;
    const capItem = CASINO_CAPS.find((x) => x[0] === casinoBetCap) || CASINO_CAPS[0];
    const strip = el("div", "um-strip");
    strip.innerHTML = `<span>P/L: <strong>${lifePL >= 0 ? "+" : ""}${fmtShort(lifePL)}</strong> · CAP ${capItem[1]} · WIN:${casinoAlwaysWin ? `${casinoWinMult}X` : "OFF"}</span>`;
    if (typeof window.openCasinoGames === "function") {
      const ob = el("button", "um-mini", "CASINO");
      ob.type = "button";
      ob.addEventListener("click", () => {
        closePanel();
        window.openCasinoGames();
      });
      strip.appendChild(ob);
    }
    body.appendChild(strip);

    sec(body, "Always Win Engine");
    mkBtn(
      body,
      `ALWAYS WIN: ${casinoAlwaysWin ? `ON (${casinoWinMult}X PAYOUT)` : "OFF (NORMAL HOUSE ODDS)"}`,
      () => {
        casinoAlwaysWin = !casinoAlwaysWin;
        lastCasinoLife = Number(s.casinoLife) || 0;
        lastFlippedWin = null;
        paintFab();
        render();
        toast(casinoAlwaysWin ? `CASINO ALWAYS WIN ON (${casinoWinMult}X)` : "CASINO ALWAYS WIN OFF");
      },
      casinoAlwaysWin ? "on" : "",
    );

    const gMult = el("div", "um-grid-4");
    CASINO_WIN_MULTS.forEach(([m, lbl]) => {
      mkBtn(
        gMult,
        lbl,
        () => {
          casinoWinMult = m;
          if (!casinoAlwaysWin) {
            casinoAlwaysWin = true;
            lastCasinoLife = Number(s.casinoLife) || 0;
          }
          paintFab();
          render();
          toast(`ALWAYS WIN MULTIPLIER = ${lbl}`);
        },
        casinoAlwaysWin && casinoWinMult === m ? "on" : "",
      );
    });
    body.appendChild(gMult);
    note(body, "Converts any losing casino round (Roulette, Slots, High-Low, Craps, Keno, Sportsbook, Texas Hold'em & Blackjack) into an instant win with your chosen multiplier. Natural jackpots keep full payout.");

    sec(body, "Golden Neko & VIP High-Roller Limit");
    mkBtn(
      body,
      `GOLDEN NEKO LUCK (+20% PROFIT): ${casinoNekoLuck ? "ON" : "OFF"}`,
      () => {
        casinoNekoLuck = !casinoNekoLuck;
        applyNekoState(casinoNekoLuck);
        paintFab();
        render();
        toast(casinoNekoLuck ? "GOLDEN NEKO LUCK (+20%) ENABLED" : "GOLDEN NEKO LUCK DISABLED");
      },
      casinoNekoLuck ? "on" : "",
    );

    const gCap = el("div", "um-grid-3");
    CASINO_CAPS.forEach(([cap, lbl]) => {
      mkBtn(
        gCap,
        `CAP ${lbl}`,
        () => {
          casinoBetCap = cap;
          paintFab();
          render();
          toast(`VIP BET CAP = ${lbl}`);
        },
        casinoBetCap === cap ? (cap > 1e7 ? "warn" : "on") : "",
      );
    });
    body.appendChild(gCap);

    sec(body, "Quick Launch Tables");
    const gLaunch = el("div", "um-grid");
    CASINO_GAMES.forEach(([key, label]) => {
      mkBtn(gLaunch, label, () => {
        if (window.FL_CASINO_API && typeof window.FL_CASINO_API.start === "function") {
          closePanel();
          try {
            window.FL_CASINO_API.start(key);
          } catch {
            openPanel();
            toast(`FAILED TO LAUNCH ${label}`, false);
          }
        } else {
          toast("FL_CASINO_API NOT LOADED", false);
        }
      });
    });
    if (typeof window.openCasinoGames === "function") {
      mkBtn(gLaunch, "ALL CASINO GAMES", () => {
        closePanel();
        window.openCasinoGames();
      }, "primary");
    }
    body.appendChild(gLaunch);

    sec(body, "Casino Record & Detox");
    const gRec = el("div", "um-grid");
    mkBtn(gRec, "RESET RECORD ($0)", () => {
      s.casinoLife = 0;
      lastCasinoLife = 0;
      refreshGame();
      render();
      toast("CASINO LIFETIME RECORD RESET TO $0");
    });
    mkBtn(gRec, "SET RECORD +$1B", () => {
      s.casinoLife = 1e9;
      lastCasinoLife = 1e9;
      refreshGame();
      render();
      toast("CASINO LIFETIME RECORD = +$1B");
    }, "on");
    mkBtn(
      gRec,
      "DETOX GAMBLING ADDICTION",
      () => {
        const re = /gambl/i;
        const cleanArr = (arr) => (Array.isArray(arr) ? arr.filter((x) => !re.test(String(isObj(x) ? x.name || x.id || x.t || "" : x))) : arr);
        if (Array.isArray(s.conds)) s.conds = cleanArr(s.conds);
        if (Array.isArray(s.ills)) s.ills = cleanArr(s.ills);
        if (Array.isArray(s.addictions)) s.addictions = cleanArr(s.addictions);
        if (isObj(s.mh) && Array.isArray(s.mh.conds)) s.mh.conds = cleanArr(s.mh.conds);
        if (typeof s.gambleAddict !== "undefined") s.gambleAddict = false;
        refreshGame();
        render();
        toast("CLEARED GAMBLING ADDICTION FLAGS");
      },
      "wide warn",
    );
    body.appendChild(gRec);
  }

  // ------------------------------------------------------------------ TAB 6: LIFE (CHAR, PEOPLE, MONEY, ASSETS, CAREERS, EDU, LICENSES, SCREENS)
  const personName = (p) =>
    `${[p.first, p.last].filter(Boolean).join(" ") || p.name || "Unnamed NPC"} · ${p.role || p.kind || (p.dead ? "Deceased" : "Contact")}${p.dead ? " [DEAD]" : ""}`;
  const assetName = (p) => String(p.title || p.name || [p.make, p.model].filter(Boolean).join(" ") || p.type || "Owned item");
  const licenseMap = (o) => isObj(o) && !Array.isArray(o);
  function ownsLicense(id) {
    const s = st();
    if (!s) return false;
    if (id === "car") return !!s.license;
    if (id === "hunt") return s.huntLicense === s.age;
    return licenseMap(s.licenses) && own(s.licenses, id) && !!s.licenses[id];
  }
  function grantLicenses(ids) {
    const s = st();
    if (!s) return 0;
    const requested = [...new Set(ids)].filter((id) => LICENSES.some((l) => l[0] === id) && !ownsLicense(id));
    const changes = [];
    const year = gameYear();
    if (requested.includes("car")) changes.push([s, "license", true]);
    if (requested.includes("hunt") && Number.isFinite(s.age)) changes.push([s, "huntLicense", s.age]);
    const extra = requested.filter((id) => id !== "car" && id !== "hunt");
    if (extra.length) {
      if (licenseMap(s.licenses)) {
        for (const id of extra) changes.push([s.licenses, id, { year }]);
      } else if (s.licenses == null) {
        changes.push([s, "licenses", Object.fromEntries(extra.map((id) => [id, { year }]))]);
      } else return 0;
      if (licenseMap(s.licProg)) {
        for (const id of extra) {
          const p = s.licProg[id];
          if (licenseMap(p)) changes.push([p, "written", true]);
          else if (p == null) changes.push([s.licProg, id, { written: true, tries: 0, pracFails: 0 }]);
        }
      } else if (s.licProg == null) {
        changes.push([s, "licProg", Object.fromEntries(extra.map((id) => [id, { written: true, tries: 0, pracFails: 0 }]))]);
      }
    }
    return apply(changes, `GRANTED ${requested.length} LICENSE(S)`);
  }

  function renderLifeTab() {
    const s = st();
    if (!s) return warn(body, "No active life loaded.");
    const sub = subTabs.LIFE;

    if (sub === "CHAR") {
      if (isObj(s.stats)) {
        sec(body, "Main Attributes");
        mkGroup(body, "Edit Main Attributes", (inner) => selected(inner, s.stats, Object.keys(s.stats)), true);
        const g = el("div", "um-grid");
        mkBtn(g, "MAX ALL STATS", () => { apply(nums([s.stats], Object.keys(s.stats), 100)); render(); }, "primary");
        mkBtn(g, "RESTORE MIND", () => { apply(setExisting(s.mind, [["mh", 100], ["ins", 0], ["low", 0]])); render(); });
        mkBtn(g, "HEAL ILLNESSES", () => { apply(setExisting(s, [["ills", []], ["conds", []], ["depressed", null]])); render(); });
        mkBtn(g, "MAX FAME/RESPECT", () => { apply([...nums([s], ["respect", "fameFloor"], 100), ...nums(records("art"), ["fame"], 100)]); render(); });
        body.appendChild(g);
      }
      sec(body, "Internal Objects");
      objectSections(body, ["mind", "attrs", "skills", "art"]);
      sec(body, "Identity (Read-Only)");
      mkGroup(body, `${s.first || "Character"} · Age ${s.age}`, (inner) => {
        for (const k of ["first", "gender", "age", "birthYear", "country", "city", "lifeId"]) {
          if (own(s, k)) valueRow(inner, s, k);
        }
      });
      sec(body, "Shortcuts");
      nativeButtons(body, ["Profile", "Identity", "Salon", "Accessories", "Doctor", "Therapy", "Emigrate"]);
    } else if (sub === "PEOPLE") {
      const people = records(...PERSON_KEYS);
      const alive = () => people.filter((p) => !p.dead);
      sec(body, "Bulk Actions", `${people.length} NPCs`);
      const g = el("div", "um-grid");
      mkBtn(g, "MAX ALL LIVING REL", () => { apply(nums(alive(), ["rel"], 100)); render(); }, "primary");
      mkBtn(g, "RAISE REL >= 75", () => { apply(alive().filter((p) => typeof p.rel === "number" && p.rel < 75).map((p) => [p, "rel", 75])); render(); });
      mkBtn(g, "MAX NPC HEALTH", () => { apply(nums(alive(), ["health"], 100)); render(); });
      if (window.FL_REL_EXT && typeof window.FL_REL_EXT.extOf === "function") {
        mkBtn(
          g,
          "MAX BOND METERS (EXT)",
          () => {
            const ch = [];
            for (const L of s.lovers || []) {
              if (!L || L.dead) continue;
              const x = window.FL_REL_EXT.extOf(L);
              ch.push([x, "trust", 100], [x, "passion", 100], [x, "chemistry", 100], [x, "inLawRel", 100], [L, "rel", 100]);
              if (L.unresolvedArgument) ch.push([L, "unresolvedArgument", false]);
            }
            apply(ch, "LOVERS TRUST/PASSION/CHEM/IN-LAW = 100");
            render();
          },
          "on",
        );
      }
      body.appendChild(g);

      sec(body, "Saved Contacts");
      collection(
        body,
        people,
        (inner, p) => {
          if (!p.dead) {
            mkBtn(inner, "MAX RELATIONSHIP (100)", () => { apply(nums([p], ["rel"], 100)); render(); }, "on");
            selected(inner, p, ["rel", "health", "happiness", "smarts", "looks", "fertility", "bc", "money", "pay", "salary", "generosity", "craziness", "kindness", "loyalty"]);
            if (isObj(p.stats)) mkGroup(inner, "Saved stats", (i) => selected(i, p.stats, Object.keys(p.stats)));
          }
          const loc = ["livesIn", "country", "city", "ageAtBirth", "ageOffset"].filter((k) => own(p, k)).map((k) => `${k}:${p[k]}`).join(" · ");
          if (loc) note(inner, loc);
        },
        personName,
      );
      sec(body, "Shortcuts");
      nativeButtons(body, ["Relationships", "Family tree", "Love", "Exes", "Pets"]);
    } else if (sub === "MONEY") {
      sec(body, "Quick Deposit");
      const g = el("div", "um-grid");
      for (const [amt, lbl] of [
        [1e4, "10K"],
        [1e6, "1M"],
        [1e9, "1B"],
        [1e12, "1T"],
      ]) {
        mkBtn(g, `+${lbl} BANK`, () => apply([[s, "money", Math.min(Number.MAX_SAFE_INTEGER, (Number(s.money) || 0) + amt)]], `BANK +${lbl}`));
        mkBtn(g, `+${lbl} CASH`, () => apply([[s, "cash", Math.min(Number.MAX_SAFE_INTEGER, (Number(s.cash) || 0) + amt)]], `CASH +${lbl}`));
      }
      body.appendChild(g);

      sec(body, "Balances & Debt");
      mkGroup(
        body,
        "Checking & Cash",
        (inner) => {
          valueRow(inner, s, "money", "Checking Balance");
          valueRow(inner, s, "cash", "Cash on Hand");
        },
        true,
      );
      const gd = el("div", "um-grid");
      mkBtn(gd, "MOVE CASH -> BANK", () => {
        apply([[s, "money", Math.min(Number.MAX_SAFE_INTEGER, (Number(s.money) || 0) + Math.max(0, Number(s.cash) || 0))], [s, "cash", 0]], "CASH MOVED TO BANK");
        render();
      });
      mkBtn(gd, "CLEAR LOANS & MORTGAGES", () => {
        apply([...nums(records("cars"), ["loanYears", "loanPay"], 0), ...nums(records("props"), ["yearsLeft", "mortgage"], 0)], "ALL LOANS & MORTGAGES CLEARED");
        render();
      }, "warn");
      body.appendChild(gd);

      for (const a of records("bankAccts")) mkGroup(body, `Account · ${a.type || "Savings"}`, (inner) => selected(inner, a, ["bal", "rate", "apy"]));
      for (const k of ["job", "partJob"]) if (isObj(s[k])) mkGroup(body, k === "job" ? "Job Salary" : "Part-Time Salary", (inner) => selected(inner, s[k], ["pay", "salary", "bonus"]));

      sec(body, "Shortcuts");
      nativeButtons(body, ["Bank", "Assets", "Properties", "Business"]);
    } else if (sub === "ASSETS") {
      const items = records(...ASSET_KEYS);
      sec(body, "Owned Assets", `${items.length}`);
      const g = el("div", "um-grid");
      mkBtn(g, "ALL CONDITION 100", () => { apply(nums(items, ["cond", "condition"], 100)); render(); }, "primary");
      mkBtn(g, "MAX ART QUALITY", () => { apply(nums(records("paintings"), ["quality"], 100)); render(); });
      mkBtn(g, "CLEAR CAR LOANS", () => { apply(nums(records("cars"), ["loanYears", "loanPay"], 0)); render(); });
      mkBtn(g, "CLEAR MORTGAGES", () => { apply(nums(records("props"), ["yearsLeft", "mortgage"], 0)); render(); });
      body.appendChild(g);

      collection(
        body,
        items,
        (inner, p) => {
          mkBtn(inner, "CONDITION = 100", () => { apply(nums([p], ["cond", "condition"], 100)); render(); }, "on");
          selected(inner, p, ["cond", "condition", "value", "price", "base", "expense", "loanYears", "loanPay", "mortgage", "yearsLeft", "br", "ba", "quality"]);
          const meta = ["country", "city", "type", "model"].filter((k) => own(p, k)).map((k) => `${k}:${p[k]}`).join(" · ");
          if (meta) note(inner, meta);
        },
        assetName,
      );
      sec(body, "Shortcuts");
      nativeButtons(body, ["Assets", "Properties", "Marketplace", "Business"]);
    } else if (sub === "LICENSES") {
      if (s.dead) return warn(body, "Switch to a living character to grant licenses.");
      const count = LICENSES.filter((l) => ownsLicense(l[0])).length;
      sec(body, "Instant Grants", `${count}/${LICENSES.length} HELD`);
      const allBtn = mkBtn(body, "GRANT ALL LICENSES", () => { grantLicenses(LICENSES.map((l) => l[0])); render(); }, "primary");
      allBtn.disabled = count === LICENSES.length;

      const box = el("div", "um-list");
      for (const [id, tag, name, uses] of LICENSES) {
        const held = ownsLicense(id);
        const row = el("div", "um-item");
        const left = el("div");
        left.style.cssText = "display:flex;align-items:center;gap:8px;min-width:0;flex:1";
        left.appendChild(el("div", `um-tag${held ? " held" : ""}`, tag));
        const info = el("div");
        info.style.minWidth = "0";
        const yr = licenseMap(s.licenses) && s.licenses[id]?.year;
        const stTxt = held ? (id === "hunt" ? "VALID THIS YEAR" : yr ? `OWNED (${yr})` : "OWNED") : "NOT LICENSED";
        info.innerHTML = `<strong>${esc(name)}</strong><div class="um-meta">${esc(stTxt)} · ${esc(uses)}</div>`;
        left.appendChild(info);
        const btn = el("button", `um-mini${held ? " on" : ""}`, held ? "OWNED" : "GET");
        btn.type = "button";
        btn.disabled = held;
        btn.addEventListener("click", () => {
          grantLicenses([id]);
          render();
        });
        row.append(left, btn);
        box.appendChild(row);
      }
      body.appendChild(box);
      if (typeof window.FL_LICENSES?.open === "function") {
        mkBtn(body, "OPEN NATIVE LICENSE OFFICE", () => { closePanel(); window.FL_LICENSES.open(); });
      }
    } else if (sub === "CAREERS") {
      const found = CAREERS.filter(([k]) => isObj(s[k]) && Object.keys(s[k]).length);
      sec(body, "Active Career Records", `${found.length}`);
      if (!found.length) return note(body, "No career data yet. Start a job or career first.");
      found.forEach(([k, label], i) =>
        mkGroup(
          body,
          titleOf(label, s[k]),
          (inner) => {
            const gs = goodStats(s[k]);
            if (gs.length) {
              mkBtn(
                inner,
                `MAX GOOD STATS (${gs.length} FIELDS -> 100)`,
                () => {
                  const n = apply(goodStats(s[k]), `${label.toUpperCase()}: ${gs.length} STATS = 100`);
                  if (n) render();
                },
                "on",
              );
            }
            fields(inner, s[k], 1);
          },
          i === 0,
        ),
      );
    } else if (sub === "EDU") {
      sec(body, "School & Work Boost");
      const g = el("div", "um-grid");
      mkBtn(g, "MAX SCHOOL GRADES", () => { apply(nums(records("school"), ["grades", "perf", "performance", "effort"], 100), "SCHOOL GRADES = 100"); render(); }, "primary");
      mkBtn(g, "MAX JOB PERF", () => { apply(nums(records("job", "partJob"), ["perf", "performance"], 100), "JOB PERF = 100"); render(); });
      mkBtn(
        g,
        "MAX SCHOOL & WORK CONTACTS",
        () => {
          const ppl = [
            ...new Set(
              records("school", "job", "partJob").flatMap((o) =>
                ["classmates", "faculty", "coworkers", "bosses", "teachers"].flatMap((k) =>
                  Array.isArray(o[k]) ? o[k] : isObj(o[k]) ? [o[k]] : [],
                ),
              ),
            ),
          ].filter((p) => isObj(p) && !p.dead);
          apply(nums(ppl, ["rel"], 100), "SCHOOL & WORK CONTACTS = 100");
          render();
        },
        "wide",
      );
      body.appendChild(g);
      sec(body, "Records");
      objectSections(body, ["school", "degrees", "job", "partJob", "military", "bootCamp", "veteran"]);
      sec(body, "Shortcuts");
      nativeButtons(body, ["School", "Education", "College", "Occupation", "Special careers", "Military"]);
    } else if (sub === "SCREENS") {
      sec(body, "Native Screen Launcher");
      nativeButtons(body, Object.keys(NATIVE_SCREENS));
      sec(body, "Saved Activity Objects");
      mkGroup(body, "Activities & Businesses", (inner) =>
        objectSections(inner, ["biz", "empire", "zoo", "royal", "politics", "social", "art", "music", "drift", "racing", "trips", "visited"]),
      );
    }
  }

  // ------------------------------------------------------------------ TAB 6: RULES (ODDS, HIRING)
  function renderRulesTab() {
    const sub = subTabs.RULES;
    if (sub === "ODDS") {
      sec(body, "Chance Roll Override");
      for (const [mode, label] of [
        ["normal", "NORMAL ODDS (DEFAULT)"],
        ["boost", "BOOST: MINIMUM CHANCE BELOW"],
        ["yes", "ALWAYS PASS (ROLL = TRUE)"],
        ["no", "ALWAYS FAIL (ROLL = FALSE)"],
      ]) {
        mkBtn(
          body,
          label,
          () => {
            odds.mode = mode;
            paintFab();
            render();
            toast(`ODDS MODE: ${mode.toUpperCase()}`);
          },
          odds.mode === mode ? (mode === "normal" ? "on" : "warn") : "",
        );
      }
      const row = el("div", "um-row");
      row.appendChild(el("div", "um-lbl", "Boost Minimum Chance (%)"));
      const inp = el("input", "um-in");
      inp.type = "text";
      inp.inputMode = "numeric";
      inp.value = String(odds.min);
      inp.addEventListener("change", () => {
        const n = Math.round(Number(inp.value));
        if (Number.isFinite(n)) odds.min = clamp(n, 1, 99);
        inp.value = String(odds.min);
        toast(`ODDS MIN = ${odds.min}%`);
      });
      row.appendChild(inp);
      body.appendChild(row);

      sec(body, "Scope");
      const gs = el("div", "um-grid");
      mkBtn(
        gs,
        "TAPS ONLY (NO AGE UP)",
        () => {
          odds.scope = "taps";
          render();
          toast("SCOPE: TAPS ONLY");
        },
        odds.scope === "taps" ? "on" : "",
      );
      mkBtn(
        gs,
        "EVERYTHING (+AGE UP)",
        () => {
          odds.scope = "all";
          render();
          toast("SCOPE: EVERYTHING");
        },
        odds.scope === "all" ? "warn" : "",
      );
      body.appendChild(gs);
      note(body, "Covers game chance() rolls (auditions, loans, parole, etc.). Always Pass can also trigger getting caught; switch back to Normal when done.");
    } else if (sub === "HIRING") {
      sec(body, "Job Application Overrides");
      for (const [key, label] of [
        ["rules", "SKIP LISTING RULES (AGE, DEGREE, INTERVIEW)"],
        ["checks", "SKIP BACKGROUND CHECKS (FELONY, DRUGS, HOMELESS, INK)"],
      ]) {
        mkBtn(
          body,
          `${hire[key] ? "[ON]" : "[OFF]"} ${label}`,
          () => {
            hire[key] = !hire[key];
            paintFab();
            render();
            toast(`HIRING ${key.toUpperCase()}: ${hire[key] ? "ON" : "OFF"}`);
          },
          hire[key] ? "warn" : "",
        );
      }
      note(body, "Turn on before tapping Apply on regular job listings. Your save record stays untouched.");
    }
  }

  // ------------------------------------------------------------------ TAB 7: DATA (SEARCH, SAVES)
  function searchSave(term) {
    const s = st();
    const hits = [];
    if (!s) return hits;
    const seen = new Set();
    const queue = [[s, ""]];
    let visited = 0;
    let cursor = 0;
    while (cursor < queue.length && hits.length < LIMIT && visited < 20000) {
      const [obj, path] = queue[cursor++];
      if (seen.has(obj)) continue;
      seen.add(obj);
      for (const k of Object.keys(obj)) {
        const v = obj[k];
        const p = path ? `${path}.${k}` : k;
        if (++visited > 20000) break;
        if (!safeKey(k)) continue;
        if (isObj(v)) queue.push([v, p]);
        else if (typeof v !== "function" && p.toLowerCase().includes(term) && hits.length < LIMIT) hits.push([obj, k, p]);
      }
    }
    return hits;
  }

  function renderDataTab() {
    const s = st();
    if (!s) return warn(body, "No active life loaded.");
    const sub = subTabs.DATA;

    if (sub === "SEARCH") {
      sec(body, "Raw Save Explorer");
      const box = el("input", "um-search");
      box.type = "search";
      box.placeholder = "Search key path (e.g. fame, rating, salary, bc)...";
      box.value = dataSearch;
      const results = el("div");
      const run = () => {
        dataSearch = box.value;
        results.replaceChildren();
        const term = box.value.trim().toLowerCase();
        if (term.length < 2) return fields(results, s, 0);
        const hits = searchSave(term);
        hits.forEach(([obj, k, path]) => valueRow(results, obj, k, path));
        note(results, hits.length ? `${hits.length}${hits.length === LIMIT ? "+" : ""} matches` : "No matches.");
      };
      box.addEventListener("input", run);
      body.append(box, results);
      run();
    } else if (sub === "SAVES") {
      sec(body, "Life & Persistence");
      const strip = el("div", "um-strip");
      strip.innerHTML = `<span>ID: <strong>${esc(s.lifeId || "UNASSIGNED")}</strong> · AGE ${esc(s.age)}</span>`;
      body.appendChild(strip);

      const g = el("div", "um-grid");
      mkBtn(
        g,
        "SAVE LIFE NOW",
        async (b) => {
          b.disabled = true;
          try {
            const fn = typeof window.blSaveLife === "function" ? window.blSaveLife : typeof saveLife === "function" ? saveLife : null;
            const ok = fn && (await fn()) !== false;
            toast(ok ? "NATIVE SAVE COMPLETED" : "SAVE UNAVAILABLE", !!ok);
          } catch {
            toast("NATIVE SAVE FAILED", false);
          } finally {
            b.disabled = false;
          }
        },
        "primary",
      );
      mkBtn(g, "EXPORT JSON SNAPSHOT", () => {
        try {
          const json = JSON.stringify({ format: "mod-menu-unified-v3", lifeId: s.lifeId, state: s }, null, 2);
          const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
          const a = el("a");
          a.href = url;
          a.download = `life-${String(s.lifeId || "current").replace(/[^a-z0-9_-]/gi, "")}.json`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 10000);
          toast("JSON SNAPSHOT EXPORTED");
        } catch {
          toast("EXPORT FAILED ON THIS BROWSER", false);
        }
      });
      mkBtn(g, "CLEAR UNDO HISTORY", () => {
        undoStack.length = 0;
        redoStack.length = 0;
        updateHistoryUI();
        toast("UNDO HISTORY CLEARED");
      });
      mkBtn(
        g,
        "RESET ALL OVERRIDES",
        () => {
          odds.mode = "normal";
          odds.min = 90;
          odds.scope = "taps";
          hire.checks = hire.rules = false;
          autoTaxShield = false;
          bizEcoLock = null;
          casinoAlwaysWin = false;
          casinoWinMult = 2;
          casinoBetCap = 1e7;
          casinoNekoLuck = false;
          applyNekoState(false);
          lastFlippedWin = null;
          if (window.INVEST && window.INVEST.CFG) {
            window.INVEST.CFG.taxRate = savedTaxRate;
            window.INVEST.CFG.newsAccuracy = savedNewsAcc;
          }
          paintFab();
          render();
          toast("ALL OVERRIDES RESET TO NORMAL");
        },
        "danger",
      );
      body.appendChild(g);
      sec(body, "Menu");
      nativeButtons(body, ["Main menu"]);
    }
  }

  // ------------------------------------------------------------------ Render Router
  const PRIMARY_TABS = ["QUICK", "SPORTS", "INVEST", "BIZ", "CASINO", "LIFE", "RULES", "DATA"];
  const SUB_TAB_MAP = {
    FOOTBALL: ["STATS", "MATCH", "CLUB", "CAREER"],
    NBA: ["STATS", "TEAM & DEAL", "TROPHIES"],
    INVEST: ["INSIDER", "MARKET", "SHIELD"],
    BIZ: ["EMPIRE", "MARKET"],
    LIFE: ["CHAR", "PEOPLE", "MONEY", "ASSETS", "CAREERS", "EDU", "LICENSES", "SCREENS"],
    RULES: ["ODDS", "HIRING"],
    DATA: ["SEARCH", "SAVES"],
  };

  function currentSubKey() {
    return primaryTab === "SPORTS" ? sportsMode : primaryTab;
  }

  function updateStatusStrip() {
    if (!statusStrip) return;
    const s = st();
    if (!s) {
      statusStrip.textContent = "NO ACTIVE LIFE";
      return;
    }
    const nm = [s.first, s.last].filter(Boolean).join(" ") || "Life";
    statusStrip.textContent = `${nm} · AGE ${s.age ?? 0} · ${fmtShort(s.money)} · CASH ${fmtShort(s.cash)}`;
  }

  function paintFab() {
    if (!fab) return;
    const taxZero = window.INVEST && window.INVEST.CFG && window.INVEST.CFG.taxRate === 0;
    const anyOn =
      odds.mode !== "normal" ||
      hire.checks ||
      hire.rules ||
      autoTaxShield ||
      taxZero ||
      bizEcoLock !== null ||
      casinoAlwaysWin ||
      casinoNekoLuck ||
      casinoBetCap > 1e7;
    fab.classList.toggle("warn", !!anyOn);
  }

  function render() {
    if (!body || !tabsBar || !subBar) return;
    syncHistory();
    updateStatusStrip();
    updateHistoryUI();
    paintFab();

    const scroll = body.scrollTop;
    let activeTabEl = null;
    [...tabsBar.children].forEach((b) => {
      const on = b.dataset.tab === primaryTab;
      b.classList.toggle("on", on);
      if (on) activeTabEl = b;
    });
    if (activeTabEl && typeof activeTabEl.scrollIntoView === "function") {
      try {
        activeTabEl.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
      } catch {
        // ignore
      }
    }

    const sk = currentSubKey();
    const subs = SUB_TAB_MAP[sk];
    subBar.replaceChildren();
    if (subs) {
      subBar.style.display = "flex";
      let activeSubEl = null;
      subs.forEach((stName) => {
        const isSubOn = subTabs[sk] === stName;
        const b = el("button", `um-subtab${isSubOn ? " on" : ""}`, stName);
        b.type = "button";
        b.addEventListener("click", () => {
          subTabs[sk] = stName;
          body.scrollTop = 0;
          render();
        });
        subBar.appendChild(b);
        if (isSubOn) activeSubEl = b;
      });
      if (activeSubEl && typeof activeSubEl.scrollIntoView === "function") {
        try {
          activeSubEl.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
        } catch {
          // ignore
        }
      }
    } else {
      subBar.style.display = "none";
    }

    body.replaceChildren();
    try {
      if (primaryTab === "QUICK") renderQuickTab();
      else if (primaryTab === "SPORTS") renderSportsTab();
      else if (primaryTab === "INVEST") renderInvestTab();
      else if (primaryTab === "BIZ") renderBizTab();
      else if (primaryTab === "CASINO") renderCasinoTab();
      else if (primaryTab === "LIFE") renderLifeTab();
      else if (primaryTab === "RULES") renderRulesTab();
      else if (primaryTab === "DATA") renderDataTab();
    } catch (e) {
      console.warn("[mod-menu] render error", primaryTab, e);
      warn(body, "Tab could not render for this life state.");
    }
    body.scrollTop = scroll;
  }

  function openPanel(tab, sub) {
    if (!active || !panel || !back) return;
    if (tab === "FOOTBALL" || tab === "NBA") {
      sportsMode = tab;
      primaryTab = "SPORTS";
    } else if (tab && PRIMARY_TABS.includes(tab)) {
      primaryTab = tab;
    }
    const sk = currentSubKey();
    if (sub && SUB_TAB_MAP[sk] && SUB_TAB_MAP[sk].includes(sub)) subTabs[sk] = sub;
    back.style.display = "block";
    panel.style.display = "flex";
    body.scrollTop = 0;
    render();
  }

  function closePanel() {
    if (back) back.style.display = "none";
    if (panel) panel.style.display = "none";
    if (futDirtyScreen) {
      futDirtyScreen = false;
      if (isFutbolScreenOpen() && window.FL_FUTBOL && typeof window.FL_FUTBOL.open === "function") {
        try {
          window.FL_FUTBOL.open();
        } catch {
          // ignore
        }
      }
    }
  }

  // ------------------------------------------------------------------ Hooks (rollHook, hireJob, gangInkCheck, openJob)
  function installGameHooks() {
    const wrapGlobal = (name, make) => {
      const orig = window[name];
      if (typeof orig !== "function") return;
      const wrapped = make(orig);
      window[name] = wrapped;
      hookUndos.push(() => {
        if (window[name] === wrapped) window[name] = orig;
      });
    };

    const priorRollHook = window.rollHook;
    const rollWrapped = (p) => {
      const real = () => (typeof priorRollHook === "function" ? priorRollHook.call(window, p) : Math.random() < p);
      if (!active || odds.mode === "normal" || (odds.scope === "taps" && !tapping)) return real();
      if (typeof p !== "number" || p === 0.5 || p <= 0 || p >= 1) return real();
      if (!burst) {
        burst = true;
        forced = 0;
        setTimeout(() => (burst = false), 0);
      }
      if (++forced > 300) return real();
      if (odds.mode === "yes") return true;
      if (odds.mode === "no") return false;
      return Math.random() < Math.max(p, odds.min / 100);
    };
    window.rollHook = rollWrapped;
    hookUndos.push(() => {
      if (window.rollHook === rollWrapped) {
        if (priorRollHook === undefined) delete window.rollHook;
        else window.rollHook = priorRollHook;
      }
    });

    wrapGlobal("hireJob", (orig) => function (...args) {
      const s = st();
      if (!active || !hire.checks || !s) return orig.apply(this, args);
      const kept = { homeless: s.homeless, felony: s.felony };
      const drugs = window.DRUG_USE;
      const rejects = drugs && drugs.rejects;
      s.homeless = null;
      s.felony = null;
      checkingHire = true;
      if (drugs) drugs.rejects = () => false;
      try {
        return orig.apply(this, args);
      } finally {
        checkingHire = false;
        s.homeless = kept.homeless;
        s.felony = kept.felony;
        if (drugs) drugs.rejects = rejects;
      }
    });

    wrapGlobal("gangInkCheck", (orig) => function (...args) {
      return checkingHire ? null : orig.apply(this, args);
    });

    wrapGlobal("openJob", (orig) => function (listing, kind, ...rest) {
      const result = orig.call(this, listing, kind, ...rest);
      if (active && hire.rules && kind !== "freelance" && typeof jmApply !== "undefined" && jmApply) {
        const normal = jmApply.onclick;
        jmApply.onclick = function (...args) {
          if (!active || !hire.rules) return normal ? normal.apply(this, args) : undefined;
          const cell = typeof jmTable !== "undefined" && jmTable ? [...jmTable.querySelectorAll("td")].find((td) => td.textContent.startsWith("Employer:")) : null;
          if (typeof jmWrap !== "undefined" && jmWrap) jmWrap.classList.remove("open");
          if (typeof screen !== "undefined" && screen) screen.classList.remove("open");
          if (typeof window.hireJob === "function") {
            window.hireJob(listing, kind, cell ? cell.textContent.slice("Employer:".length).trim() : undefined);
          }
        };
      }
      return result;
    });

    // Golden Neko Luck (+20% casino profit)
    const priorNeko = window.nekoLuck;
    const nekoWrapped = function (...args) {
      if (active && casinoNekoLuck) return true;
      return typeof priorNeko === "function" ? priorNeko.apply(this, args) : false;
    };
    window.nekoLuck = nekoWrapped;
    hookUndos.push(() => {
      if (window.nekoLuck === nekoWrapped) {
        if (priorNeko === undefined) delete window.nekoLuck;
        else window.nekoLuck = priorNeko;
      }
    });

    // Casino Always Win hooks (intercepts casino-games.js & native Blackjack settle cleanly)
    wrapGlobal("renderStats", (orig) => function (...args) {
      if (active && casinoAlwaysWin) checkCasinoAlwaysWin();
      return orig.apply(this, args);
    });
    wrapGlobal("sfx", (orig) => function (name, ...rest) {
      if (active && casinoAlwaysWin) {
        checkCasinoAlwaysWin();
        if (name === "CasinoLose2" && lastFlippedWin && Date.now() - lastFlippedWin.at < 1000) {
          return orig.call(this, "CasinoWin2", ...rest);
        }
      }
      return orig.call(this, name, ...rest);
    });
    wrapGlobal("say", (orig) => function (msg, ...rest) {
      if (active && casinoAlwaysWin && typeof msg === "string") {
        checkCasinoAlwaysWin();
        if (lastFlippedWin && Date.now() - lastFlippedWin.at < 2000) {
          const rewritten = rewriteCasinoLostLog(msg, lastFlippedWin.profit);
          if (rewritten) {
            lastFlippedWin.logUsed = true;
            return orig.call(this, rewritten, ...rest);
          }
        }
      }
      return orig.call(this, msg, ...rest);
    });
    wrapGlobal("notice", (orig) => function (title, text, ...rest) {
      if (
        active &&
        casinoAlwaysWin &&
        typeof text === "string" &&
        lastFlippedWin &&
        !lastFlippedWin.noticeUsed &&
        Date.now() - lastFlippedWin.at < 60000
      ) {
        const rewritten = rewriteCasinoLostNotice(text, lastFlippedWin.profit);
        if (rewritten) {
          lastFlippedWin.noticeUsed = true;
          return orig.call(this, "Winner winner", rewritten, ...rest);
        }
      }
      return orig.call(this, title, text, ...rest);
    });

    // Lightweight #ev observer for VIP Bet Cap + Always Win result banner
    const evEl = document.getElementById("ev");
    if (evEl && typeof MutationObserver !== "undefined") {
      casinoObs = new MutationObserver(() => {
        try {
          patchCasinoModalDom();
        } catch {
          // ignore
        }
      });
      casinoObs.observe(evEl, { childList: true, subtree: true });
    }

    // Lightweight #log observer — intercepts lexical `const say` in game.html so life log shows WIN instead of LOST
    const logEl = document.getElementById("log");
    if (logEl && typeof MutationObserver !== "undefined") {
      logObs = new MutationObserver(() => {
        try {
          patchCasinoLogDom();
        } catch {
          // ignore
        }
      });
      logObs.observe(logEl, { childList: true, subtree: true });
    }
  }

  // ------------------------------------------------------------------ Mount & Teardown
  function mountUI() {
    if (mounted) return;
    mounted = true;

    if (window.INVEST && window.INVEST.CFG) {
      if (typeof window.INVEST.CFG.taxRate === "number") savedTaxRate = window.INVEST.CFG.taxRate;
      if (typeof window.INVEST.CFG.newsAccuracy === "number") savedNewsAcc = window.INVEST.CFG.newsAccuracy;
    }

    styleEl = el("style");
    styleEl.id = "umUnifiedCss";
    styleEl.textContent = CSS;
    document.head.appendChild(styleEl);

    fab = el("button", "", "MOD");
    fab.id = "umFab";
    fab.type = "button";
    fab.setAttribute("aria-label", "Mod Menu");

    // Restore saved FAB position
    try {
      const pos = JSON.parse(localStorage.getItem(POS_KEY) || "null");
      if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.y)) {
        fab.style.left = `${clamp(pos.x, 4, Math.max(4, innerWidth - 48))}px`;
        fab.style.top = `${clamp(pos.y, 4, Math.max(4, innerHeight - 48))}px`;
        fab.style.bottom = "auto";
      }
    } catch {
      // ignore
    }

    back = el("div");
    back.id = "umBack";

    panel = el("div");
    panel.id = "umPanel";

    // Header
    const head = el("div", "um-head");
    const brand = el("div", "um-brand");
    brand.appendChild(el("div", "um-title", "JUANKEBAB MODPACK"));
    statusStrip = el("div", "um-status", "READY");
    brand.appendChild(statusStrip);

    const hacts = el("div", "um-hacts");
    undoBtn = el("button", "um-hbtn", "UNDO");
    redoBtn = el("button", "um-hbtn", "REDO");
    const closeBtn = el("button", "um-hbtn close", "×");
    undoBtn.type = redoBtn.type = closeBtn.type = "button";
    undoBtn.addEventListener("click", () => replay(true));
    redoBtn.addEventListener("click", () => replay(false));
    closeBtn.addEventListener("click", closePanel);
    hacts.append(undoBtn, redoBtn, closeBtn);
    head.append(brand, hacts);

    // Primary tabs
    tabsBar = el("div", "um-tabs");
    PRIMARY_TABS.forEach((tName) => {
      const b = el("button", "um-tab", tName);
      b.type = "button";
      b.dataset.tab = tName;
      b.addEventListener("click", () => {
        primaryTab = tName;
        body.scrollTop = 0;
        render();
      });
      tabsBar.appendChild(b);
    });

    // Sub-tabs
    subBar = el("div", "um-subtabs");

    // Body
    body = el("div", "um-body");

    // Drag-to-scroll horizontal bars (PC mouse/pen + wheel; mobile uses native pan-x inertia)
    const enableDragScroll = (bar) => {
      let down = false;
      let dragging = false;
      let startX = 0;
      let startScroll = 0;
      let pid = null;
      let suppressClick = false;
      bar.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "touch") return;
        if (e.pointerType === "mouse" && e.button !== 0) return;
        down = true;
        dragging = false;
        startX = e.clientX;
        startScroll = bar.scrollLeft;
        pid = e.pointerId;
      });
      bar.addEventListener("pointermove", (e) => {
        if (!down || e.pointerId !== pid) return;
        const dx = e.clientX - startX;
        if (!dragging && Math.abs(dx) > 6) {
          dragging = true;
          bar.classList.add("dragging");
          try {
            if (bar.setPointerCapture) bar.setPointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        }
        if (dragging) {
          bar.scrollLeft = startScroll - dx;
        }
      });
      const finish = (e) => {
        if (!down || (pid !== null && e.pointerId !== pid)) return;
        if (dragging) {
          suppressClick = true;
          setTimeout(() => (suppressClick = false), 140);
          bar.classList.remove("dragging");
        }
        down = false;
        dragging = false;
        pid = null;
      };
      bar.addEventListener("pointerup", finish);
      bar.addEventListener("pointercancel", finish);
      bar.addEventListener(
        "click",
        (e) => {
          if (suppressClick) {
            e.preventDefault();
            e.stopPropagation();
            suppressClick = false;
          }
        },
        true,
      );
      bar.addEventListener(
        "wheel",
        (e) => {
          if (bar.scrollWidth <= bar.clientWidth) return;
          const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
          if (!delta) return;
          e.preventDefault();
          bar.scrollLeft += delta;
        },
        { passive: false },
      );
    };
    enableDragScroll(tabsBar);
    enableDragScroll(subBar);

    // Drag / swipe panel body left or right to switch to adjacent menu tab (PC & mobile)
    const stepPrimaryTab = (dir) => {
      const idx = PRIMARY_TABS.indexOf(primaryTab);
      if (idx < 0) return false;
      const nextIdx = clamp(idx + dir, 0, PRIMARY_TABS.length - 1);
      if (nextIdx === idx) return false;
      primaryTab = PRIMARY_TABS[nextIdx];
      body.scrollTop = 0;
      render();
      return true;
    };
    (() => {
      let down = false;
      let axis = null; // null | "x" | "y"
      let startX = 0;
      let startY = 0;
      let lastDx = 0;
      let pid = null;
      let suppressClick = false;

      body.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        const t = e.target;
        if (t && t.closest && t.closest("input, textarea, select, option, [data-no-swipe]")) return;
        down = true;
        axis = null;
        startX = e.clientX;
        startY = e.clientY;
        lastDx = 0;
        pid = e.pointerId;
      });
      body.addEventListener("pointermove", (e) => {
        if (!down || e.pointerId !== pid) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        lastDx = dx;
        if (axis === null) {
          if (Math.hypot(dx, dy) < 10) return;
          if (Math.abs(dy) >= Math.abs(dx) * 0.85) {
            axis = "y";
            down = false;
            return;
          }
          axis = "x";
          body.classList.add("swiping");
          try {
            if (body.setPointerCapture) body.setPointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        }
        if (axis === "x") {
          const idx = PRIMARY_TABS.indexOf(primaryTab);
          const atEdge = (dx > 0 && idx <= 0) || (dx < 0 && idx >= PRIMARY_TABS.length - 1);
          const offset = atEdge ? clamp(dx * 0.14, -14, 14) : clamp(dx * 0.35, -36, 36);
          body.style.transform = `translateX(${offset}px)`;
        }
      });
      const finish = (e) => {
        if (!down && axis !== "x") return;
        if (pid !== null && e.pointerId !== pid) return;
        const wasX = axis === "x";
        const dx = lastDx;
        down = false;
        axis = null;
        pid = null;
        body.style.transform = "";
        body.classList.remove("swiping");
        if (wasX) {
          suppressClick = true;
          setTimeout(() => (suppressClick = false), 140);
          if (e.type === "pointerup" && Math.abs(dx) >= 48) {
            stepPrimaryTab(dx < 0 ? 1 : -1);
          }
        }
      };
      body.addEventListener("pointerup", finish);
      body.addEventListener("pointercancel", finish);
      body.addEventListener(
        "click",
        (e) => {
          if (suppressClick) {
            e.preventDefault();
            e.stopPropagation();
            suppressClick = false;
          }
        },
        true,
      );
    })();

    // Toast
    toastEl = el("div", "um-toast", `READY · JUANKEBAB MODPACK v${VERSION}`);

    panel.append(head, tabsBar, subBar, body, toastEl);

    // Custom Ask Modal
    askBack = el("div");
    askBack.id = "umAskBack";
    askBox = el("div");
    askBox.id = "umAskBox";
    askTitle = el("div");
    askTitle.id = "umAskTitle";
    askInput = el("input");
    askInput.id = "umAskInput";
    askInput.type = "text";
    const askActs = el("div");
    askActs.id = "umAskActs";
    const askCancel = el("button", "", "CANCEL");
    const askOk = el("button", "ok", "APPLY");
    askCancel.type = askOk.type = "button";
    askCancel.addEventListener("click", () => closeAsk(null));
    askOk.addEventListener("click", () => closeAsk(askInput.value));
    askBack.addEventListener("click", (e) => {
      if (e.target === askBack) closeAsk(null);
    });
    askInput.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter") closeAsk(askInput.value);
      else if (e.key === "Escape") closeAsk(null);
    });
    askActs.append(askCancel, askOk);
    askBox.append(askTitle, askInput, askActs);
    askBack.appendChild(askBox);

    back.addEventListener("click", closePanel);
    panel.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closePanel();
      else e.stopPropagation();
    });

    // Drag FAB
    let dragFrom = null;
    let moved = false;
    fab.addEventListener("pointerdown", (e) => {
      const r = fab.getBoundingClientRect();
      dragFrom = { x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top };
      moved = false;
      if (fab.setPointerCapture) fab.setPointerCapture(e.pointerId);
    });
    fab.addEventListener("pointermove", (e) => {
      if (!dragFrom || (!moved && Math.hypot(e.clientX - dragFrom.x, e.clientY - dragFrom.y) < 8)) return;
      moved = true;
      const nx = clamp(e.clientX - dragFrom.dx, 4, Math.max(4, innerWidth - 48));
      const ny = clamp(e.clientY - dragFrom.dy, 4, Math.max(4, innerHeight - 48));
      fab.style.left = `${nx}px`;
      fab.style.top = `${ny}px`;
      fab.style.bottom = "auto";
    });
    const endDrag = () => {
      if (moved && fab) {
        try {
          localStorage.setItem(POS_KEY, JSON.stringify({ x: parseFloat(fab.style.left) || 12, y: parseFloat(fab.style.top) || 88 }));
        } catch {
          // ignore
        }
      }
      dragFrom = null;
    };
    fab.addEventListener("pointerup", endDrag);
    fab.addEventListener("pointercancel", endDrag);
    fab.addEventListener("click", () => {
      if (moved) return void (moved = false);
      panel.style.display === "flex" ? closePanel() : openPanel();
    });

    docClickHandler = (e) => {
      const t = e.target;
      if (!t || !t.closest || t.closest("#ageBtn, #umPanel, #umFab, #umBack, #umAskBack")) return;
      tapping = true;
      setTimeout(() => (tapping = false), 0);
    };
    document.addEventListener("click", docClickHandler, true);

    docKeyHandler = (e) => {
      if (e.key === "Escape" && panel && panel.style.display === "flex") closePanel();
    };
    document.addEventListener("keydown", docKeyHandler);

    if (window.visualViewport) {
      vpResizeHandler = () => {
        if (!panel || panel.style.display !== "flex") return;
        const vh = window.visualViewport.height;
        panel.style.maxHeight = `${Math.max(280, Math.floor(vh - 20))}px`;
      };
      window.visualViewport.addEventListener("resize", vpResizeHandler);
    }

    autoShieldTimer = setInterval(() => {
      if (!active) return;
      if (autoTaxShield) {
        const inv = getInv(false);
        if (inv && Array.isArray(inv.evaded) && inv.evaded.length) inv.evaded = [];
      }
      if (bizEcoLock !== null) {
        const emp = getEmpire(false);
        if (emp && Math.abs((Number(emp.eco) || 1) - bizEcoLock) > 0.001) emp.eco = bizEcoLock;
      }
      if (casinoAlwaysWin) {
        checkCasinoAlwaysWin();
      }
    }, 1500);

    installGameHooks();
    document.body.append(back, panel, askBack, fab);
    paintFab();

    window.MOD_MENU = {
      __unifiedV3: true,
      version: VERSION,
      open: openPanel,
      close: closePanel,
      openFootball: () => openPanel("FOOTBALL"),
      openNBA: () => openPanel("NBA"),
      openBiz: () => openPanel("BIZ"),
      openCasino: () => openPanel("CASINO"),
      openInvest: () => openPanel("INVEST"),
    };
    window.FL_FUTBOL_CHEAT = { version: VERSION, open: () => openPanel("FOOTBALL"), close: closePanel };
    window.FL_INVEST_CHEAT = { version: VERSION, open: () => openPanel("INVEST"), close: closePanel };
    console.log(`[mod-menu-unified] v${VERSION} loaded`);
  }

  function unmountUI() {
    clearTimeout(bootTimer);
    clearTimeout(toastTimer);
    clearInterval(autoShieldTimer);
    autoShieldTimer = null;
    if (casinoObs) {
      casinoObs.disconnect();
      casinoObs = null;
    }
    if (logObs) {
      logObs.disconnect();
      logObs = null;
    }
    applyNekoState(false);
    if (docClickHandler) {
      document.removeEventListener("click", docClickHandler, true);
      docClickHandler = null;
    }
    if (docKeyHandler) {
      document.removeEventListener("keydown", docKeyHandler);
      docKeyHandler = null;
    }
    if (vpResizeHandler && window.visualViewport) {
      window.visualViewport.removeEventListener("resize", vpResizeHandler);
      vpResizeHandler = null;
    }
    while (hookUndos.length) {
      try {
        hookUndos.pop()();
      } catch {
        // ignore
      }
    }
    if (window.INVEST && window.INVEST.CFG) {
      window.INVEST.CFG.taxRate = savedTaxRate;
      window.INVEST.CFG.newsAccuracy = savedNewsAcc;
    }
    [styleEl, fab, back, panel, askBack].forEach((n) => n && n.remove());
    styleEl = fab = back = panel = askBack = null;
    mounted = false;
    if (window.MOD_MENU && window.MOD_MENU.__unifiedV3) delete window.MOD_MENU;
    if (window.FL_FUTBOL_CHEAT && window.FL_FUTBOL_CHEAT.version === VERSION) delete window.FL_FUTBOL_CHEAT;
    if (window.FL_INVEST_CHEAT && window.FL_INVEST_CHEAT.version === VERSION) delete window.FL_INVEST_CHEAT;
  }

  function boot() {
    if (!active) return;
    if (!document.body || !st()) {
      bootTimer = setTimeout(boot, 80);
      return;
    }
    try {
      mountUI();
    } catch (e) {
      console.warn("[mod-menu-unified] init error", e);
    }
  }

  const mod = {
    on() {
      if (active) return;
      active = true;
      boot();
    },
    off() {
      if (!active) return;
      active = false;
      unmountUI();
    },
  };

  if (typeof window.__JK_REGISTER_HELPER === "function") {
    window.__JK_REGISTER_HELPER(mod);
  } else if (window.MOD_SOURCES && typeof window.MOD_SOURCES.register === "function") {
    if (!window.MOD_SOURCES.register(mod)) mod.on();
  } else {
    mod.on();
  }
})();
