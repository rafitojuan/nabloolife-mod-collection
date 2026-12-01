/* [mod] Lover & Wife Relationship Extended v2.0 for NaBlooLife
 *
 * Deep, realistic life-sim expansion for romantic relationships & marriage:
 *   - Depth Stats per partner (Trust, Passion, Chemistry, In-Laws, Love Language, Phase)
 *   - Relationship Journal (permanent timeline of dates, anniversaries, milestones & reconciliations)
 *   - Native openLover actions: Date Night & Getaway, Deep Talk & Boundaries, Couples Therapy,
 *     In-Laws & Double Date, Anniversary & Renew Vows, Career & Household Finances,
 *     Family Planning & Fertility Clinic (18+), Long-Distance (LDR) Mode, Marriage & Trust Matters
 *   - Upgraded Make Love (18+, tasteful BitLife-style): Consent & Readiness, Mood/Setting,
 *     Factor-based Enjoyment & Chemistry, synced BC & visible Conception Chance %, TTC boost, Aftercare
 *   - Full compatibility with latest NaBlooLife: sort-menus.js pinning/nosort, livesAbroad LDR,
 *     inflFx() era pricing, isOldEra() 1800s flavor, saveLife() autosave, FL_MH mental health synergy,
 *     FL_LAWYERS retained attorney synergy, and week.js weekly micro-events
 *
 * All UI & event text in English to match NaBlooLife's native interface.
 * Standalone .js compatible with mobile APK & desktop Mod Loader.
 */
(() => {
  "use strict";

  if (window.FL_REL_EXT) return;

  const VERSION = "2.1.0";
  let relExtActive = true;
  const LOVE_LANGUAGES = [
    { id: "time", name: "Quality Time", hint: "Loves dates, getaways, and undivided attention" },
    { id: "words", name: "Words of Affirmation", hint: "Loves deep talks, vows, and heartfelt appreciation" },
    { id: "gifts", name: "Thoughtful Gifts", hint: "Loves surprises, luxury nights, and generosity" },
    { id: "acts", name: "Acts of Service", hint: "Loves support with career, home, and daily life" },
    { id: "touch", name: "Physical Touch", hint: "Loves affection, closeness, and warm aftercare" },
  ];

  const DATE_OPTIONS = [
    { id: "coffee", name: "Cozy Coffee & Walk", cost: 45, lang: "time", passion: [3, 6], trust: [2, 5], chem: [1, 4], rel: [3, 6], desc: "Simple, unhurried, and surprisingly deep." },
    { id: "cook", name: "Cook a 3-Course Dinner Together", cost: 90, lang: "acts", passion: [4, 7], trust: [3, 6], chem: [2, 5], rel: [4, 7], desc: "Flour on the counter, music playing, no phones." },
    { id: "rooftop", name: "Rooftop Fine Dining", cost: 420, lang: "gifts", passion: [6, 10], trust: [2, 5], chem: [3, 6], rel: [5, 9], desc: "City skyline, candlelit table, dressed to impress." },
    { id: "stargaze", name: "Stargazing Roadtrip", cost: 260, lang: "words", passion: [5, 9], trust: [4, 8], chem: [4, 7], rel: [5, 8], desc: "Far from city lights, talking until 2 AM." },
    { id: "spa", name: "Couples Spa & Staycation", cost: 950, lang: "touch", passion: [8, 13], trust: [3, 6], chem: [5, 8], rel: [6, 10], desc: "Massages, robes, room service, zero stress." },
    { id: "villa", name: "Private Villa Weekend", cost: 4500, lang: "gifts", passion: [11, 16], trust: [4, 8], chem: [6, 10], rel: [8, 14], desc: "Oceanfront privacy and five-star everything." },
  ];

  const DATE_OPTIONS_1800 = [
    { id: "promenade", name: "Evening Promenade & Tea", cost: 18, lang: "time", passion: [3, 6], trust: [2, 5], chem: [1, 4], rel: [3, 6], desc: "A lantern-lit stroll through the park with unhurried conversation." },
    { id: "parlor", name: "Candlelit Parlor Supper", cost: 35, lang: "acts", passion: [4, 7], trust: [3, 6], chem: [2, 5], rel: [4, 7], desc: "Home-cooked roast by the hearth with warm cider." },
    { id: "carriage", name: "Moonlit Carriage Ride", cost: 95, lang: "words", passion: [5, 9], trust: [4, 8], chem: [4, 7], rel: [5, 8], desc: "Clattering hooves along quiet lanes under a clear sky." },
    { id: "opera", name: "Private Opera House Box", cost: 220, lang: "gifts", passion: [7, 11], trust: [3, 6], chem: [4, 7], rel: [6, 10], desc: "Velvet curtains, orchestral music, and whispered remarks." },
    { id: "estate", name: "Countryside Estate Retreat", cost: 650, lang: "touch", passion: [10, 15], trust: [4, 8], chem: [6, 10], rel: [8, 13], desc: "Rolling hills, crisp air, and days away from town gossip." },
  ];

  const VENTURE_TYPES = [
    { id: "cafe", name: "Neighborhood Café", startup: 35000, minRet: -0.15, maxRet: 0.32 },
    { id: "boutique", name: "Online Boutique", startup: 18000, minRet: -0.22, maxRet: 0.42 },
    { id: "bakery", name: "Artisan Bakery", startup: 26000, minRet: -0.12, maxRet: 0.28 },
    { id: "rental", name: "Short-Stay Rental Unit", startup: 85000, minRet: -0.08, maxRet: 0.26 },
  ];

  const VENTURE_TYPES_1800 = [
    { id: "apothecary", name: "Corner Apothecary", startup: 2400, minRet: -0.14, maxRet: 0.3 },
    { id: "tailor", name: "Tailor & Millinery Shop", startup: 1600, minRet: -0.18, maxRet: 0.36 },
    { id: "bakery", name: "Artisan Bakery", startup: 1900, minRet: -0.12, maxRet: 0.28 },
    { id: "boarding", name: "Townhouse Boarding", startup: 5200, minRet: -0.08, maxRet: 0.25 },
  ];

  const ALLOWANCE_TIERS = [
    { id: 0, label: "None", base: 0 },
    { id: 1, label: "Modest", base: 1500 },
    { id: 2, label: "Generous", base: 5000 },
    { id: 3, label: "Black Card / Lavish", base: 18000 },
  ];

  const ANNIVERSARY_MILESTONES = {
    1: "1st Paper Anniversary",
    5: "5th Wood Anniversary",
    10: "10th Tin Anniversary",
    15: "15th Crystal Anniversary",
    20: "20th China Anniversary",
    25: "25th Silver Anniversary",
    30: "30th Pearl Anniversary",
    40: "40th Ruby Anniversary",
    50: "50th Golden Anniversary",
  };

  // ------------------------------------------------------------------ safe game helpers
  const st = () => (typeof state !== "undefined" && state ? state : window.state || null);
  const clampN = (v, a = 0, b = 100) => Math.max(a, Math.min(b, Math.round(Number(v) || 0)));
  const ri = (a, b) => (typeof rint === "function" ? rint(a, b) : a + Math.floor(Math.random() * (b - a + 1)));
  const ch = (p) => (typeof chance === "function" ? chance(p) : Math.random() < p);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const isOld = () => {
    try {
      const s = st();
      return (typeof isOldEra === "function" && isOldEra()) || (s && s.era === "1800s");
    } catch {
      return false;
    }
  };
  const ifx = () => {
    try {
      return typeof window.inflFx === "function" ? Number(window.inflFx()) || 1 : 1;
    } catch {
      return 1;
    }
  };
  const money = (n) => {
    const v = Math.round(Number(n) || 0);
    if (typeof usd === "function") {
      try {
        return usd(v);
      } catch {
        // fallback
      }
    }
    return "$" + v.toLocaleString("en-US");
  };
  const price = (n) => {
    const base = typeof localPrice === "function" ? (() => { try { return localPrice(n); } catch { return n; } })() : n;
    return Math.max(5, Math.round(base * ifx()));
  };
  const saveGame = () => {
    try {
      if (typeof saveLife === "function") saveLife();
      else if (typeof save === "function") save();
    } catch {
      // ignore
    }
  };
  const isAbroad = (L) => {
    if (!L) return false;
    const s = st();
    const lc =
      (L.internationalDateV1 && L.internationalDateV1.country) ||
      L.residenceCountry ||
      L.livesIn ||
      (L.npcLocationExpansionV1 && L.npcLocationExpansionV1.country) ||
      L.country;
    if (s && lc && s.country && lc !== s.country) return true;
    try {
      if (typeof livesAbroad === "function") return !!livesAbroad(L);
    } catch {
      // fallback
    }
    return false;
  };
  const abroadCountryName = (L) => {
    const code =
      L &&
      ((L.internationalDateV1 && L.internationalDateV1.country) ||
        L.residenceCountry ||
        L.livesIn ||
        (L.npcLocationExpansionV1 && L.npcLocationExpansionV1.country) ||
        L.country);
    if (!code) return "abroad";
    try {
      if (typeof COUNTRIES !== "undefined" && COUNTRIES[code]) return COUNTRIES[code][0] || code.toUpperCase();
    } catch {
      // fallback
    }
    return String(code).toUpperCase();
  };
  const currentWeekNo = () => {
    const s = st();
    return s && s.weekNo && s.weekNo.age === s.age ? Number(s.weekNo.n) || 0 : 0;
  };
  const getRetainedLawyer = () => {
    try {
      return window.FL_LAWYERS && typeof window.FL_LAWYERS.retained === "function" ? window.FL_LAWYERS.retained() : null;
    } catch {
      return null;
    }
  };
  const getMhState = () => {
    try {
      return window.FL_MH && typeof window.FL_MH.state === "function" ? window.FL_MH.state() : null;
    } catch {
      return null;
    }
  };
  const hasMhBurden = () => {
    const mh = getMhState();
    if (!mh) return false;
    if ((Number(mh.stress) || 0) >= 25) return true;
    if (mh.c && typeof mh.c === "object") {
      return Object.values(mh.c).some((c) => c && !c.rem && (Number(c.lvl) || 0) >= 12);
    }
    return false;
  };
  const sootheMentalHealth = (stressDrop, symDrop) => {
    const mh = getMhState();
    let helped = false;
    if (mh) {
      if ((Number(mh.stress) || 0) > 0) {
        mh.stress = clampN((Number(mh.stress) || 0) - stressDrop, 0, 100);
        helped = true;
      }
      if (mh.c && typeof mh.c === "object") {
        Object.values(mh.c).forEach((c) => {
          if (c && !c.rem && (Number(c.lvl) || 0) > 0) {
            c.lvl = clampN((Number(c.lvl) || 0) - symDrop, 0, 100);
            helped = true;
          }
        });
      }
    }
    const s = st();
    if (s && typeof s.mind === "number") {
      s.mind = clampN(s.mind + Math.round(stressDrop / 3), 0, 100);
    }
    return helped;
  };
  const gameYear = () => {
    const s = st();
    return (Number(s && s.birthYear) || 2000) + (Number(s && s.age) || 0);
  };
  const bioSex = () => (typeof BIO === "function" ? BIO() : (st() && st().gender) || "m");
  const pAge = (L) => (typeof loverAge === "function" ? loverAge(L) : (Number(st() && st().age) || 18) + (Number(L && L.ageOffset) || 0));
  const pTitle = (L) => (typeof loverTitle === "function" ? loverTitle(L) : L && L.married ? (L.g === "f" ? "Wife" : "Husband") : L && L.g === "f" ? "Girlfriend" : "Boyfriend");
  const pVibe = (L) => (typeof loverVibe === "function" ? loverVibe(L) : L && L.gold ? "gold" : L && L.crazy > 70 ? "weird" : "nice");
  const pron = (L) =>
    L && (L.g === "f" || L.gender === "f")
      ? { he: "she", He: "She", him: "her", his: "her", His: "Her", self: "herself" }
      : { he: "he", He: "He", him: "him", his: "his", His: "His", self: "himself" };
  const personObj = (L, mood = "happy") => ({
    name: `${L.first} ${L.last}`,
    look: L.look,
    g: L.g,
    age: pAge(L),
    mood,
  });
  const sayIt = (txt) => typeof say === "function" && say(txt);
  const playIt = (snd) => {
    try {
      typeof play === "function" && play(snd);
    } catch {
      // ignore
    }
  };
  const renderAll = () => {
    try {
      typeof renderStats === "function" && renderStats();
    } catch {
      // ignore
    }
  };
  const applyFx = (o, msg = "") => {
    if (typeof fx === "function") {
      try {
        fx(o, msg);
        return;
      } catch {
        // fallback
      }
    }
    const s = st();
    if (s && s.stats && o) {
      Object.entries(o).forEach(([k, v]) => {
        if (typeof s.stats[k] === "number") s.stats[k] = clampN(s.stats[k] + v, 0, 100);
      });
      renderAll();
    }
  };
  const colOf = (v) => {
    if (typeof barCol === "function") {
      try {
        return barCol(v);
      } catch {
        // fallback
      }
    }
    return v >= 65 ? "#2ea043" : v >= 35 ? "#d29922" : "#e5534b";
  };
  const returnToLover = (L) => () => {
    const s = st();
    const listEl = typeof sList !== "undefined" ? sList : document.getElementById("sList");
    if (listEl) listEl.removeAttribute("data-nosort");
    const scr = document.getElementById("screen");
    if (scr) scr.classList.add("open");
    const idx = s && Array.isArray(s.lovers) ? s.lovers.indexOf(L) : -1;
    if (idx >= 0 && typeof window.openLover === "function") window.openLover(idx);
    else if (typeof window.openRelationships === "function") window.openRelationships();
  };
  const queueIt = (fn) => {
    if (typeof queuePopup === "function") queuePopup(fn);
    else if (typeof queueRoll === "function") queueRoll(fn);
    else setTimeout(fn, 250);
  };
  const dotsHtml = () => (typeof DOTS !== "undefined" ? DOTS : "");
  const chevHtml = () => (typeof CHEV !== "undefined" ? CHEV : "");

  // ------------------------------------------------------------------ state model (lover.ext)
  function extOf(L) {
    if (!L || typeof L !== "object") return null;
    const s = st();
    const age = Number(s && s.age) || 18;
    const isFemPlayer = bioSex() === "f";
    const nativeBcOn = isFemPlayer ? !!(s && s.bc) : !!L.bc;
    if (!L.ext || typeof L.ext !== "object") {
      const lang = pick(LOVE_LANGUAGES);
      const rel = clampN(L.rel ?? 60);
      L.ext = {
        v: 2,
        trust: clampN(rel + ri(-10, 10), 25, 95),
        passion: clampN(rel + ri(0, 15), 35, 98),
        chemistry: clampN(48 + ri(-10, 28), 30, 92),
        inLawRel: clampN(55 + ri(-15, 20), 25, 85),
        lang: lang.id,
        langKnown: false,
        startedAge: age,
        lastDateAge: age,
        intimateCountYear: 0,
        intimateCountAge: age,
        bcMethod: nativeBcOn ? "pill" : "none",
        sterilized: false,
        unprotectedAge: -1,
        planBUsedAge: -1,
        stiClearAge: -1,
        ovulationBoostAge: -1,
        ttcActiveAge: -1,
        therapyAge: -1,
        dateAge: -1,
        dateWeek: -99,
        deepTalkAge: -1,
        careerHelpAge: -1,
        choreAge: -1,
        inLawVisitAge: -1,
        doubleDateAge: -1,
        ldrContactAge: -1,
        ldrVisitAge: -1,
        piAge: -1,
        prenatalAge: -1,
        annivCelebratedAge: -1,
        financeMode: "separate",
        allowanceTier: 0,
        separated: false,
        separatedAge: -1,
        mediatedBy: null,
        lastWeekSpark: "",
        venture: null,
        memories: [
          {
            y: gameYear(),
            age,
            ico: "2764-fe0f",
            title: L.married ? "Married life" : "Relationship began",
            note: `${L.first} ${L.last} entered this chapter of my life.`,
          },
        ],
      };
    }
    const x = L.ext;
    x.v = 2;
    x.trust = clampN(x.trust ?? 65);
    x.passion = clampN(x.passion ?? 65);
    x.chemistry = clampN(x.chemistry ?? 60);
    if (x.inLawRel == null) x.inLawRel = clampN(55 + ri(-10, 15), 25, 85);
    else x.inLawRel = clampN(x.inLawRel);
    if (!LOVE_LANGUAGES.some((l) => l.id === x.lang)) x.lang = LOVE_LANGUAGES[0].id;
    if (!Array.isArray(x.memories)) x.memories = [];
    if (!["separate", "split", "joint", "allowance"].includes(x.financeMode)) x.financeMode = "separate";
    if (!Number.isFinite(x.allowanceTier)) x.allowanceTier = 0;
    if (x.dateWeek == null) x.dateWeek = -99;
    if (x.ovulationBoostAge == null) x.ovulationBoostAge = -1;
    if (x.ttcActiveAge == null) x.ttcActiveAge = -1;
    if (x.ldrContactAge == null) x.ldrContactAge = -1;
    if (x.ldrVisitAge == null) x.ldrVisitAge = -1;
    if (x.inLawVisitAge == null) x.inLawVisitAge = -1;
    if (x.doubleDateAge == null) x.doubleDateAge = -1;
    if (x.choreAge == null) x.choreAge = -1;
    if (x.intimateCountAge !== age) {
      x.intimateCountAge = age;
      x.intimateCountYear = 0;
    }
    if (nativeBcOn && x.bcMethod === "none") x.bcMethod = "pill";
    else if (!nativeBcOn && (x.bcMethod === "pill" || x.bcMethod === "iud") && (isFemPlayer ? s && s.bc === false : L.bc === false)) {
      x.bcMethod = "none";
    }
    return x;
  }

  function isOnLongBc(L) {
    const s = st();
    const x = extOf(L);
    if (!s || !L || !x) return false;
    const nativeOn = bioSex() === "f" ? !!s.bc : !!L.bc;
    return nativeOn || x.bcMethod === "pill" || x.bcMethod === "iud";
  }

  function setBcMethod(L, method) {
    const s = st();
    const x = extOf(L);
    if (!s || !L || !x) return;
    x.bcMethod = method;
    const longTerm = method === "pill" || method === "iud";
    if (bioSex() === "f") s.bc = longTerm;
    if (L.g === "f") L.bc = longTerm;
    if (!longTerm && method === "none") {
      s.bc = false;
      L.bc = false;
    }
  }

  function langObj(x) {
    return LOVE_LANGUAGES.find((l) => l.id === x.lang) || LOVE_LANGUAGES[0];
  }

  function addMemory(L, ico, title, note) {
    const x = extOf(L);
    if (!x) return;
    const s = st();
    x.memories.push({
      y: gameYear(),
      age: Number(s && s.age) || 0,
      ico: ico || "1f4d6",
      title: String(title || "Memory"),
      note: String(note || ""),
    });
    if (x.memories.length > 80) x.memories.shift();
  }

  function yearsMarried(L) {
    const s = st();
    if (!L || !L.married || !L.marriage || !Number.isFinite(L.marriage.age)) return 0;
    return Math.max(0, (Number(s && s.age) || 0) - L.marriage.age);
  }

  function phaseLabel(L) {
    const s = st();
    const age = Number(s && s.age) || 18;
    const x = extOf(L);
    if (x.separated) return "Trial Separation";
    if (isAbroad(L)) return "Long Distance";
    const yrsSinceIntimate = L.lovedAt != null ? age - L.lovedAt : age - x.startedAge;
    const yrsSinceDate = age - (x.lastDateAge ?? x.startedAge);
    if (age - x.startedAge <= 2 || (L.married && yearsMarried(L) <= 1)) return "Honeymoon Phase";
    if (L.discoveredCheating && x.trust < 45) return "Rebuilding Trust";
    if (x.passion <= 30 || (yrsSinceIntimate >= 3 && yrsSinceDate >= 3)) return "Growing Distant";
    if (x.trust >= 80 && x.passion >= 75 && (L.rel ?? 0) >= 80) return "Power Couple";
    if ((L.rel ?? 0) >= 70 && x.trust >= 65) return "Strong & Steady";
    return "Navigating Life";
  }

  function hasActiveLuxPregnancy(s, L) {
    if (!s || !Array.isArray(s.modPregnanciesV42) || !s.modPregnanciesV42.length) return false;
    return s.modPregnanciesV42.some(
      (p) =>
        p &&
        p.status !== "lossPending" &&
        p.status !== "loss" &&
        p.status !== "ended" &&
        p.status !== "born" &&
        (!L || (p.other && p.other.first === L.first && p.other.last === L.last)),
    );
  }

  function hasActivePregnancyWith(L) {
    const s = st();
    if (!s || !L) return false;
    const nat =
      Array.isArray(s.babies) &&
      s.babies.some((b) => b && b.keep && b.other && b.other.first === L.first && b.other.last === L.last);
    return nat || hasActiveLuxPregnancy(s, L);
  }

  function calcPregnancyOdds(L, opts = {}) {
    const s = st();
    if (!s || !L) return 0;
    if (L.g === bioSex()) return 0;
    if ((Array.isArray(s.babies) && s.babies.length) || hasActiveLuxPregnancy(s, bioSex() === "f" ? null : L)) return 0;
    const x = extOf(L);
    if (s.sterilized || x.sterilized) return 0;

    let method = opts.method;
    if (!method) {
      method = isOnLongBc(L) ? (x.bcMethod === "iud" ? "iud" : "pill") : x.bcMethod || "none";
    }
    if (method === "iud") return 0.004;
    if (method === "pill") return 0.015;
    if (method === "condom") return 0.025;

    const isFem = bioSex() === "f";
    const fAge = isFem ? s.age : pAge(L);
    if (fAge < 18 || fAge > 45) return 0;
    const fert = isFem
      ? s.attrs && s.attrs.Fertility != null
        ? Number(s.attrs.Fertility)
        : 50
      : (L.fertility ??= ri(25, 100));
    const boosted = x.ovulationBoostAge === s.age;
    const ageFactor = boosted
      ? fAge <= 32 ? 1 : fAge <= 37 ? 0.88 : fAge <= 42 ? 0.65 : 0.38
      : fAge <= 30 ? 1 : fAge <= 35 ? 0.84 : fAge <= 40 ? 0.56 : 0.25;
    const fertScale = Math.max(boosted ? 0.55 : 0.3, fert / 50);
    const base = (opts.trying ? 0.56 : 0.32) + (boosted ? 0.16 : 0);
    return Math.min(0.86, base * fertScale * ageFactor);
  }

  function triggerNativePregnancy(L) {
    saveGame();
    if (window.LOVE && typeof window.LOVE.pregnancyCard === "function") {
      setTimeout(() => {
        try {
          window.LOVE.pregnancyCard(L, { partner: L });
        } catch (e) {
          console.warn("[relationship-ext] pregnancyCard fallback", e);
          queueIt(() => window.LOVE.pregnancyCard(L, { partner: L }));
        }
      }, 120);
      return;
    }
    const s = st();
    if (!s) return;
    (s.babies ||= []).push({
      due: (Number(s.age) || 18) + 1,
      keep: true,
      role: pTitle(L).toLowerCase(),
      other: { first: L.first, last: L.last, g: L.g, look: L.look },
    });
    sayIt(`We found out we're expecting a baby with ${L.first}!`);
    saveGame();
    if (typeof notice === "function") notice("Pregnancy", `You and ${L.first} are expecting a baby!`, returnToLover(L), true);
  }

  // ------------------------------------------------------------------ 1. EXTENDED MAKE LOVE (18+, tasteful)
  function extendedMakeLove(L, cfg = {}) {
    const s = st();
    if (!s || !L) return;
    const p = pron(L);
    const title = pTitle(L).toLowerCase();
    if (s.age < 18 || pAge(L) < 18) {
      return typeof notice === "function" && notice("Make Love", "You both need to be at least 18.", returnToLover(L), true);
    }
    const x = extOf(L);

    // Abroad / LDR check (unless currently visiting via Fly/Travel to Visit)
    if (isAbroad(L) && !cfg.bypassLdr) {
      return jCard({
        tag: "Long Distance",
        person: personObj(L, "sad"),
        iconSrc: "emoji/2708-fe0f.png",
        title: "Miles Apart",
        close: true,
        lead: `Your ${title}, ${L.first}, currently lives in <b>${esc(abroadCountryName(L))}</b>. You can't be intimate in person from another country.`,
        choices: [
          ["Open Long-Distance Menu (Visit / Call)", () => ldrMenu(L)],
          ["Back", returnToLover(L)],
        ],
      });
    }

    // Realistic Consent & Readiness Check
    if (x.separated) {
      return jCard({
        tag: pTitle(L),
        person: personObj(L, "sad"),
        iconSrc: "emoji/1f494.png",
        title: "Not Ready",
        lead: `${L.first} stepped back gently. "We're still on a trial separation. Let's figure out where we stand first."`,
        ok: returnToLover(L),
      });
    }

    const health = Number(s.stats && s.stats.Health) || 70;
    const isTtc = x.ttcActiveAge === s.age;
    let declineChance = 0;
    let declineReason = "";
    if (L.unresolvedArgument) {
      declineChance = 0.72;
      declineReason = `"We still haven't resolved our last fight," ${L.first} said. "I'm not in the mood right now."`;
    } else if ((L.rel ?? 50) < 25) {
      declineChance = 0.85;
      declineReason = `${L.first} shook ${p.his} head. "Things have been rough between us. I just don't feel close right now."`;
    } else if (isTtc ? x.intimateCountYear >= 10 : x.intimateCountYear >= 6) {
      declineChance = isTtc ? 0.25 : 0.45;
      declineReason = `${L.first} laughed and pulled the blanket up. "We've been nonstop lately—let's catch our breath and just cuddle tonight."`;
    } else if (health < 25) {
      declineChance = 0.6;
      declineReason = `${L.first} checked your forehead. "You look exhausted. Get some rest first, okay?"`;
    } else if (x.passion < 20 && (L.rel ?? 50) < 50) {
      declineChance = 0.5;
      declineReason = `${L.first} sighed. "Honestly, we barely spend quality time together anymore. I'm just not feeling the spark tonight."`;
    }

    if (declineChance > 0 && ch(declineChance)) {
      sayIt(`I tried to get intimate with my ${title}, ${L.first}, but ${p.he} wasn't in the mood.`);
      return jCard({
        tag: pTitle(L),
        person: personObj(L, "sad"),
        iconSrc: "emoji/1f61e.png",
        title: "Not Tonight",
        lead: declineReason,
        bars: [
          ["Relationship", L.rel ?? 50],
          ["Passion", x.passion],
          ["Trust", x.trust],
        ],
        choices: [
          [
            "Respect it & cuddle instead",
            () => {
              x.trust = clampN(x.trust + ri(2, 4));
              L.rel = clampN((L.rel ?? 50) + ri(1, 3));
              sayIt(`I respected ${L.first}'s space and we spent a quiet evening together.`);
              saveGame();
              notice("Understood", `${L.first} appreciated that you respected ${p.his} boundaries.`, returnToLover(L), true);
            },
          ],
          [
            "Suggest a Date Night first",
            () => dateNightMenu(L),
          ],
          ["Leave it alone", returnToLover(L)],
        ],
      });
    }

    // Step 1: Choose Mood & Setting (era-aware)
    const old = isOld();
    const moods = old
      ? [
          { id: "home", label: "Quiet Evening at Home (Free)", cost: 0, bonus: 4, chem: 2, tag: "spontaneous" },
          { id: "candle", label: `Candlelight & Warm Wine (${money(price(25))})`, cost: price(25), bonus: 12, chem: 4, tag: "romantic" },
          { id: "hotel", label: `Countryside Inn Suite (${money(price(120))})`, cost: price(120), bonus: 18, chem: 6, tag: "getaway" },
          { id: "quick", label: "Brief Stolen Moment (Free)", cost: 0, bonus: -4, chem: 0, tag: "quick" },
        ]
      : [
          { id: "home", label: "Spontaneous at Home (Free)", cost: 0, bonus: 4, chem: 2, tag: "spontaneous" },
          { id: "candle", label: `Romantic Candlelight (${money(price(120))})`, cost: price(120), bonus: 12, chem: 4, tag: "romantic" },
          { id: "hotel", label: `Boutique Hotel Night (${money(price(480))})`, cost: price(480), bonus: 18, chem: 6, tag: "getaway" },
          { id: "quick", label: "Quick Moment (Free)", cost: 0, bonus: -4, chem: 0, tag: "quick" },
        ];

    jCard({
      tag: pTitle(L),
      person: personObj(L, "happy"),
      iconSrc: "emoji/2764-fe0f.png",
      title: "Intimate Evening",
      close: true,
      lead: `Things are heating up with your ${title}, ${L.first}.<br><br>Set the mood first:`,
      bars: [
        ["Chemistry", x.chemistry],
        ["Passion", x.passion],
      ],
      choices: moods.map((m) => [
        m.label,
        () => {
          if (m.cost > 0 && (Number(s.money) || 0) < m.cost) {
            return notice("Not enough cash", `You need ${money(m.cost)} for ${m.label.split("(")[0].trim()}.`, () => extendedMakeLove(L, cfg), true);
          }
          if (m.cost > 0) {
            s.money -= m.cost;
            renderAll();
          }
          chooseProtectionStep(L, m);
        },
      ]),
    });
  }

  function chooseProtectionStep(L, mood) {
    const s = st();
    const x = extOf(L);
    const sameSex = L.g === bioSex();
    const sterile = !!(s.sterilized || x.sterilized);
    const onLongBc = isOnLongBc(L);
    const bcLabel = x.bcMethod === "iud" ? "IUD" : "Birth Control";
    const alreadyExpecting = Array.isArray(s.babies) && s.babies.length > 0;

    if (sameSex || sterile) {
      return resolveIntimacy(L, mood, { method: sterile ? "sterile" : "none", trying: false, unprotected: false });
    }

    const old = isOld();
    const unprotOddsPct = Math.round(calcPregnancyOdds(L, { method: onLongBc ? (x.bcMethod === "iud" ? "iud" : "pill") : "none", trying: false }) * 100);
    const tryOddsPct = Math.round(calcPregnancyOdds(L, { method: "none", trying: true }) * 100);
    const fAge = bioSex() === "f" ? s.age : pAge(L);

    const statusLines = [];
    if (alreadyExpecting) {
      statusLines.push("<b>Pregnancy:</b> Already expecting a baby this year.");
    } else {
      statusLines.push(
        onLongBc
          ? `<b>Birth control:</b> ACTIVE (${bcLabel}) — ~${unprotOddsPct}% chance unless paused.`
          : `<b>Conception chance:</b> ~${unprotOddsPct}% unprotected · <b>~${tryOddsPct}%</b> actively trying${x.ovulationBoostAge === s.age ? " (Boosted!)" : ""}.`,
      );
      if (fAge > 45) statusLines.push("<i>Note: Natural conception is past age 45.</i>");
      else if (tryOddsPct < 35 && x.ovulationBoostAge !== s.age) {
        statusLines.push(`<i>Tip: Visit Family Planning for ${old ? "a Fertility Tonic" : "Ovulation Tracking & Fertility Boost"}.</i>`);
      }
    }

    const choices = [
      [
        onLongBc
          ? `Use protection (on ${bcLabel})`
          : old
            ? "Be cautious (Withdrawal / Natural)"
            : "Use protection (Condom)",
        () => resolveIntimacy(L, mood, { method: onLongBc ? (x.bcMethod === "iud" ? "iud" : "pill") : "condom", trying: false, unprotected: false }),
      ],
      [
        onLongBc ? `Don't use extra protection (${bcLabel} still active)` : "Don't use protection",
        () => resolveIntimacy(L, mood, { method: onLongBc ? (x.bcMethod === "iud" ? "iud" : "pill") : "none", trying: false, unprotected: !onLongBc }),
      ],
      [
        alreadyExpecting ? "Share a loving night together" : `Actively try for a baby (~${tryOddsPct}% chance)`,
        () => {
          if (onLongBc && !alreadyExpecting) {
            return jCard({
              tag: "Family Planning",
              person: personObj(L, "happy"),
              iconSrc: "emoji/1f476.png",
              title: "Pause Birth Control?",
              lead: `${bioSex() === "f" ? "You are" : `${L.first} is`} currently using ${bcLabel}. Pause birth control and actively try for a baby?`,
              choices: [
                [
                  "Yes, pause BC & try for a baby",
                  () => {
                    setBcMethod(L, "none");
                    x.ttcActiveAge = s.age;
                    saveGame();
                    resolveIntimacy(L, mood, { method: "none", trying: true, unprotected: true });
                  },
                ],
                ["Keep using protection", () => resolveIntimacy(L, mood, { method: x.bcMethod === "iud" ? "iud" : "pill", trying: false, unprotected: false })],
              ],
            });
          }
          x.ttcActiveAge = s.age;
          resolveIntimacy(L, mood, { method: "none", trying: true, unprotected: true });
        },
      ],
    ];

    jCard({
      tag: pTitle(L),
      person: personObj(L, "happy"),
      iconSrc: "emoji/2764-fe0f.png",
      title: "Protection & Intent",
      close: true,
      lead: `How do you and ${L.first} want to handle protection tonight?<br><br>${statusLines.join("<br>")}`,
      choices,
    });
  }

  function resolveIntimacy(L, mood, opts) {
    const s = st();
    const x = extOf(L);
    const p = pron(L);
    const title = pTitle(L).toLowerCase();
    const old = isOld();
    const firstTime =
      !s.notVirgin &&
      !(s.lovers || []).some((e) => e && e.intimate) &&
      !(s.exes || []).some((e) => e && e.intimate);

    // Factor-based Enjoyment (NOT pure random!)
    const health = Number(s.stats && s.stats.Health) || 70;
    const hap = Number(s.stats && s.stats.Happiness) || 65;
    const langBonus = x.lang === "touch" ? 8 : mood.id === "hotel" && x.lang === "gifts" ? 7 : 0;
    const baseScore =
      0.34 * x.chemistry +
      0.26 * x.passion +
      0.18 * (L.rel ?? 60) +
      0.12 * health +
      0.1 * hap +
      mood.bonus +
      langBonus;

    // Slight chance of a realistic slice-of-life interruption (kids/pets/phone)
    const interrupted = Array.isArray(s.kids) && s.kids.some((k) => !k.dead && (s.age - (k.born ?? s.age)) < 12) && ch(0.14);
    const yourScore = clampN(baseScore + ri(-10, 10) - (interrupted ? 18 : 0), 18, 100);
    const partnerScore = clampN(baseScore + (x.trust - 50) * 0.15 + ri(-10, 10) - (interrupted ? 16 : 0), 18, 100);

    L.intimate = true;
    s.notVirgin = true;
    L.lovedAt = s.age;
    x.intimateCountYear = (x.intimateCountYear || 0) + 1;
    if (opts.unprotected) x.unprotectedAge = s.age;

    const avg = (yourScore + partnerScore) / 2;
    const relGain = avg >= 75 ? ri(4, 8) : avg >= 50 ? ri(2, 5) : ri(0, 2);
    L.rel = clampN((L.rel ?? 50) + (x.intimateCountYear > 1 ? Math.ceil(relGain / 2) : relGain));
    x.passion = clampN(x.passion + (avg >= 70 ? ri(5, 10) : ri(1, 4)));
    x.chemistry = clampN(x.chemistry + mood.chem + (avg >= 75 ? ri(1, 3) : 0));
    applyFx({ Happiness: avg >= 70 ? ri(4, 8) : ri(1, 4) });
    if (typeof hookupSound === "function") {
      try {
        hookupSound();
      } catch {
        // ignore
      }
    }
    const scr = document.getElementById("screen");
    if (scr) scr.classList.remove("open");

    if (firstTime) addMemory(L, "2764-fe0f", "First intimate night", `Shared my first time with ${L.first}.`);
    else if (mood.id === "hotel") addMemory(L, "2728", old ? "Countryside inn getaway" : "Boutique hotel getaway", `An unforgettable romantic night with ${L.first}.`);

    const noteLine = firstTime
      ? `I lost my virginity to my ${title}, ${L.first}.`
      : opts.trying
        ? `My ${title}, ${L.first}, and I tried for a baby.`
        : `I shared a ${mood.tag} intimate evening with my ${title}, ${L.first}${opts.unprotected ? " without protection" : ""}.`;
    sayIt(noteLine);

    const odds = calcPregnancyOdds(L, opts);
    const conceived = odds > 0 && ch(odds);
    const slipNote = !opts.unprotected && conceived ? " (The protection slipped!)" : "";
    saveGame();

    const barsHtml = [
      ["Your Enjoyment", yourScore],
      [`${p.His} Enjoyment`, partnerScore],
      ["Chemistry", x.chemistry],
    ];

    // Step 3: Aftercare / Pillow Talk
    jCard({
      tag: pTitle(L),
      person: personObj(L, avg >= 60 ? "happy" : "neutral"),
      iconSrc: "emoji/2764-fe0f.png",
      title: firstTime ? "Rite of Passage" : interrupted ? "Awkward Interruption" : avg >= 80 ? "Electric Chemistry" : "Close Moment",
      lead:
        (interrupted
          ? `Halfway through, a loud knock at the bedroom door broke the spell—you both ended up laughing it off.${slipNote}`
          : avg >= 80
            ? `Everything clicked effortlessly with ${L.first}. You both felt closer than ever.${slipNote}`
            : `You shared an intimate moment with ${L.first}.${slipNote}`) +
        "<br><br>What do you do afterward?",
      bars: barsHtml,
      choices: [
        [
          "Pillow talk & cuddle",
          () => {
            const bonus = x.lang === "touch" || x.lang === "words" ? 4 : 0;
            x.trust = clampN(x.trust + ri(3, 6) + bonus);
            x.passion = clampN(x.passion + ri(2, 4));
            L.rel = clampN((L.rel ?? 50) + ri(1, 4));
            applyFx({ Happiness: ri(2, 4) });
            if (x.lang === "touch" && !x.langKnown) x.langKnown = true;
            sayIt(`We stayed up talking and cuddling afterward.`);
            saveGame();
            if (conceived) return triggerNativePregnancy(L);
            returnToLover(L)();
          },
        ],
        [
          old ? "Share tea by the hearth" : "Grab snacks & watch a show",
          () => {
            x.trust = clampN(x.trust + ri(1, 3));
            L.rel = clampN((L.rel ?? 50) + ri(1, 3));
            saveGame();
            if (conceived) return triggerNativePregnancy(L);
            returnToLover(L)();
          },
        ],
        [
          old ? "Turn away & blow out the candle" : "Roll over & scroll your phone",
          () => {
            x.passion = clampN(x.passion - ri(4, 8));
            L.rel = clampN((L.rel ?? 50) - ri(2, 5));
            sayIt(old ? `${L.first} looked hurt when I turned away right afterward.` : `${L.first} looked disappointed when I immediately got on my phone afterward.`);
            saveGame();
            if (conceived) return triggerNativePregnancy(L);
            returnToLover(L)();
          },
        ],
      ],
    });
  }

  // ------------------------------------------------------------------ 2. DATE NIGHT & GETAWAY (era + LDR + weekly aware)
  function dateNightMenu(L) {
    const s = st();
    const x = extOf(L);
    const p = pron(L);
    if (isAbroad(L)) {
      return ldrMenu(L);
    }
    const wk = currentWeekNo();
    const weekCooldownOk = wk > 0 && x.dateAge === s.age && wk - (x.dateWeek ?? -99) >= 12;
    if (x.dateAge === s.age && !weekCooldownOk) {
      return notice(
        "Date Night",
        wk > 0
          ? `You already went on a special date night with ${L.first} recently. Try again in a few weeks or next year!`
          : `You already went on a special date night with ${L.first} this year. Save the next surprise for next year!`,
        returnToLover(L),
        true,
      );
    }
    const opts = isOld() ? DATE_OPTIONS_1800 : DATE_OPTIONS;
    jCard({
      tag: "Date Night",
      person: personObj(L, "happy"),
      iconSrc: "emoji/1f377.png",
      title: `Plan a Date with ${L.first}`,
      close: true,
      lead: `Choose how to spend a dedicated evening with ${L.first}.${x.langKnown ? `<br><br><b>Tip:</b> ${L.first}'s love language is <b>${langObj(x).name}</b>.` : ""}`,
      choices: opts.map((d) => {
        const cost = price(d.cost);
        return [
          `${d.name} (${money(cost)})`,
          () => {
            if ((Number(s.money) || 0) < cost) {
              return notice("Too expensive", `You need ${money(cost)} for ${d.name}.`, () => dateNightMenu(L), true);
            }
            s.money -= cost;
            renderAll();
            x.dateAge = s.age;
            x.dateWeek = wk;
            x.lastDateAge = s.age;

            const vibe = pVibe(L);
            const matchLang = x.lang === d.lang;
            const mult = matchLang ? 1.5 : 1;
            const goldPenalty = vibe === "gold" && d.cost < 100 ? -4 : vibe === "gold" && d.cost >= 600 ? 6 : 0;

            const dRel = Math.round(ri(d.rel[0], d.rel[1]) * mult) + goldPenalty;
            const dPas = Math.round(ri(d.passion[0], d.passion[1]) * mult);
            const dTr = Math.round(ri(d.trust[0], d.trust[1]) * mult);
            const dCh = Math.round(ri(d.chem[0], d.chem[1]) * mult);

            L.rel = clampN((L.rel ?? 50) + dRel);
            x.passion = clampN(x.passion + dPas);
            x.trust = clampN(x.trust + dTr);
            x.chemistry = clampN(x.chemistry + dCh);
            if (matchLang) x.langKnown = true;
            applyFx({ Happiness: ri(3, 7) });
            playIt("coins");

            sayIt(`I took ${L.first} out for ${d.name.toLowerCase()} (${money(cost)}).`);
            addMemory(L, "1f377", d.name, `${d.desc}${matchLang ? ` Matched ${p.his} love language!` : ""}`);
            saveGame();

            jCard({
              tag: "Date Night",
              person: personObj(L, dRel >= 0 ? "happy" : "sad"),
              iconSrc: "emoji/2728.png",
              title: matchLang ? "Perfect Match!" : dRel >= 0 ? "Memorable Night" : "Mixed Reception",
              lead:
                `${d.desc}<br><br>` +
                (matchLang
                  ? `${L.first} beamed the whole night—this hit ${p.his} love language (<b>${langObj(x).name}</b>) right on target!`
                  : goldPenalty < 0
                    ? `${L.first} smiled politely, though ${p.he} clearly hoped for somewhere pricier.`
                    : `${L.first} had a great time and thanked you for making the effort.`),
              bars: [
                ["Relationship", L.rel],
                ["Passion", x.passion],
                ["Trust", x.trust],
              ],
              ok: returnToLover(L),
            });
          },
        ];
      }),
    });
  }

  // ------------------------------------------------------------------ 2B. LONG-DISTANCE RELATIONSHIP (LDR) MODE
  function ldrMenu(L) {
    const s = st();
    const x = extOf(L);
    const p = pron(L);
    const old = isOld();
    const dest = abroadCountryName(L);
    const choices = [];

    // 1. Video Call Date / Love Letter (Free)
    if (x.ldrContactAge !== s.age) {
      choices.push([
        old ? "Send a heartfelt courtship letter (Free)" : "Schedule a Video Call Date (Free)",
        () => {
          x.ldrContactAge = s.age;
          x.lastDateAge = s.age;
          const langBonus = x.lang === "words" || x.lang === "time" ? 5 : 0;
          x.trust = clampN(x.trust + ri(5, 9) + langBonus);
          x.passion = clampN(x.passion + ri(4, 8));
          L.rel = clampN((L.rel ?? 50) + ri(4, 8));
          applyFx({ Happiness: ri(2, 5) });
          sayIt(old ? `I sent a heartfelt letter across the sea to ${L.first} in ${dest}.` : `I had a long video call date with ${L.first} in ${dest}.`);
          addMemory(L, old ? "1f48c" : "1f4f1", old ? "Letters across distance" : "Long-distance video date", `Stayed close with ${L.first} while apart (${dest}).`);
          saveGame();
          notice(
            old ? "Letter Sent" : "Connected!",
            old
              ? `${L.first} wrote back warmly—distance couldn't dull the bond.`
              : `You and ${L.first} talked for hours on video until sunrise.`,
            returnToLover(L),
            true,
          );
        },
      ]);
    }

    // 2. Send Care Package / Keepsake Parcel
    const pkgCost = price(old ? 40 : 180);
    choices.push([
      old ? `Send a keepsake parcel (${money(pkgCost)})` : `Send a surprise Care Package (${money(pkgCost)})`,
      () => {
        if ((Number(s.money) || 0) < pkgCost) {
          return notice("Not enough cash", `You need ${money(pkgCost)}.`, () => ldrMenu(L), true);
        }
        s.money -= pkgCost;
        x.ldrContactAge = s.age;
        x.lastDateAge = s.age;
        const langBonus = x.lang === "gifts" || x.lang === "acts" ? 6 : 0;
        L.rel = clampN((L.rel ?? 50) + ri(5, 9) + langBonus);
        x.trust = clampN(x.trust + ri(4, 8));
        x.passion = clampN(x.passion + ri(3, 6));
        if (x.lang === "gifts") x.langKnown = true;
        renderAll();
        sayIt(`I mailed a care package to ${L.first} in ${dest}.`);
        addMemory(L, "1f4e6", "Care package", `Sent a thoughtful parcel to ${L.first} in ${dest}.`);
        saveGame();
        notice("Delivered!", `${L.first} was overjoyed when your parcel arrived in ${dest}!`, returnToLover(L), true);
      },
    ]);

    // 3. Fly / Travel to Visit (unlocks in-person romantic weekend + intimacy!)
    const tripCost = price(old ? 320 : 1400);
    if (x.ldrVisitAge !== s.age) {
      choices.push([
        old ? `Book passage to visit ${L.first} (${money(tripCost)})` : `Fly to ${dest} to visit ${L.first} (${money(tripCost)})`,
        () => {
          if ((Number(s.money) || 0) < tripCost) {
            return notice("Not enough cash", `You need ${money(tripCost)} for travel.`, () => ldrMenu(L), true);
          }
          s.money -= tripCost;
          x.ldrVisitAge = s.age;
          x.ldrContactAge = s.age;
          x.lastDateAge = s.age;
          L.rel = clampN((L.rel ?? 50) + ri(8, 14));
          x.passion = clampN(x.passion + ri(10, 16));
          x.trust = clampN(x.trust + ri(6, 11));
          x.chemistry = clampN(x.chemistry + ri(4, 8));
          applyFx({ Happiness: ri(5, 10) });
          renderAll();
          sayIt(`I traveled all the way to ${dest} to reunite with ${L.first}.`);
          addMemory(L, "2708-fe0f", `Reunited in ${dest}`, `Traveled abroad to spend a passionate weekend with ${L.first}.`);
          saveGame();
          const canIntimate = s.age >= 18 && pAge(L) >= 18;
          jCard({
            tag: "Long Distance",
            person: personObj(L, "happy"),
            iconSrc: "emoji/2708-fe0f.png",
            title: `Reunited in ${dest}!`,
            lead: `${L.first} ran into your arms the moment you arrived in ${dest}. Every mile was worth it.`,
            bars: [
              ["Relationship", L.rel],
              ["Passion", x.passion],
              ["Trust", x.trust],
            ],
            choices: [
              ...(canIntimate ? [["Spend an intimate evening together", () => extendedMakeLove(L, { bypassLdr: true })]] : []),
              ["Enjoy a quiet weekend & head home", returnToLover(L)],
            ],
          });
        },
      ]);
    }

    // 4. Ask to Relocate to Your Country
    const moveCost = price(old ? 450 : 2800);
    choices.push([
      `Ask ${L.first} to relocate to your country (${money(moveCost)})`,
      () => {
        if ((Number(s.money) || 0) < moveCost) {
          return notice("Not enough cash", `Helping ${L.first} relocate costs ${money(moveCost)}.`, () => ldrMenu(L), true);
        }
        const acceptProb = clampN(25 + (L.rel ?? 50) * 0.45 + x.trust * 0.3 + (L.married ? 20 : 0), 20, 95) / 100;
        if (ch(acceptProb)) {
          s.money -= moveCost;
          const homeCity = s.city || (typeof COUNTRIES !== "undefined" && COUNTRIES[s.country] && COUNTRIES[s.country][1]) || "";
          L.livesIn = s.country;
          L.country = s.country;
          L.residenceCountry = s.country;
          L.currentCountry = s.country;
          L.modRelationshipResidenceV31 = s.country;
          L.modFriendResidence = s.country;
          if (homeCity) {
            L.city = homeCity;
            L.residenceCity = homeCity;
            L.livesInCity = homeCity;
            L.currentCity = homeCity;
          }
          if (L.internationalDateV1 && typeof L.internationalDateV1 === "object") {
            L.internationalDateV1.country = s.country;
            if (homeCity) L.internationalDateV1.city = homeCity;
            L.internationalDateV1.relocated = true;
          }
          if (L.npcLocationExpansionV1 && typeof L.npcLocationExpansionV1 === "object") {
            L.npcLocationExpansionV1.country = s.country;
            if (homeCity) L.npcLocationExpansionV1.city = homeCity;
          }
          if (L.__npcVacationLocationV1 && typeof L.__npcVacationLocationV1 === "object") {
            L.__npcVacationLocationV1 = { country: s.country, city: homeCity || L.__npcVacationLocationV1.city };
          }
          if (L.look && L.look.__npcSwitchResidenceV1 && typeof L.look.__npcSwitchResidenceV1 === "object") {
            L.look.__npcSwitchResidenceV1.country = s.country;
            if (homeCity) L.look.__npcSwitchResidenceV1.city = homeCity;
          }
          L.rel = clampN((L.rel ?? 50) + ri(8, 14));
          x.trust = clampN(x.trust + ri(8, 12));
          x.passion = clampN(x.passion + ri(8, 14));
          applyFx({ Happiness: ri(6, 12) });
          renderAll();
          sayIt(`${L.first} relocated from ${dest} to live in the same country as me!`);
          addMemory(L, "1f3e0", "Closed the distance", `${L.first} moved from ${dest} so we can finally live together.`);
          saveGame();
          notice("Distance Closed!", `${L.first} packed up and moved to be with you. No more long distance!`, returnToLover(L), true);
        } else {
          sayIt(`I asked ${L.first} to relocate from ${dest}, but ${p.he} isn't ready to move yet.`);
          notice("Not Ready Yet", `${L.first} loves you, but needs stronger trust or more time before uprooting ${p.his} life in ${dest}.`, returnToLover(L), true);
        }
      },
    ]);

    jCard({
      tag: "Long Distance",
      person: personObj(L, "happy"),
      iconSrc: "emoji/2708-fe0f.png",
      title: `Long Distance (${dest})`,
      close: true,
      lead: `${L.first} currently lives in <b>${esc(dest)}</b>. Keep the spark alive across the miles—or bring ${p.him} home.`,
      bars: [
        ["Trust", x.trust],
        ["Passion", x.passion],
      ],
      choices,
    });
  }

  // ------------------------------------------------------------------ 3. DEEP TALK & BOUNDARIES (+ FL_MH synergy)
  function deepTalkCard(L) {
    const s = st();
    const x = extOf(L);
    const p = pron(L);
    if (x.deepTalkAge === s.age) {
      return notice("Deep Talk", `You already had a heart-to-heart with ${L.first} this year.`, returnToLover(L), true);
    }
    const choices = [
      [
        "Discover love language & needs",
        () => {
          x.deepTalkAge = s.age;
          x.langKnown = true;
          x.trust = clampN(x.trust + ri(4, 8));
          L.rel = clampN((L.rel ?? 50) + ri(3, 6));
          const ll = langObj(x);
          sayIt(`I had a deep conversation with ${L.first} and learned ${p.his} love language is ${ll.name}.`);
          addMemory(L, "1f4ac", "Heart-to-heart talk", `Learned ${L.first}'s love language: ${ll.name}.`);
          saveGame();
          notice("Closer Than Before", `${L.first} opened up to you.<br><br><b>Love Language:</b> ${ll.name}<br>${ll.hint}.`, returnToLover(L), true);
        },
      ],
      [
        "Discuss intimacy & personal boundaries",
        () => {
          x.deepTalkAge = s.age;
          x.chemistry = clampN(x.chemistry + ri(5, 10));
          x.trust = clampN(x.trust + ri(4, 7));
          x.passion = clampN(x.passion + ri(3, 6));
          L.rel = clampN((L.rel ?? 50) + ri(2, 5));
          sayIt(`${L.first} and I talked openly about our comfort levels and boundaries.`);
          saveGame();
          notice("Mutual Respect", `Being honest about boundaries boosted your chemistry and trust with ${L.first}.`, returnToLover(L), true);
        },
      ],
      [
        "Talk about our future & family plans",
        () => {
          x.deepTalkAge = s.age;
          x.trust = clampN(x.trust + ri(4, 8));
          L.rel = clampN((L.rel ?? 50) + ri(3, 7));
          if (L.unresolvedArgument && ch(0.45)) {
            L.unresolvedArgument = false;
            addMemory(L, "1f91d", "Cleared the air", `Talked through lingering tension with ${L.first}.`);
          }
          sayIt(`${L.first} and I aligned on our long-term plans together.`);
          saveGame();
          notice("On the Same Page", `You and ${L.first} feel more aligned about the future.`, returnToLover(L), true);
        },
      ],
    ];

    if (hasMhBurden() || getMhState() || x.trust >= 50) {
      choices.push([
        "Open up about mental health & stress",
        () => {
          x.deepTalkAge = s.age;
          const supportive = x.trust >= 45 || (L.rel ?? 50) >= 55;
          if (supportive) {
            const helpedMh = sootheMentalHealth(ri(12, 22), ri(6, 12));
            x.trust = clampN(x.trust + ri(6, 11));
            L.rel = clampN((L.rel ?? 50) + ri(4, 8));
            applyFx({ Happiness: ri(4, 8) });
            sayIt(`I opened up to ${L.first} about what's been weighing on my mind, and ${p.he} truly listened.`);
            addMemory(L, "1f498", "Emotional safe harbor", `Shared my mental load with ${L.first} and felt supported.`);
            saveGame();
            notice(
              "Weight Lifted",
              `${L.first} held your hand and listened without judgment.${helpedMh ? "<br><br>Your stress and mental health symptoms eased noticeably." : ""}`,
              returnToLover(L),
              true,
            );
          } else {
            x.trust = clampN(x.trust + ri(1, 3));
            applyFx({ Happiness: ri(0, 2) });
            sayIt(`I tried opening up to ${L.first} about my stress, though we still have trust to build.`);
            saveGame();
            notice("A First Step", `${L.first} tried to listen, though low trust made it hard to fully open up.`, returnToLover(L), true);
          }
        },
      ]);
    }

    jCard({
      tag: pTitle(L),
      person: personObj(L, "neutral"),
      iconSrc: "emoji/1f4ac.png",
      title: "Deep Talk & Boundaries",
      close: true,
      lead: `Sit down with ${L.first} with no distractions. What do you want to talk about?`,
      choices,
    });
  }

  // ------------------------------------------------------------------ 4. COUPLES THERAPY (+ FL_MH & 1800s synergy)
  function couplesTherapyCard(L) {
    const s = st();
    const x = extOf(L);
    const p = pron(L);
    const old = isOld();
    const cost = price(old ? 55 : 350);
    if (x.therapyAge === s.age) {
      return notice(old ? "Counseling" : "Couples Therapy", `You already attended a counseling session this year.`, returnToLover(L), true);
    }
    if (isAbroad(L) && old) {
      return notice("Too Far Apart", `${L.first} lives in ${abroadCountryName(L)}. Visit ${p.him} or correspond by letter first.`, () => ldrMenu(L), true);
    }
    const issues = [];
    if (L.unresolvedArgument) issues.push("Unresolved argument");
    if (L.discoveredCheating) issues.push("Past infidelity");
    if (x.separated) issues.push("Trial separation");
    if (x.trust < 50) issues.push("Low trust");
    if (x.passion < 40) issues.push("Fading spark");
    if (hasMhBurden()) issues.push("Mental health stress");

    const titleTxt = old ? "Marriage Counsel & Mediation" : isAbroad(L) ? "Online Couples Therapy" : "Couples Therapy";
    jCard({
      tag: titleTxt,
      person: personObj(L, "neutral"),
      iconSrc: "emoji/1f9e0.png",
      title: titleTxt,
      close: true,
      lead:
        (old
          ? `A respected elder and mediator can help you and ${L.first} mend misunderstandings and restore harmony.`
          : `A licensed therapist can help you and ${L.first} work through friction and rebuild trust${isAbroad(L) ? " over video" : ""}.`) +
        `<br><br><b>Focus areas:</b> ${issues.length ? issues.join(", ") : "Preventive maintenance"}<br><b>Session fee:</b> ${money(cost)}`,
      bars: [
        ["Relationship", L.rel ?? 50],
        ["Trust", x.trust],
        ["Passion", x.passion],
      ],
      choices: [
        [
          `Book a session (${money(cost)})`,
          () => {
            if ((Number(s.money) || 0) < cost) {
              return notice("Not enough cash", `You need ${money(cost)} for this session.`, returnToLover(L), true);
            }
            s.money -= cost;
            renderAll();
            x.therapyAge = s.age;

            const agrees = ch(clampN(35 + (L.rel ?? 50) * 0.65, 25, 95) / 100);
            if (!agrees) {
              sayIt(`I booked counseling, but ${L.first} refused to go.`);
              saveGame();
              return notice("Refused", `${L.first} said ${p.he} isn't ready to talk to a stranger about your problems yet.`, returnToLover(L), true);
            }

            L.rel = clampN((L.rel ?? 50) + ri(8, 16));
            x.trust = clampN(x.trust + ri(10, 18));
            x.passion = clampN(x.passion + ri(4, 10));
            const healed = [];
            if (L.unresolvedArgument) {
              L.unresolvedArgument = false;
              healed.push("resolved your lingering argument");
            }
            if (L.discoveredCheating && x.trust >= 55 && ch(0.65)) {
              L.discoveredCheating = false;
              healed.push("began moving past old infidelity");
            }
            if (x.separated && (L.rel ?? 0) >= 55) {
              x.separated = false;
              x.mediatedBy = null;
              healed.push("ended the trial separation");
            }
            const mhRelieved = sootheMentalHealth(ri(10, 18), ri(5, 10));
            if (mhRelieved) healed.push("eased your mental health stress");
            applyFx({ Happiness: ri(3, 7) });
            sayIt(`${L.first} and I went to ${titleTxt.toLowerCase()}. It helped us communicate honestly.`);
            addMemory(L, "1f9e0", `${titleTxt} breakthrough`, healed.length ? `We ${healed.join(" and ")}.` : `Strengthened communication with ${L.first}.`);
            saveGame();

            jCard({
              tag: titleTxt,
              person: personObj(L, "happy"),
              iconSrc: "emoji/1f91d.png",
              title: "Breakthrough",
              lead:
                `The session was intense, honest, and genuinely helpful.` +
                (healed.length ? `<br><br>You and ${L.first} <b>${healed.join(" and ")}</b>.` : ""),
              bars: [
                ["Relationship", L.rel],
                ["Trust", x.trust],
                ["Passion", x.passion],
              ],
              ok: returnToLover(L),
            });
          },
        ],
        ["Not now", returnToLover(L)],
      ],
    });
  }

  // ------------------------------------------------------------------ 4B. IN-LAWS & DOUBLE DATE
  function socialCircleCard(L) {
    const s = st();
    const x = extOf(L);
    const p = pron(L);
    const old = isOld();
    const choices = [];

    if (x.inLawVisitAge !== s.age && !isAbroad(L)) {
      const giftCost = price(old ? 25 : 140);
      choices.push([
        `Visit / Host ${L.first}'s Family (${x.inLawRel}% bond)`,
        () => {
          jCard({
            tag: "In-Laws",
            person: personObj(L, "happy"),
            iconSrc: "emoji/1f37d-fe0f.png",
            title: `Dinner with ${L.first}'s Family`,
            close: true,
            lead: `How do you want to approach dinner with ${L.first}'s parents and relatives?`,
            bars: [["In-Law Bond", x.inLawRel]],
            choices: [
              [
                `Bring a thoughtful gift & charm them (${money(giftCost)})`,
                () => {
                  if ((Number(s.money) || 0) < giftCost) {
                    return notice("Not enough cash", `You need ${money(giftCost)}.`, () => socialCircleCard(L), true);
                  }
                  s.money -= giftCost;
                  x.inLawVisitAge = s.age;
                  const gain = ri(8, 15);
                  x.inLawRel = clampN(x.inLawRel + gain);
                  L.rel = clampN((L.rel ?? 50) + ri(4, 8));
                  x.trust = clampN(x.trust + ri(3, 6));
                  let giftMsg = "";
                  if (x.inLawRel >= 80 && ch(0.45)) {
                    const cashGift = price(old ? 150 : 1800);
                    s.money += cashGift;
                    giftMsg = `<br><br>${L.first}'s parents were so fond of you that they gifted you <b>${money(cashGift)}</b> for your household!`;
                  }
                  renderAll();
                  sayIt(`I brought a thoughtful gift to dinner with ${L.first}'s family.`);
                  addMemory(L, "1f37d-fe0f", "Family dinner with in-laws", `Made a warm impression on ${L.first}'s family.`);
                  saveGame();
                  notice("Warm Welcome", `${L.first}'s family loved having you over!${giftMsg}`, returnToLover(L), true);
                },
              ],
              [
                "Help cook & clean up together (Free)",
                () => {
                  x.inLawVisitAge = s.age;
                  x.inLawRel = clampN(x.inLawRel + ri(6, 12));
                  const actsBonus = x.lang === "acts" ? 5 : 0;
                  L.rel = clampN((L.rel ?? 50) + ri(4, 7) + actsBonus);
                  x.trust = clampN(x.trust + ri(4, 7));
                  if (x.lang === "acts") x.langKnown = true;
                  sayIt(`I helped cook and clean up at ${L.first}'s family dinner.`);
                  saveGame();
                  notice("Great Impression", `${L.first}'s parents praised how grounded and helpful you are.`, returnToLover(L), true);
                },
              ],
              [
                "Keep the visit short & polite (Free)",
                () => {
                  x.inLawVisitAge = s.age;
                  x.inLawRel = clampN(x.inLawRel + ri(-2, 4));
                  L.rel = clampN((L.rel ?? 50) + ri(1, 3));
                  sayIt(`I made a polite, brief visit with ${L.first}'s family.`);
                  saveGame();
                  notice("Polite Visit", `Everything stayed cordial, if a little brief.`, returnToLover(L), true);
                },
              ],
            ],
          });
        },
      ]);
    }

    if (x.doubleDateAge !== s.age && !isAbroad(L)) {
      const ddCost = price(old ? 35 : 160);
      choices.push([
        old ? `Attend a Couples Tea Salon (${money(ddCost)})` : `Go on a Double Date (${money(ddCost)})`,
        () => {
          if ((Number(s.money) || 0) < ddCost) {
            return notice("Not enough cash", `You need ${money(ddCost)}.`, () => socialCircleCard(L), true);
          }
          s.money -= ddCost;
          x.doubleDateAge = s.age;
          x.lastDateAge = s.age;
          renderAll();
          const great = ch(0.75);
          if (great) {
            L.rel = clampN((L.rel ?? 50) + ri(5, 9));
            x.passion = clampN(x.passion + ri(5, 9));
            x.chemistry = clampN(x.chemistry + ri(3, 6));
            applyFx({ Happiness: ri(4, 8) });
            sayIt(old ? `${L.first} and I charmed another couple at an evening tea salon.` : `${L.first} and I had a blast on a double date with friends.`);
            addMemory(L, "1f37b", old ? "Couples salon evening" : "Double date night", `Laughed all evening with another couple.`);
            saveGame();
            notice("Great Chemistry!", `You and ${L.first} were effortlessly the best couple at the table.`, returnToLover(L), true);
          } else {
            x.trust = clampN(x.trust + ri(2, 5));
            L.rel = clampN((L.rel ?? 50) + ri(1, 3));
            sayIt(`Our double date got a bit awkward, so ${L.first} and I laughed about it all the way home.`);
            saveGame();
            notice("Awkward Laughs", `The other couple argued over the bill, which somehow made you and ${L.first} appreciate each other even more.`, returnToLover(L), true);
          }
        },
      ]);
    }

    if (x.inLawRel < 50 || L.unresolvedArgument) {
      choices.push([
        `Stand up for ${L.first} with family`,
        () => {
          x.trust = clampN(x.trust + ri(7, 12));
          L.rel = clampN((L.rel ?? 50) + ri(5, 9));
          x.inLawRel = clampN(x.inLawRel - ri(2, 6));
          if (L.unresolvedArgument && ch(0.5)) L.unresolvedArgument = false;
          sayIt(`I stood up for ${L.first} and set firm boundaries with family.`);
          addMemory(L, "1f91d", "Had each other's back", `Defended ${L.first} when family tension ran high.`);
          saveGame();
          notice("United Front", `${L.first} felt completely protected knowing you always have ${p.his} back.`, returnToLover(L), true);
        },
      ]);
    }

    if (!choices.length) {
      choices.push(["All caught up this year", returnToLover(L)]);
    }

    jCard({
      tag: "Social & In-Laws",
      person: personObj(L, "happy"),
      iconSrc: "emoji/1f46a.png",
      title: old ? "Family Circle & Gatherings" : "In-Laws & Double Date",
      close: true,
      lead: isAbroad(L)
        ? `${L.first} is living in ${esc(abroadCountryName(L))}. Visit ${p.him} or relocate to host family gatherings.`
        : `Nurture your bond with ${L.first}'s family and social circle.`,
      bars: [
        ["In-Law Bond", x.inLawRel],
        ["Trust", x.trust],
      ],
      choices,
    });
  }

  // ------------------------------------------------------------------ 5. ANNIVERSARY & RENEW VOWS
  function anniversaryCard(L) {
    const s = st();
    const x = extOf(L);
    const yrs = yearsMarried(L);
    const milestone = ANNIVERSARY_MILESTONES[yrs] || (yrs > 0 ? `${yrs}-Year Anniversary` : "Newlywed Celebration");
    if (x.annivCelebratedAge === s.age) {
      return notice("Anniversary", `You already celebrated your ${milestone} with ${L.first} this year.`, returnToLover(L), true);
    }
    const cSimple = price(250);
    const cVows = price(3200);
    const cLuxury = price(12000);

    jCard({
      tag: "Marriage",
      person: personObj(L, "happy"),
      iconSrc: "emoji/1f48d.png",
      title: milestone,
      close: true,
      lead: `You and ${L.first} have been married for <b>${yrs} ${yrs === 1 ? "year" : "years"}</b>.<br><br>How do you want to celebrate?`,
      choices: [
        [
          `Intimate dinner & handwritten letter (${money(cSimple)})`,
          () => finishAnniversary(L, milestone, cSimple, 8, 8, 8, "intimate dinner and handwritten letters"),
        ],
        [
          `Renew your wedding vows (${money(cVows)})`,
          () => finishAnniversary(L, milestone, cVows, 15, 16, 15, "renewed our wedding vows with loved ones"),
        ],
        [
          `Luxury second honeymoon (${money(cLuxury)})`,
          () => finishAnniversary(L, milestone, cLuxury, 20, 22, 12, "took a luxury second honeymoon"),
        ],
      ],
    });
  }

  function finishAnniversary(L, milestone, cost, dRel, dPas, dTr, desc) {
    const s = st();
    const x = extOf(L);
    if ((Number(s.money) || 0) < cost) {
      return notice("Not enough cash", `You need ${money(cost)} for this celebration.`, () => anniversaryCard(L), true);
    }
    s.money -= cost;
    renderAll();
    x.annivCelebratedAge = s.age;
    x.lastDateAge = s.age;
    L.rel = clampN((L.rel ?? 50) + dRel);
    x.passion = clampN(x.passion + dPas);
    x.trust = clampN(x.trust + dTr);
    applyFx({ Happiness: ri(6, 12) });
    playIt("ding");
    sayIt(`To celebrate our ${milestone}, ${L.first} and I ${desc}.`);
    addMemory(L, "1f48d", milestone, `Celebrated by: ${desc}.`);
    saveGame();
    notice("Happy Anniversary!", `${L.first} was deeply touched by your ${milestone} celebration.`, returnToLover(L), true);
  }

  // ------------------------------------------------------------------ 6. CAREER, JOINT SIDE HUSTLE & HOUSEHOLD FINANCES
  function financeModeLabel(x) {
    if (x.financeMode === "split") return "50/50 Split";
    if (x.financeMode === "joint") return "Joint Account";
    if (x.financeMode === "allowance") {
      const t = ALLOWANCE_TIERS[x.allowanceTier] || ALLOWANCE_TIERS[1];
      return `Allowance (${t.label})`;
    }
    return "Separate";
  }

  function householdFinancesCard(L) {
    const s = st();
    const x = extOf(L);
    const p = pron(L);
    const vibe = pVibe(L);
    const setMode = (mode, tier = 0, label = "", dRel = 0, dTr = 0) => {
      x.financeMode = mode;
      x.allowanceTier = tier;
      L.rel = clampN((L.rel ?? 50) + dRel);
      x.trust = clampN(x.trust + dTr);
      sayIt(`${L.first} and I set our household finances to: ${label}.`);
      addMemory(L, "1f4b3", `Finance plan: ${label}`, `Agreed on how to handle household money with ${L.first}.`);
      saveGame();
      notice("Finances Updated", `Household finances are now set to <b>${label}</b>.`, () => careerAndVentureCard(L), true);
    };

    const t1 = price(ALLOWANCE_TIERS[1].base);
    const t2 = price(ALLOWANCE_TIERS[2].base);
    const t3 = price(ALLOWANCE_TIERS[3].base);
    jCard({
      tag: "Household Finances",
      person: personObj(L, "neutral"),
      iconSrc: "emoji/1f4b3.png",
      title: "Shared Finances & Allowance",
      close: true,
      lead: `Current plan: <b>${financeModeLabel(x)}</b>.<br><br>Choose how you and ${L.first} manage money each year:`,
      choices: [
        ["Keep Finances Separate", () => setMode("separate", 0, "Separate Accounts", 0, 1)],
        ["50/50 Household Split (Share living costs)", () => setMode("split", 0, "50/50 Split", vibe === "gold" ? -4 : 3, 4)],
        ["Joint Household Account (High trust, shared pool)", () => setMode("joint", 0, "Joint Account", 4, 8)],
        [`Annual Allowance: Modest (${money(t1)}/yr)`, () => setMode("allowance", 1, `Modest Allowance (${money(t1)}/yr)`, vibe === "gold" ? 4 : 6, 4)],
        [`Annual Allowance: Generous (${money(t2)}/yr)`, () => setMode("allowance", 2, `Generous Allowance (${money(t2)}/yr)`, vibe === "gold" ? 9 : 8, 5)],
        [isOld() ? `Lavish Household Purse (${money(t3)}/yr)` : `Black Card Allowance (${money(t3)}/yr)`, () => setMode("allowance", 3, `Lavish Allowance (${money(t3)}/yr)`, 14, 6)],
      ],
    });
  }

  function choreTalkCard(L) {
    const s = st();
    const x = extOf(L);
    const old = isOld();
    const maidCost = price(old ? 180 : 1200);
    jCard({
      tag: "Home Life",
      person: personObj(L, "happy"),
      iconSrc: "emoji/1f3e0.png",
      title: "Home Life & Chores",
      close: true,
      lead: `How do you and ${L.first} want to divide household responsibilities this year?`,
      choices: [
        [
          "Split chores fairly together (Free)",
          () => {
            x.choreAge = s.age;
            x.trust = clampN(x.trust + ri(4, 7));
            L.rel = clampN((L.rel ?? 50) + ri(4, 7));
            sayIt(`${L.first} and I set up a fair weekly chore routine at home.`);
            saveGame();
            notice("Balanced Home", `Sharing daily chores kept home life smooth and stress-free.`, returnToLover(L), true);
          },
        ],
        [
          `Take on extra chores to spoil ${L.first} (Free)`,
          () => {
            x.choreAge = s.age;
            const bonus = x.lang === "acts" ? 8 : 2;
            L.rel = clampN((L.rel ?? 50) + ri(5, 9) + bonus);
            x.trust = clampN(x.trust + ri(5, 8));
            if (x.lang === "acts") x.langKnown = true;
            applyFx({ Health: -ri(1, 3), Happiness: ri(2, 5) });
            sayIt(`I took care of the housework so ${L.first} could relax.`);
            saveGame();
            notice("Deeply Appreciated", `${L.first} felt truly cared for coming home to a spotless house.`, returnToLover(L), true);
          },
        ],
        [
          `Hire a housekeeper (${money(maidCost)})`,
          () => {
            if ((Number(s.money) || 0) < maidCost) {
              return notice("Not enough cash", `You need ${money(maidCost)}.`, () => choreTalkCard(L), true);
            }
            s.money -= maidCost;
            x.choreAge = s.age;
            L.rel = clampN((L.rel ?? 50) + ri(6, 10));
            x.passion = clampN(x.passion + ri(4, 8));
            applyFx({ Happiness: ri(4, 8) });
            renderAll();
            sayIt(`I hired a housekeeper so ${L.first} and I have more free time together.`);
            saveGame();
            notice("Stress-Free Home", `No more chore arguments—just extra quality time together!`, returnToLover(L), true);
          },
        ],
      ],
    });
  }

  function careerAndVentureCard(L) {
    const s = st();
    const x = extOf(L);
    const p = pron(L);
    const v = x.venture;

    const choices = [];
    choices.push([
      `Household Finance Plan (${financeModeLabel(x)})`,
      () => householdFinancesCard(L),
    ]);
    if (x.choreAge !== s.age && !isAbroad(L)) {
      choices.push([
        "Home Life & Chore Routine",
        () => choreTalkCard(L),
      ]);
    }

    const courseCost = price(2500);
    if (x.careerHelpAge !== s.age) {
      choices.push([
        `Sponsor career coaching / upskilling (${money(courseCost)})`,
        () => {
          if ((Number(s.money) || 0) < courseCost) {
            return notice("Not enough cash", `You need ${money(courseCost)}.`, () => careerAndVentureCard(L), true);
          }
          s.money -= courseCost;
          x.careerHelpAge = s.age;
          const bump = ri(12, 28);
          if (typeof L.money === "number") L.money = Math.round(L.money * (1 + bump / 100));
          else if (typeof L.salary === "number") L.salary = Math.round(L.salary * (1 + bump / 100));
          const langBonus = x.lang === "acts" ? 6 : 0;
          L.rel = clampN((L.rel ?? 50) + ri(5, 9) + langBonus);
          x.trust = clampN(x.trust + ri(5, 10));
          renderAll();
          sayIt(`I sponsored ${L.first}'s professional training, and ${p.he} landed a ${bump}% income boost.`);
          addMemory(L, "1f4bc", "Supported partner's career", `Helped ${L.first} grow professionally (+${bump}%).`);
          saveGame();
          notice("Career Boost!", `${L.first} crushed the program and earned a raise!`, returnToLover(L), true);
        },
      ]);
    }

    if (!v) {
      choices.push([
        "Start a Joint Side Hustle together",
        () => startVenturePicker(L),
      ]);
    } else {
      const expandCost = Math.round(v.invested * 0.5);
      choices.push([
        `Reinvest in ${v.name} (${money(expandCost)})`,
        () => {
          if ((Number(s.money) || 0) < expandCost) {
            return notice("Not enough cash", `You need ${money(expandCost)}.`, () => careerAndVentureCard(L), true);
          }
          s.money -= expandCost;
          v.invested += expandCost;
          v.level = (v.level || 1) + 1;
          renderAll();
          sayIt(`${L.first} and I expanded our ${v.name} (Level ${v.level}).`);
          saveGame();
          notice("Expanded!", `Your joint ${v.name} is now worth ${money(v.invested)} in capital.`, returnToLover(L), true);
        },
      ]);
      choices.push([
        `Sell ${v.name} (~${money(Math.round(v.invested * 1.1))})`,
        () => {
          const payout = Math.round(v.invested * (0.95 + Math.random() * 0.3));
          s.money += payout;
          const vName = v.name;
          x.venture = null;
          renderAll();
          sayIt(`${L.first} and I sold our ${vName} for ${money(payout)}.`);
          addMemory(L, "1f4b0", `Sold ${vName}`, `Cashed out ${money(payout)} together.`);
          saveGame();
          notice("Business Sold", `You and ${L.first} sold ${vName} for ${money(payout)}.`, returnToLover(L), true);
        },
      ]);
    }

    const allowCost = price(1500);
    choices.push([
      `Give one-time spending gift (${money(allowCost)})`,
      () => {
        if ((Number(s.money) || 0) < allowCost) {
          return notice("Not enough cash", `You need ${money(allowCost)}.`, () => careerAndVentureCard(L), true);
        }
        s.money -= allowCost;
        renderAll();
        const vibe = pVibe(L);
        const bonus = vibe === "gold" || x.lang === "gifts" ? ri(8, 14) : ri(3, 7);
        L.rel = clampN((L.rel ?? 50) + bonus);
        x.passion = clampN(x.passion + ri(2, 5));
        sayIt(`I surprised ${L.first} with ${money(allowCost)} in spending money.`);
        saveGame();
        notice("Appreciated", `${L.first} loved the generous gesture!`, returnToLover(L), true);
      },
    ]);

    jCard({
      tag: "Partner & Finances",
      person: personObj(L, "happy"),
      iconSrc: "emoji/1f4bc.png",
      title: "Career & Household Finances",
      close: true,
      lead:
        `<b>Finance plan:</b> ${financeModeLabel(x)}.` +
        (v
          ? `<br><br>You and ${L.first} co-run <b>${v.name}</b> (Level ${v.level}, Capital: ${money(v.invested)}, Total Profit: ${money(v.totalProfit || 0)}).`
          : `<br><br>Manage shared money, home routines, career support, or a joint business with ${L.first}.`),
      choices,
    });
  }

  function startVenturePicker(L) {
    const s = st();
    const x = extOf(L);
    const list = isOld() ? VENTURE_TYPES_1800 : VENTURE_TYPES;
    jCard({
      tag: "Joint Side Hustle",
      person: personObj(L, "happy"),
      iconSrc: "emoji/1f3ea.png",
      title: "Launch a Venture Together",
      close: true,
      lead: `Pick a business to co-own with ${L.first}. Returns settle every year when you age up.`,
      choices: list.map((vt) => {
        const cost = price(vt.startup);
        return [
          `${vt.name} (${money(cost)})`,
          () => {
            if ((Number(s.money) || 0) < cost) {
              return notice("Not enough cash", `You need ${money(cost)} to start a ${vt.name}.`, () => startVenturePicker(L), true);
            }
            s.money -= cost;
            renderAll();
            x.venture = {
              id: vt.id,
              name: vt.name,
              invested: cost,
              minRet: vt.minRet,
              maxRet: vt.maxRet,
              level: 1,
              startedYear: gameYear(),
              totalProfit: 0,
            };
            x.trust = clampN(x.trust + ri(5, 9));
            L.rel = clampN((L.rel ?? 50) + ri(4, 8));
            sayIt(`${L.first} and I launched a joint ${vt.name} with ${money(cost)}.`);
            addMemory(L, "1f3ea", `Opened ${vt.name}`, `Co-founded with ${L.first} (${money(cost)} capital).`);
            saveGame();
            notice("Grand Opening!", `Your joint ${vt.name} is open for business!`, returnToLover(L), true);
          },
        ];
      }),
    });
  }

  // ------------------------------------------------------------------ 7. FAMILY PLANNING & FERTILITY CLINIC (18+)
  function familyPlanningCard(L) {
    const s = st();
    const x = extOf(L);
    const p = pron(L);
    const old = isOld();
    if (s.age < 18 || pAge(L) < 18) {
      return notice("Family Planning", "Both partners must be at least 18.", returnToLover(L), true);
    }
    if (isAbroad(L)) {
      return notice("Too Far Apart", `${L.first} lives in ${abroadCountryName(L)}. Visit ${p.him} or close the distance first.`, () => ldrMenu(L), true);
    }

    const choices = [];
    const pregnantNow = hasActivePregnancyWith(L);
    const tryOddsPct = Math.round(calcPregnancyOdds(L, { method: "none", trying: true }) * 100);

    if (pregnantNow && x.prenatalAge !== s.age) {
      const preCost = price(old ? 45 : 450);
      choices.push([
        old ? `Midwife Checkup & Prepare Cradle (${money(preCost)})` : `Attend Prenatal Checkup & Prep Nursery (${money(preCost)})`,
        () => {
          if ((Number(s.money) || 0) < preCost) {
            return notice("Not enough cash", `You need ${money(preCost)}.`, () => familyPlanningCard(L), true);
          }
          s.money -= preCost;
          x.prenatalAge = s.age;
          L.rel = clampN((L.rel ?? 50) + ri(7, 13));
          x.trust = clampN(x.trust + ri(6, 11));
          applyFx({ Happiness: ri(5, 9), Health: ri(2, 5) });
          renderAll();
          sayIt(old ? `The midwife checked on ${L.first} and we prepared the cradle together.` : `I went to the prenatal checkup with ${L.first} and prepared the nursery together.`);
          addMemory(L, "1f476", "Prenatal care", `Prepared for our baby together with ${L.first}.`);
          saveGame();
          notice("Healthy & Ready", `Everything looks healthy and on track. ${L.first} felt completely supported.`, returnToLover(L), true);
        },
      ]);
    }

    // Ovulation Tracking & Fertility Boost (boosts natural conception odds significantly for the year!)
    if (!pregnantNow && L.g !== bioSex() && !s.sterilized && !x.sterilized && x.ovulationBoostAge !== s.age) {
      const boostCost = price(old ? 80 : 450);
      choices.push([
        old ? `Family Physician Fertility Tonic (${money(boostCost)})` : `Ovulation Tracking & Fertility Boost (${money(boostCost)})`,
        () => {
          if ((Number(s.money) || 0) < boostCost) {
            return notice("Not enough cash", `You need ${money(boostCost)}.`, () => familyPlanningCard(L), true);
          }
          s.money -= boostCost;
          x.ovulationBoostAge = s.age;
          x.ttcActiveAge = s.age;
          setBcMethod(L, "none");
          renderAll();
          const newTryPct = Math.round(calcPregnancyOdds(L, { method: "none", trying: true }) * 100);
          sayIt(old ? `We consulted the family physician for a fertility tonic.` : `${L.first} and I started ovulation tracking and fertility supplements to boost our chances.`);
          saveGame();
          notice(
            "Fertility Boosted!",
            `Birth control paused and fertility support is active for this year.<br><br><b>Estimated trying-for-baby chance:</b> ~${newTryPct}% per attempt.`,
            returnToLover(L),
            true,
          );
        },
      ]);
    }

    // Contraception selector (modern + simplified 1800s)
    if (L.g !== bioSex() && !s.sterilized && !x.sterilized) {
      const bcNow = isOnLongBc(L) ? (x.bcMethod === "iud" ? "IUD" : "PILL") : (x.bcMethod || "none").toUpperCase();
      choices.push([
        `Contraception Plan (Current: ${bcNow})`,
        () => contraceptionPicker(L),
      ]);
    }

    // Emergency Pill (Morning-After — modern only)
    if (!old && L.g !== bioSex() && x.unprotectedAge === s.age && x.planBUsedAge !== s.age) {
      const pillCost = price(65);
      choices.push([
        `Emergency Contraception Pill (${money(pillCost)})`,
        () => {
          if ((Number(s.money) || 0) < pillCost) {
            return notice("Not enough cash", `You need ${money(pillCost)}.`, () => familyPlanningCard(L), true);
          }
          s.money -= pillCost;
          x.planBUsedAge = s.age;
          if (Array.isArray(s.babies)) {
            s.babies = s.babies.filter((b) => !(b && b.due === s.age + 1 && b.other && b.other.first === L.first));
          }
          renderAll();
          sayIt(`We used emergency contraception after an unprotected scare.`);
          saveGame();
          notice("Peace of Mind", `Emergency contraception taken in time.`, returnToLover(L), true);
        },
      ]);
    }

    // Fertility Checkup (reveals real hidden Fertility values)
    const checkCost = price(old ? 40 : 300);
    choices.push([
      old ? `Physician Health & Fertility Consult (${money(checkCost)})` : `Fertility Checkup (${money(checkCost)})`,
      () => {
        if ((Number(s.money) || 0) < checkCost) {
          return notice("Not enough cash", `You need ${money(checkCost)}.`, () => familyPlanningCard(L), true);
        }
        s.money -= checkCost;
        renderAll();
        const myF = s.attrs && s.attrs.Fertility != null ? Math.round(s.attrs.Fertility) : 50;
        const pF = Math.round((L.fertility ??= ri(25, 100)));
        sayIt(`${L.first} and I got a fertility checkup.`);
        saveGame();
        jCard({
          tag: old ? "Family Physician" : "Fertility Clinic",
          person: personObj(L, "neutral"),
          iconSrc: "emoji/1f3e5.png",
          title: "Fertility Results",
          lead: `Here are the fertility readings for you and ${L.first}:<br><br><b>Current trying-for-baby odds:</b> ~${tryOddsPct}%`,
          bars: [
            ["Your Fertility", myF],
            [`${L.first}'s Fertility`, pF],
          ],
          ok: returnToLover(L),
        });
      },
    ]);

    // IVF Treatment (modern only)
    if (!old && !pregnantNow && L.g !== bioSex() && !s.sterilized && !x.sterilized) {
      const ivfCost = price(6500);
      choices.push([
        `IVF / Fertility Treatment (${money(ivfCost)})`,
        () => {
          if ((Number(s.money) || 0) < ivfCost) {
            return notice("Not enough cash", `You need ${money(ivfCost)} for IVF treatment.`, () => familyPlanningCard(L), true);
          }
          s.money -= ivfCost;
          renderAll();
          const isFem = bioSex() === "f";
          const fAge = isFem ? s.age : pAge(L);
          const ivfChance = fAge > 48 ? 0.16 : fAge > 42 ? 0.42 : 0.72;
          if (ch(ivfChance)) {
            addMemory(L, "1f476", "IVF success", `IVF treatment succeeded with ${L.first}!`);
            sayIt(`Our IVF treatment succeeded!`);
            saveGame();
            triggerNativePregnancy(L);
          } else {
            L.rel = clampN((L.rel ?? 50) + ri(1, 3));
            sayIt(`Our IVF cycle didn't take this time, but ${L.first} and I supported each other.`);
            saveGame();
            notice("Cycle Unsuccessful", `The IVF cycle was unsuccessful this time. You can try again whenever you're ready.`, returnToLover(L), true);
          }
        },
      ]);
    }

    // STI / Couple Health Screening (modern only)
    if (!old && x.stiClearAge !== s.age) {
      const stiCost = price(150);
      choices.push([
        `Couple Health / STI Screening (${money(stiCost)})`,
        () => {
          if ((Number(s.money) || 0) < stiCost) {
            return notice("Not enough cash", `You need ${money(stiCost)}.`, () => familyPlanningCard(L), true);
          }
          s.money -= stiCost;
          x.stiClearAge = s.age;
          x.trust = clampN(x.trust + ri(4, 7));
          renderAll();
          const hasIll = Array.isArray(s.ills) && s.ills.some((il) => /herpes|hiv|chlamydia|gonorrhea|syphilis|hpv/i.test(String(il && (il.n || il))));
          sayIt(`${L.first} and I took a routine couple health screening together.`);
          saveGame();
          notice(
            hasIll ? "Screening Alert" : "All Clear",
            hasIll
              ? `The clinic flagged an existing infection on your medical chart. Visit the doctor before going unprotected.`
              : `Both you and ${L.first} tested clean. ${L.first} appreciated how responsible you are.`,
            returnToLover(L),
            true,
          );
        },
      ]);
    }

    // Permanent Sterilization / Reversal (modern only)
    if (!old) {
      const sterCost = price(1800);
      const revCost = price(5500);
      const procName = bioSex() === "f" ? "Tubal Ligation" : "Vasectomy";
      choices.push([
        s.sterilized ? `Reverse ${procName} (${money(revCost)})` : `Get ${procName} (${money(sterCost)})`,
        () => {
          const cost = s.sterilized ? revCost : sterCost;
          if ((Number(s.money) || 0) < cost) {
            return notice("Not enough cash", `You need ${money(cost)}.`, () => familyPlanningCard(L), true);
          }
          s.money -= cost;
          s.sterilized = !s.sterilized;
          renderAll();
          sayIt(s.sterilized ? `I underwent a ${procName.toLowerCase()}.` : `I had my ${procName.toLowerCase()} reversed.`);
          saveGame();
          notice(
            s.sterilized ? `${procName} Complete` : "Reversal Complete",
            s.sterilized
              ? `Your ${procName.toLowerCase()} was successful. You won't conceive naturally unless reversed.`
              : `Your reversal procedure succeeded.`,
            returnToLover(L),
            true,
          );
        },
      ]);
    }

    jCard({
      tag: "Family Planning",
      person: personObj(L, "happy"),
      iconSrc: "emoji/1f3e5.png",
      title: old ? "Family Planning & Midwife" : "Family Planning & Fertility",
      close: true,
      lead:
        `Manage contraception, fertility care, and health together with ${L.first}.` +
        (x.ovulationBoostAge === s.age ? `<br><br><b>Fertility Boost active:</b> ~${tryOddsPct}% trying chance.` : "") +
        (s.sterilized ? `<br><br><b>Status:</b> Permanent contraception active.` : ""),
      choices,
    });
  }

  function contraceptionPicker(L) {
    const s = st();
    const old = isOld();
    const methods = old
      ? [
          ["none", "None (Natural)", 0],
          ["condom", "Cautious / Natural Rhythm (~97% effective)", 0],
        ]
      : [
          ["none", "None (Natural)", 0],
          ["condom", "Condoms (~97.5% effective)", price(25)],
          ["pill", "Birth Control Pill (~98.5% effective)", price(120)],
          ["iud", "IUD / Implant (~99.6% effective)", price(650)],
        ];
    jCard({
      tag: "Family Planning",
      person: personObj(L, "neutral"),
      iconSrc: "emoji/1f48a.png",
      title: "Contraception Plan",
      close: true,
      lead: `Choose a contraception plan with ${L.first}:`,
      choices: methods.map(([id, label, cost]) => [
        cost > 0 ? `${label} — ${money(cost)}` : label,
        () => {
          if (cost > 0 && (Number(s.money) || 0) < cost) {
            return notice("Not enough cash", `You need ${money(cost)}.`, () => contraceptionPicker(L), true);
          }
          if (cost > 0) {
            s.money -= cost;
            renderAll();
          }
          setBcMethod(L, id);
          sayIt(`${L.first} and I updated our contraception plan to: ${label.split("(")[0].trim()}.`);
          saveGame();
          notice("Plan Updated", `Contraception plan set to <b>${label.split("(")[0].trim()}</b>.`, returnToLover(L), true);
        },
      ]),
    });
  }

  // ------------------------------------------------------------------ 8. MARRIAGE MATTERS (PI, POSTNUP, SEPARATION + FL_LAWYERS)
  function marriageMattersCard(L) {
    const s = st();
    const x = extOf(L);
    const p = pron(L);
    const old = isOld();
    const lawyer = getRetainedLawyer();
    const choices = [];

    // Private Investigator / Inquiry Agent
    const piCost = price(old ? 240 : 2200);
    if (x.piAge !== s.age) {
      choices.push([
        old ? `Hire a Private Inquiry Agent (${money(piCost)})` : `Hire Private Investigator (${money(piCost)})`,
        () => {
          if ((Number(s.money) || 0) < piCost) {
            return notice("Not enough cash", `You need ${money(piCost)}.`, () => marriageMattersCard(L), true);
          }
          s.money -= piCost;
          x.piAge = s.age;
          renderAll();

          const cheatProb = clampN(8 + ((L.crazy ?? 40) - 50) * 0.35 + (55 - (L.rel ?? 60)) * 0.45, 4, 65) / 100;
          const caught = ch(cheatProb);
          if (caught) {
            x.trust = clampN(x.trust - ri(35, 55));
            L.rel = clampN((L.rel ?? 50) - ri(25, 45));
            L.unresolvedArgument = true;
            sayIt(`My investigator caught ${L.first} secretly seeing someone else!`);
            addMemory(L, "1f575-fe0f", "Caught infidelity", `Discovered ${L.first} was being unfaithful.`);
            saveGame();
            return jCard({
              tag: old ? "Inquiry Agent" : "Private Investigator",
              person: personObj(L, "angry"),
              iconSrc: "emoji/1f575-fe0f.png",
              title: "Caught Red-Handed!",
              lead: old
                ? `The inquiry agent witnessed ${L.first} meeting someone secretly at an inn.<br><br>What will you do?`
                : `The investigator sent photos of ${L.first} at a hotel bar with someone else.<br><br>What will you do?`,
              choices: [
                [
                  "Confront & demand counseling",
                  () => {
                    L.rel = clampN(L.rel - 5);
                    sayIt(`I confronted ${L.first} with the evidence and demanded we work on our trust.`);
                    saveGame();
                    couplesTherapyCard(L);
                  },
                ],
                [
                  "Start a Trial Separation",
                  () => {
                    x.separated = true;
                    x.separatedAge = s.age;
                    if (lawyer) x.mediatedBy = lawyer.name;
                    sayIt(`I asked ${L.first} for a trial separation after the investigation.`);
                    saveGame();
                    returnToLover(L)();
                  },
                ],
                L.married && window.MARRIAGE && typeof window.MARRIAGE.divorce === "function"
                  ? ["File for divorce now", () => window.MARRIAGE.divorce(L)]
                  : ["Keep the evidence for now", returnToLover(L)],
              ],
            });
          } else {
            const foundOut = ch(0.25);
            if (foundOut) {
              x.trust = clampN(x.trust - ri(15, 25));
              L.rel = clampN((L.rel ?? 50) - ri(10, 18));
              L.unresolvedArgument = true;
              sayIt(`The investigator found ${L.first} was loyal—but ${L.first} found out I had ${p.him} followed.`);
              saveGame();
              notice("Backfired!", `${L.first} is completely faithful, but ${p.he} spotted the investigator and is furious you didn't trust ${p.him}.`, returnToLover(L), true);
            } else {
              x.trust = clampN(x.trust + ri(6, 12));
              sayIt(`The investigator confirmed ${L.first} has been completely faithful.`);
              saveGame();
              notice("All Clear", `The investigator confirmed ${L.first} has been completely loyal to you.`, returnToLover(L), true);
            }
          }
        },
      ]);
    }

    // Postnuptial Agreement / Marriage Settlement (+ FL_LAWYERS synergy!)
    if (L.married && L.marriage && !L.marriage.prenup) {
      const baseLawCost = price(old ? 350 : 3000);
      const lawCost = lawyer ? (lawyer.skill >= 75 ? 0 : Math.round(baseLawCost * 0.4)) : baseLawCost;
      const skillBonus = lawyer ? Math.round(lawyer.skill / 5) : 0;
      const docName = old ? "Marriage Settlement" : lawyer ? "Ironclad Postnup" : "Postnuptial Agreement";
      choices.push([
        `Propose ${docName} (${lawCost > 0 ? money(lawCost) : `Free via ${lawyer.name}`})`,
        () => {
          if (lawCost > 0 && (Number(s.money) || 0) < lawCost) {
            return notice("Not enough cash", `You need ${money(lawCost)} for legal fees.`, () => marriageMattersCard(L), true);
          }
          if (lawCost > 0) {
            s.money -= lawCost;
            renderAll();
          }
          const ok = ch(clampN(20 + x.trust * 0.55 + skillBonus - (pVibe(L) === "gold" ? 30 : 0), 10, 92) / 100);
          if (ok) {
            L.marriage.prenup = true;
            L.rel = clampN((L.rel ?? 50) - ri(2, lawyer ? 5 : 8));
            x.trust = clampN(x.trust - ri(2, lawyer ? 5 : 8));
            sayIt(`${L.first} agreed to sign a ${docName.toLowerCase()}${lawyer ? ` drafted by my attorney ${lawyer.name}` : ""}.`);
            addMemory(L, "2696-fe0f", `Signed ${docName}`, lawyer ? `Drafted by retained attorney ${lawyer.name} (Skill ${lawyer.skill}).` : `Agreed to separate asset protection.`);
            saveGame();
            notice("Signed!", `${L.first} signed the ${docName.toLowerCase()}. Your separate assets are now protected.`, returnToLover(L), true);
          } else {
            L.rel = clampN((L.rel ?? 50) - ri(10, 20));
            x.trust = clampN(x.trust - ri(10, 18));
            L.unresolvedArgument = true;
            sayIt(`${L.first} flatly refused to sign a ${docName.toLowerCase()}.`);
            saveGame();
            notice("Refused", `${L.first} tore up the draft. "You're already planning our divorce?"`, returnToLover(L), true);
          }
        },
      ]);
    }

    // Trial Separation / Reconcile (+ FL_LAWYERS mediated terms)
    if (!x.separated) {
      choices.push([
        lawyer ? `Lawyer-Mediated Trial Separation (${lawyer.name})` : "Suggest a Trial Separation",
        () => {
          x.separated = true;
          x.separatedAge = s.age;
          x.mediatedBy = lawyer ? lawyer.name : null;
          L.rel = clampN((L.rel ?? 50) - (lawyer ? ri(4, 8) : ri(8, 15)));
          x.passion = clampN(x.passion - ri(10, 18));
          sayIt(`${L.first} and I agreed to a trial separation${lawyer ? `, with fair terms mediated by ${lawyer.name}` : ""}.`);
          addMemory(L, "1f9f3", "Trial separation", lawyer ? `Mediated amicably by ${lawyer.name}.` : `Took time apart to reassess our relationship.`);
          saveGame();
          notice("Trial Separation", `You and ${L.first} are taking space apart.${lawyer ? ` ${lawyer.name} drafted clear temporary terms to keep things civil.` : ""} You can reconcile anytime or attend counseling.`, returnToLover(L), true);
        },
      ]);
    } else {
      choices.push([
        "Reconcile & Move Back In Together",
        () => {
          const ok = ch(clampN(30 + (L.rel ?? 40) * 0.6 + x.trust * 0.25 + (x.mediatedBy ? 8 : 0), 25, 95) / 100);
          if (ok) {
            x.separated = false;
            x.mediatedBy = null;
            L.unresolvedArgument = false;
            L.rel = clampN((L.rel ?? 50) + ri(10, 18));
            x.trust = clampN(x.trust + ri(8, 14));
            x.passion = clampN(x.passion + ri(10, 16));
            sayIt(`${L.first} and I reconciled and moved back in together.`);
            addMemory(L, "1f3e0", "Reconciled", `Ended our trial separation stronger than before.`);
            saveGame();
            notice("Back Together", `${L.first} smiled through tears and welcomed you home.`, returnToLover(L), true);
          } else {
            sayIt(`I asked ${L.first} to reconcile, but ${p.he} needs more time.`);
            notice("Needs Time", `${L.first} isn't ready yet. Try Couples Therapy or rebuilding trust first.`, returnToLover(L), true);
          }
        },
      ]);
    }

    jCard({
      tag: "Marriage Matters",
      person: personObj(L, "neutral"),
      iconSrc: lawyer ? "emoji/2696-fe0f.png" : "emoji/1f4dc.png",
      title: "High-Stakes Relationship Actions",
      close: true,
      lead:
        `Handle sensitive trust, legal, or separation decisions with ${L.first}.` +
        (lawyer ? `<br><br><b>Retained Attorney:</b> ${esc(lawyer.name)} (Skill ${lawyer.skill}/100) — discounted postnup & civil mediation active.` : ""),
      choices,
    });
  }

  // ------------------------------------------------------------------ 9. RELATIONSHIP JOURNAL SCREEN (sort-menus.js safe)
  function openJournalScreen(L) {
    const x = extOf(L);
    const titleEl = typeof sTitle !== "undefined" ? sTitle : document.getElementById("sTitle");
    const subEl = typeof sSub !== "undefined" ? sSub : document.getElementById("sSub");
    const backEl = typeof sBack !== "undefined" ? sBack : document.getElementById("sBack");
    const listEl = typeof sList !== "undefined" ? sList : document.getElementById("sList");
    if (!listEl) return;

    playIt("choice");
    if (titleEl) titleEl.textContent = "RELATIONSHIP JOURNAL";
    if (subEl) subEl.style.display = "none";
    if (backEl) {
      backEl.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
      backEl.onclick = returnToLover(L);
    }

    // Prevent sort-menus.js from alphabetically scrambling chronological memories
    listEl.setAttribute("data-nosort", "1");

    const ll = langObj(x);
    const headerRows =
      `<div class="sec">${esc(L.first)} ${esc(L.last)} · ${esc(phaseLabel(L))}</div>` +
      `<div class="row sm" data-prof="1"><img src="emoji/1f498.png"><div class="t"><b>Depth Profile</b><span>Trust ${x.trust}% · Passion ${x.passion}% · Chemistry ${x.chemistry}% · In-Laws ${x.inLawRel}%</span></div></div>` +
      `<div class="row sm" data-prof="1"><img src="emoji/1f4ac.png"><div class="t"><b>Love Language</b><span>${x.langKnown ? `${esc(ll.name)} — ${esc(ll.hint)}` : "Unknown (have a Deep Talk to discover!)"}</span></div></div>` +
      `<div class="row sm" data-prof="1"><img src="emoji/1f4b3.png"><div class="t"><b>Household & Status</b><span>Finances: ${esc(financeModeLabel(x))}${isAbroad(L) ? ` · LDR (${esc(abroadCountryName(L))})` : ""}${x.mediatedBy ? ` · Mediated by ${esc(x.mediatedBy)}` : ""}</span></div></div>`;

    const mems = x.memories
      .slice()
      .reverse()
      .map(
        (m) =>
          `<div class="row sm"><img src="emoji/${esc(m.ico || "1f4d6")}.png"><div class="t"><b>${m.y} (Age ${m.age}) · ${esc(m.title)}</b><span>${esc(m.note)}</span></div></div>`,
      )
      .join("");

    listEl.innerHTML = headerRows + `<div class="sec">Timeline (${x.memories.length})</div>` + (mems || `<div class="row sm"><div class="t"><b>No entries yet</b><span>Go on dates or celebrate milestones together.</span></div></div>`);
    listEl.scrollTop = 0;
  }

  // ------------------------------------------------------------------ 10. ANNUAL & WEEKLY EVENTS / SIMULATION
  const ANNUAL_EVENTS = [
    {
      id: "surprise_bday",
      cond: (L, x) => !x.separated && !isAbroad(L) && (L.rel ?? 0) >= 60,
      run: (L, x) => {
        jCard({
          tag: pTitle(L),
          person: personObj(L, "happy"),
          iconSrc: "emoji/1f381.png",
          title: "Surprise Celebration",
          surprise: true,
          lead: `${L.first} secretly threw you a cozy surprise dinner with your favorite food and a heartfelt toast.`,
          choices: [
            [
              "Kiss & thank them warmly",
              () => {
                L.rel = clampN((L.rel ?? 50) + ri(5, 9));
                x.passion = clampN(x.passion + ri(5, 9));
                x.trust = clampN(x.trust + ri(3, 6));
                applyFx({ Happiness: ri(5, 9) });
                addMemory(L, "1f381", "Surprise dinner", `${L.first} planned a surprise celebration for me.`);
                sayIt(`${L.first} threw me an unforgettable surprise dinner.`);
                saveGame();
              },
            ],
            [
              "Smile & say they didn't have to",
              () => {
                L.rel = clampN((L.rel ?? 50) + ri(2, 4));
                applyFx({ Happiness: ri(2, 5) });
              },
            ],
          ],
        });
      },
    },
    {
      id: "partner_initiates",
      cond: (L, x, s) => !x.separated && !isAbroad(L) && s.age >= 18 && pAge(L) >= 18 && x.passion >= 68 && (L.rel ?? 0) >= 65,
      run: (L, x) => {
        jCard({
          tag: pTitle(L),
          person: personObj(L, "happy"),
          iconSrc: "emoji/1f525.png",
          title: "Romantic Mood",
          surprise: true,
          lead: `${L.first} dimmed the lights, poured two drinks, and pulled you close. "Tonight is just for us."`,
          choices: [
            ["Go with the flow", () => extendedMakeLove(L)],
            [
              "Just cuddle & talk tonight",
              () => {
                x.trust = clampN(x.trust + ri(3, 6));
                L.rel = clampN((L.rel ?? 50) + ri(2, 5));
                sayIt(`${L.first} and I spent a cozy, quiet night talking.`);
                saveGame();
              },
            ],
          ],
        });
      },
    },
    {
      id: "marriage_rut",
      cond: (L, x, s) => !x.separated && (x.passion <= 32 || (s.age - (x.lastDateAge ?? s.age) >= 3 && s.age - (L.lovedAt ?? s.age) >= 3)),
      run: (L, x) => {
        const p = pron(L);
        jCard({
          tag: pTitle(L),
          person: personObj(L, "sad"),
          iconSrc: "emoji/1f61e.png",
          title: "Growing Distant",
          surprise: true,
          lead: `${L.first} sat down beside you. "Lately it feels like we're just roommates. I miss when we actually made time for each other."`,
          choices: [
            [isAbroad(L) ? "Connect right now (LDR)" : "Plan a Date Night right now", () => dateNightMenu(L)],
            [
              "Promise to do better & apologize",
              () => {
                x.trust = clampN(x.trust + ri(3, 6));
                x.passion = clampN(x.passion + ri(4, 8));
                L.rel = clampN((L.rel ?? 50) + ri(3, 6));
                sayIt(`${L.first} opened up about feeling distant, and I promised to make more time for ${p.him}.`);
                saveGame();
              },
            ],
            [
              "Brush it off as normal",
              () => {
                x.passion = clampN(x.passion - ri(6, 12));
                L.rel = clampN((L.rel ?? 50) - ri(6, 12));
                L.unresolvedArgument = true;
                sayIt(`I brushed off ${L.first}'s concerns about our relationship.`);
                saveGame();
              },
            ],
          ],
        });
      },
    },
    {
      id: "ex_dm",
      cond: (L, x) => !x.separated && x.trust < 85,
      run: (L, x) => {
        const p = pron(L);
        const old = isOld();
        jCard({
          tag: pTitle(L),
          person: personObj(L, "neutral"),
          iconSrc: old ? "emoji/1f48c.png" : "emoji/1f4f1.png",
          title: old ? "Sealed Letter from an Ex" : "Late-Night Message",
          surprise: true,
          lead: old
            ? `You noticed a wax-sealed letter addressed to ${L.first} from a former sweetheart: "I still think of you often."`
            : `You saw a notification pop up on ${L.first}'s phone from ${p.his} ex: "Hey, been thinking about you lately."`,
          choices: [
            [
              "Ask calmly & honestly",
              () => {
                const honest = ch(clampN(45 + x.trust * 0.5, 35, 95) / 100);
                if (honest) {
                  x.trust = clampN(x.trust + ri(6, 11));
                  L.rel = clampN((L.rel ?? 50) + ri(3, 6));
                  sayIt(old ? `${L.first} handed me the letter right away and tossed it into the fireplace.` : `${L.first} showed me the message right away and blocked ${p.his} ex.`);
                  saveGame();
                  notice("Reassured", old ? `${L.first} burned the letter on the spot to reassure you.` : `${L.first} handed you the phone and blocked ${p.his} ex on the spot.`, null, true);
                } else {
                  x.trust = clampN(x.trust - ri(12, 20));
                  L.unresolvedArgument = true;
                  sayIt(`${L.first} got defensive about a message from ${p.his} ex.`);
                  saveGame();
                  notice("Tense", `${L.first} got defensive and hid it away.`, null, true);
                }
              },
            ],
            [
              "Ignore it & trust them",
              () => {
                x.trust = clampN(x.trust + ri(2, 5));
                sayIt(`I chose to trust ${L.first} and not pry.`);
                saveGame();
              },
            ],
            [
              "Start a huge accusation",
              () => {
                x.trust = clampN(x.trust - ri(10, 16));
                L.rel = clampN((L.rel ?? 50) - ri(8, 15));
                L.unresolvedArgument = true;
                sayIt(`I accused ${L.first} over a message from ${p.his} ex, sparking a big fight.`);
                saveGame();
              },
            ],
          ],
        });
      },
    },
    {
      id: "inlaw_meddling",
      cond: (L, x) => L.married && !x.separated && !isAbroad(L) && x.inLawRel < 75,
      run: (L, x) => {
        const p = pron(L);
        jCard({
          tag: "In-Laws",
          person: personObj(L, "sad"),
          iconSrc: "emoji/1f46a.png",
          title: "In-Law Interference",
          surprise: true,
          lead: `${L.first}'s mother showed up unannounced again and started critiquing how you run your home and finances.`,
          choices: [
            [
              "Set polite but firm boundaries together",
              () => {
                x.trust = clampN(x.trust + ri(5, 9));
                L.rel = clampN((L.rel ?? 50) + ri(4, 8));
                x.inLawRel = clampN(x.inLawRel + ri(1, 5));
                sayIt(`${L.first} and I stood united and set healthy boundaries with ${p.his} family.`);
                saveGame();
              },
            ],
            [
              "Snap at her in front of everyone",
              () => {
                L.rel = clampN((L.rel ?? 50) - ri(8, 14));
                x.inLawRel = clampN(x.inLawRel - ri(12, 20));
                L.unresolvedArgument = true;
                sayIt(`I lost my temper with ${L.first}'s mother.`);
                saveGame();
              },
            ],
            [
              "Smile and endure it quietly",
              () => {
                L.rel = clampN((L.rel ?? 50) + ri(1, 4));
                x.inLawRel = clampN(x.inLawRel + ri(3, 6));
                applyFx({ Happiness: -ri(2, 5) });
                saveGame();
              },
            ],
          ],
        });
      },
    },
    {
      id: "lifestyle_creep",
      cond: (L, x, s) => !x.separated && (Number(s.money) || 0) >= price(isOld() ? 2500 : 50000),
      run: (L, x, s) => {
        const old = isOld();
        const splurge = price(old ? 280 : 3800);
        jCard({
          tag: pTitle(L),
          person: personObj(L, "happy"),
          iconSrc: "emoji/1f6cd-fe0f.png",
          title: old ? "Fine Tailoring & Parlor Decor" : "Lifestyle Creep",
          surprise: true,
          lead: old
            ? `${L.first} wants to commission fine new attire and parlor furnishings for ${money(splurge)}.`
            : `${L.first} wants to upgrade your wardrobe and living room decor together for ${money(splurge)}.`,
          choices: [
            [
              `Treat yourselves (${money(splurge)})`,
              () => {
                s.money = Math.max(0, (Number(s.money) || 0) - splurge);
                renderAll();
                L.rel = clampN((L.rel ?? 50) + ri(5, 10));
                x.passion = clampN(x.passion + ri(4, 7));
                applyFx({ Happiness: ri(3, 6) });
                sayIt(`${L.first} and I splurged ${money(splurge)} upgrading our home and style.`);
                saveGame();
              },
            ],
            [
              "Suggest a sensible budget instead",
              () => {
                const vibe = pVibe(L);
                L.rel = clampN((L.rel ?? 50) + (vibe === "gold" ? -ri(5, 10) : ri(2, 5)));
                x.trust = clampN(x.trust + ri(3, 6));
                sayIt(`${L.first} and I talked through a sensible household budget.`);
                saveGame();
              },
            ],
          ],
        });
      },
    },
    {
      id: "care_when_sick",
      cond: (L, x) => !x.separated && !isAbroad(L),
      run: (L, x) => {
        const p = pron(L);
        jCard({
          tag: pTitle(L),
          person: personObj(L, "sad"),
          iconSrc: "emoji/1f912.png",
          title: "Under the Weather",
          surprise: true,
          lead: `${L.first} came down with a nasty flu and can barely get out of bed.`,
          choices: [
            [
              "Take the day off to care for them",
              () => {
                const bonus = x.lang === "acts" ? 6 : 0;
                L.rel = clampN((L.rel ?? 50) + ri(6, 10) + bonus);
                x.trust = clampN(x.trust + ri(6, 10));
                if (x.lang === "acts") x.langKnown = true;
                addMemory(L, "1f372", "Soup & care", `Took care of ${L.first} when ${p.he} had the flu.`);
                sayIt(`I spent the day making soup and taking care of ${L.first}.`);
                saveGame();
              },
            ],
            [
              isOld() ? "Send for the apothecary & warm broth" : "Order medicine & soup delivery",
              () => {
                L.rel = clampN((L.rel ?? 50) + ri(2, 5));
                x.trust = clampN(x.trust + ri(2, 4));
                saveGame();
              },
            ],
          ],
        });
      },
    },
  ];

  function primaryPartner() {
    const s = st();
    if (!s) return null;
    return (
      (s.spouse && !s.spouse.dead && s.spouse) ||
      (typeof mainLover === "function" && mainLover()) ||
      (Array.isArray(s.lovers) && s.lovers.find((e) => e && !e.dead && (e.main || e.married))) ||
      null
    );
  }

  let lastProcessedAge = -1;
  function yearlyTick() {
    const s = st();
    if (!s || s.dead || s.prison) return;
    if (s.age === lastProcessedAge) return;
    lastProcessedAge = s.age;

    const L = primaryPartner();
    if (!L || L.dead) return;

    const x = extOf(L);

    // 1. Drift passion naturally if neglected, sustain in honeymoon, or apply LDR fatigue
    const yrsNoDate = s.age - (x.lastDateAge ?? s.age);
    const yrsNoIntim = L.lovedAt != null ? s.age - L.lovedAt : yrsNoDate;
    if (isAbroad(L)) {
      if (x.ldrContactAge < s.age - 1 && x.ldrVisitAge < s.age - 1) {
        x.passion = clampN(x.passion - ri(6, 12));
        x.trust = clampN(x.trust - ri(4, 8));
        sayIt(`Living in different countries without staying in touch has strained things with ${L.first}.`);
      } else {
        x.passion = clampN(x.passion - ri(1, 3));
      }
    } else if (s.age - x.startedAge <= 2) {
      x.passion = clampN(x.passion + ri(1, 4));
    } else if (yrsNoDate >= 2 && yrsNoIntim >= 2) {
      x.passion = clampN(x.passion - ri(6, 12));
    } else {
      x.passion = clampN(x.passion - ri(1, 4));
    }
    if (L.discoveredCheating) x.trust = clampN(x.trust - ri(2, 5));

    // 2. Settle Household Finance Plan (split / joint / allowance)
    if (!x.separated) {
      const vibe = pVibe(L);
      if (x.financeMode === "split") {
        const share = price(isOld() ? 80 : 1200);
        s.money += share;
        x.trust = clampN(x.trust + ri(1, 3));
        sayIt(`${L.first} pitched in ${money(share)} toward our 50/50 household split.`);
      } else if (x.financeMode === "joint") {
        const delta = vibe === "gold" ? -price(isOld() ? 120 : 2200) : price(isOld() ? 60 : 1500);
        s.money = Math.max(0, (Number(s.money) || 0) + delta);
        x.trust = clampN(x.trust + ri(2, 4));
        if (delta < 0) sayIt(`${L.first} spent ${money(Math.abs(delta))} from our joint account.`);
        else sayIt(`Our joint household account with ${L.first} netted +${money(delta)} this year.`);
      } else if (x.financeMode === "allowance" && x.allowanceTier > 0) {
        const tier = ALLOWANCE_TIERS[x.allowanceTier] || ALLOWANCE_TIERS[1];
        let cost = price(tier.base);
        const overspend = (vibe === "gold" || (L.crazy ?? 40) > 65) && ch(0.28);
        if (overspend) cost = Math.round(cost * 1.45);
        if ((Number(s.money) || 0) >= cost) {
          s.money -= cost;
          L.rel = clampN((L.rel ?? 50) + (overspend ? ri(2, 5) : ri(4, 9)));
          x.passion = clampN(x.passion + ri(2, 6));
          sayIt(
            overspend
              ? `${L.first} went over budget on ${pron(L).his} allowance (${money(cost)} total).`
              : `I covered ${L.first}'s annual ${tier.label.toLowerCase()} allowance (${money(cost)}).`,
          );
        } else {
          L.rel = clampN((L.rel ?? 50) - ri(4, 9));
          sayIt(`I couldn't cover ${L.first}'s annual allowance this year.`);
        }
      }
      renderAll();
    }

    // 3. Settle Joint Side Hustle annual return
    if (x.venture && x.venture.invested > 0) {
      const v = x.venture;
      const factor = v.minRet + Math.random() * (v.maxRet - v.minRet) + (x.trust >= 75 ? 0.04 : 0);
      const pnl = Math.round(v.invested * factor);
      v.totalProfit = (v.totalProfit || 0) + pnl;
      s.money = Math.max(0, (Number(s.money) || 0) + pnl);
      renderAll();
      if (pnl >= 0) {
        L.rel = clampN((L.rel ?? 50) + ri(2, 5));
        sayIt(`Our joint ${v.name} with ${L.first} earned ${money(pnl)} in profit this year!`);
      } else {
        L.rel = clampN((L.rel ?? 50) - ri(2, 6));
        sayIt(`Our joint ${v.name} with ${L.first} lost ${money(Math.abs(pnl))} this year.`);
      }
    }

    // 4. Anniversary milestone popup
    const yrs = yearsMarried(L);
    if (L.married && ANNIVERSARY_MILESTONES[yrs] && x.annivCelebratedAge !== s.age) {
      return queueIt(() => {
        if (!st() || st().dead || L.dead) return;
        anniversaryCard(L);
      });
    }

    // 5. Prenatal cravings event if expecting
    if (hasActivePregnancyWith(L) && ch(0.65)) {
      return queueIt(() => {
        if (!st() || st().dead || L.dead) return;
        jCard({
          tag: "Pregnancy",
          person: personObj(L, "happy"),
          iconSrc: "emoji/1f476.png",
          title: "Midnight Craving",
          surprise: true,
          lead: isOld()
            ? `At midnight, ${L.first} nudged you awake craving warm spiced apples and honey biscuits.`
            : `At 1:30 AM, ${L.first} nudged you awake craving spicy noodles and strawberry ice cream.`,
          choices: [
            [
              "Make the late-night run happily",
              () => {
                L.rel = clampN((L.rel ?? 50) + ri(6, 10));
                x.trust = clampN(x.trust + ri(4, 8));
                sayIt(`I satisfied ${L.first}'s late-night pregnancy craving.`);
                saveGame();
              },
            ],
            [
              isOld() ? "Heat up leftovers from the pantry" : "Order delivery & stay in bed",
              () => {
                L.rel = clampN((L.rel ?? 50) + ri(2, 5));
                saveGame();
              },
            ],
          ],
        });
      });
    }

    // 6. Pick 1 annual relationship event (45% chance)
    if (ch(0.45)) {
      const seen = (s.relExtSeen ||= []);
      const pool = ANNUAL_EVENTS.filter((ev) => ev.cond(L, x, s) && !seen.includes(ev.id));
      const finalPool = pool.length ? pool : ANNUAL_EVENTS.filter((ev) => ev.cond(L, x, s));
      if (finalPool.length) {
        const chosen = pick(finalPool);
        seen.push(chosen.id);
        if (seen.length > 5) seen.shift();
        queueIt(() => {
          if (!st() || st().dead || L.dead) return;
          chosen.run(L, x, st());
        });
      }
    }
  }

  // Weekly Spark (lightweight hook for week.js #weekBtn)
  function weeklyTick() {
    const s = st();
    if (!s || s.dead || s.prison) return;
    const L = primaryPartner();
    if (!L || L.dead) return;
    const x = extOf(L);
    if (x.separated) return;
    const wk = currentWeekNo();
    const key = `${s.age}:${wk}`;
    if (x.lastWeekSpark === key) return;
    x.lastWeekSpark = key;
    if (!ch(0.18)) return;

    const p = pron(L);
    const old = isOld();
    const abroad = isAbroad(L);
    const sparks = abroad
      ? [
          { msg: old ? `A sweet letter from ${L.first} arrived from ${abroadCountryName(L)}.` : `${L.first} sent a sweet voice note from ${abroadCountryName(L)}.`, dRel: 2, dPas: 2, dTr: 2 },
          { msg: `You and ${L.first} shared a quick late-night catch-up across time zones.`, dRel: 1, dPas: 2, dTr: 1 },
        ]
      : [
          { msg: old ? `${L.first} surprised you with warm tea after a long week.` : `${L.first} surprised you with your favorite coffee this week.`, dRel: 2, dPas: 2, dTr: 1 },
          { msg: `${L.first} left a little note saying how glad ${p.he} is to have you.`, dRel: 2, dPas: 1, dTr: 2 },
          { msg: `You and ${L.first} had a cozy weekend staying in together.`, dRel: 2, dPas: 3, dTr: 1 },
          { msg: `You and ${L.first} bickered briefly over weekend plans, then laughed it off.`, dRel: -1, dPas: 0, dTr: 1 },
        ];
    const sp = pick(sparks);
    L.rel = clampN((L.rel ?? 50) + sp.dRel);
    x.passion = clampN(x.passion + sp.dPas);
    x.trust = clampN(x.trust + sp.dTr);
    if (sp.dRel > 0) applyFx({ Happiness: ri(1, 2) });
    sayIt(sp.msg);
    saveGame();
  }

  // ------------------------------------------------------------------ 11. HOOKS (openLover, LOVE.makeLove, ageBtn, weekBtn)
  function injectIntoLoverScreen(L) {
    const s = st();
    const listEl = typeof sList !== "undefined" ? sList : document.getElementById("sList");
    if (!s || !L || !listEl) return;
    listEl.removeAttribute("data-nosort");
    if (listEl.querySelector('[data-rext="depth"]')) return;

    const x = extOf(L);
    const p = pron(L);
    const isAdult = s.age >= 18 && pAge(L) >= 18;
    const phase = phaseLabel(L);
    const abroad = isAbroad(L);
    const old = isOld();

    // Override native or third-party-replaced Make Love row so it always launches our Extended Intimacy flow
    let nativeML = listEl.querySelector('[data-mg="makelove"]');
    if (!nativeML) {
      nativeML = [...listEl.querySelectorAll(".row")].find((el) => {
        const lbl = (el.querySelector(".t b")?.textContent || "").trim().toLowerCase().replace(/[^a-z]/g, "");
        return lbl === "makelove";
      });
    }
    if (nativeML) {
      nativeML.dataset.mg = "makelove";
      nativeML.classList.remove("dis");
      nativeML.onclick = () => {
        playIt("choice");
        extendedMakeLove(L);
      };
      const sub = nativeML.querySelector(".t span");
      if (sub) {
        sub.textContent = abroad
          ? `Lives in ${abroadCountryName(L)} — tap for LDR options`
          : `Mood, chemistry & family planning (${x.chemistry}% chem)`;
      }
    }

    // Inject Relationship Depth card + Extended Actions cleanly at bottom of lover screen
    const rows = [];
    if (abroad) {
      rows.push(["ldr", "emoji/2708-fe0f.png", "Long-Distance Relationship", `Lives in ${abroadCountryName(L)} · Call, parcel, visit or relocate`, () => ldrMenu(L)]);
    } else {
      rows.push(["date", "emoji/1f377.png", "Date Night & Getaway", `Spark passion & match ${p.his} love language`, () => dateNightMenu(L)]);
    }
    rows.push(["talk", "emoji/1f4ac.png", "Deep Talk & Boundaries", x.langKnown ? `Love language: ${langObj(x).name}` : "Build trust, mental health & love language", () => deepTalkCard(L)]);
    rows.push(["therapy", "emoji/1f9e0.png", old ? "Marriage Counsel" : "Couples Therapy", L.unresolvedArgument || L.discoveredCheating ? "Heal conflict & rebuild trust" : "Strengthen bond & relieve stress", () => couplesTherapyCard(L)]);
    rows.push(["social", "emoji/1f46a.png", old ? "Family Circle & Gatherings" : "In-Laws & Double Date", `In-Law Bond ${x.inLawRel}% · Dinners & double dates`, () => socialCircleCard(L)]);
    if (L.married) {
      const yrs = yearsMarried(L);
      rows.push(["anniv", "emoji/1f48d.png", "Anniversary & Renew Vows", `${yrs} ${yrs === 1 ? "year" : "years"} married`, () => anniversaryCard(L)]);
    }
    if (isAdult && (L.main || L.married)) {
      rows.push([
        "venture",
        "emoji/1f4bc.png",
        "Career & Household Finances",
        x.venture ? `${financeModeLabel(x)} · ${x.venture.name} (Lvl ${x.venture.level})` : `Plan: ${financeModeLabel(x)} · Chores, career & venture`,
        () => careerAndVentureCard(L),
      ]);
      rows.push([
        "family",
        "emoji/1f3e5.png",
        old ? "Family Planning & Midwife" : "Family Planning & Fertility",
        hasActivePregnancyWith(L)
          ? "Prenatal care & nursery prep"
          : x.ovulationBoostAge === s.age
            ? "Fertility boost active · Contraception & clinic"
            : "Boost fertility, contraception, IVF & checkups",
        () => familyPlanningCard(L),
      ]);
      rows.push([
        "matters",
        "emoji/1f575-fe0f.png",
        "Marriage & Trust Matters",
        x.separated
          ? "Trial separation active — reconcile?"
          : getRetainedLawyer()
            ? `Attorney ${getRetainedLawyer().name} ready · PI, postnup & separation`
            : "Private investigator, postnup & separation",
        () => marriageMattersCard(L),
      ]);
    }
    rows.push(["journal", "emoji/1f4d6.png", "Relationship Journal", `${x.memories.length} memories · ${phase}`, () => openJournalScreen(L)]);

    const meterBar = (lbl, val) =>
      `<span style="display:inline-block;margin-right:8px"><b>${lbl}:</b> <span style="color:${colOf(val)}">${val}%</span></span>`;

    // data-prof="1" pins Bond Meters to the top of the section even when sort-menus.js runs!
    const html =
      `<div class="sec" data-rext="depth">Relationship Extended · ${esc(phase)}</div>` +
      `<div class="row sm" data-rext="stats" data-prof="1"><img src="emoji/1f498.png"><div class="t"><b>Bond Meters</b><span>${meterBar("Trust", x.trust)}${meterBar("Passion", x.passion)}${meterBar("Chem", x.chemistry)}</span></div>${chevHtml()}</div>` +
      rows
        .map(
          ([id, ico, title, desc]) =>
            `<div class="row sm" data-rext="${id}"><img src="${ico}"><div class="t"><b>${esc(title)}</b><span>${esc(desc)}</span></div>${dotsHtml()}</div>`,
        )
        .join("");

    listEl.insertAdjacentHTML("beforeend", html);

    const statsEl = listEl.querySelector('[data-rext="stats"]');
    if (statsEl) statsEl.onclick = () => openJournalScreen(L);

    rows.forEach(([id, , , , fn]) => {
      const el = listEl.querySelector(`[data-rext="${id}"]`);
      if (el) {
        el.onclick = () => {
          playIt("choice");
          fn();
        };
      }
    });
  }

  function bindWeekBtn() {
    const wb = document.getElementById("weekBtn");
    if (!wb || wb.__flRelExtBound) return false;
    wb.__flRelExtBound = true;
    wb.addEventListener("click", () => {
      if (!relExtActive) return;
      setTimeout(() => {
        if (!relExtActive) return;
        try {
          weeklyTick();
        } catch (e) {
          console.warn("[relationship-ext] weeklyTick", e);
        }
      }, 150);
    });
    return true;
  }

  function installHooks() {
    if (window.__FL_REL_EXT_HOOKED) return;
    window.__FL_REL_EXT_HOOKED = true;

    // 1. Wrap openLover
    const origOpenLover = window.openLover;
    if (typeof origOpenLover === "function") {
      window.openLover = function (idx) {
        const out = origOpenLover.apply(this, arguments);
        if (!relExtActive) return out;
        try {
          const s = st();
          const L = s && Array.isArray(s.lovers) ? s.lovers[idx] : null;
          const ttl = typeof sTitle !== "undefined" ? sTitle : document.getElementById("sTitle");
          if (L && (!ttl || ttl.textContent === pTitle(L).toUpperCase())) {
            injectIntoLoverScreen(L);
          }
        } catch (e) {
          console.warn("[relationship-ext] openLover hook", e);
        }
        return out;
      };
    }

    // 2. Wrap window.LOVE.makeLove
    if (window.LOVE && typeof window.LOVE.makeLove === "function") {
      const origML = window.LOVE.makeLove;
      window.LOVE.makeLove = function (L) {
        if (!relExtActive) return origML.apply(this, arguments);
        try {
          return extendedMakeLove(L);
        } catch (e) {
          console.warn("[relationship-ext] makeLove fallback", e);
          return origML.apply(this, arguments);
        }
      };
    }

    // 3. Hook Age Up button
    const ageBtn = (typeof ageBtnEl !== "undefined" && ageBtnEl) || document.getElementById("ageBtn");
    if (ageBtn) {
      ageBtn.addEventListener("click", () => {
        if (!relExtActive) return;
        setTimeout(() => {
          if (!relExtActive) return;
          try {
            yearlyTick();
          } catch (e) {
            console.warn("[relationship-ext] yearlyTick", e);
          }
        }, 60);
      });
    }

    // 4. Hook week.js 1-Week button (retry briefly in case week.js loads after us)
    if (!bindWeekBtn()) {
      let tries = 0;
      const tmr = setInterval(() => {
        if (bindWeekBtn() || ++tries >= 20) clearInterval(tmr);
      }, 300);
    }

    window.FL_REL_EXT = {
      version: VERSION,
      isActive: () => relExtActive,
      extOf,
      calcPregnancyOdds,
      makeLove: extendedMakeLove,
      dateNight: dateNightMenu,
      ldr: ldrMenu,
      social: socialCircleCard,
      finances: householdFinancesCard,
      therapy: couplesTherapyCard,
      familyPlanning: familyPlanningCard,
      marriageMatters: marriageMattersCard,
      journal: openJournalScreen,
      tick: yearlyTick,
      weeklyTick,
    };

    console.log(`[relationship-ext] v${VERSION} loaded`);
  }

  function boot() {
    if (!relExtActive) return;
    const ready =
      typeof window.openLover === "function" &&
      typeof st() === "object" &&
      st() !== null &&
      typeof jCard === "function" &&
      (window.MARRIAGE || document.readyState === "complete");
    if (!ready) return setTimeout(boot, 80);
    // Defer slightly so marriage.js finishes wrapping openLover first
    setTimeout(() => {
      if (relExtActive) installHooks();
    }, 120);
  }

  if (typeof window.__JK_REGISTER_HELPER === "function") {
    relExtActive = false;
    window.__JK_REGISTER_HELPER({
      on() {
        relExtActive = true;
        if (!window.__FL_REL_EXT_HOOKED) boot();
      },
      off() {
        relExtActive = false;
      },
    });
  } else {
    boot();
  }
})();
