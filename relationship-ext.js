/* [mod] Lover & Wife Relationship Extended for NaBlooLife
 *
 * Deep, realistic life-sim expansion for romantic relationships & marriage:
 *   - Depth Stats per partner (Trust, Passion, Chemistry, Love Language, Honeymoon / Marriage Rut)
 *   - Relationship Journal (permanent timeline of dates, anniversaries, milestones & reconciliations)
 *   - Native openLover actions: Date Night & Getaway, Deep Talk & Boundaries, Couples Therapy,
 *     Anniversary & Renew Vows, Career Support & Joint Side Hustle, Family Planning & Fertility Clinic (18+),
 *     Private Investigator, Postnuptial Agreement & Trial Separation
 *   - Upgraded Make Love (18+, tasteful BitLife-style): Consent & Readiness, Mood/Setting,
 *     Factor-based Enjoyment & Chemistry, Protection/Try-for-Baby modes, Aftercare & Emergency Pill
 *   - Annual household, romantic, prenatal & drama events via age-up hook
 *
 * All UI & event text in English to match NaBlooLife's native interface.
 * Standalone .js compatible with mobile APK & desktop Mod Loader.
 */
(() => {
  "use strict";

  if (window.FL_REL_EXT) return;

  const VERSION = "1.0.0";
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

  const VENTURE_TYPES = [
    { id: "cafe", name: "Neighborhood Café", startup: 35000, minRet: -0.15, maxRet: 0.32 },
    { id: "boutique", name: "Online Boutique", startup: 18000, minRet: -0.22, maxRet: 0.42 },
    { id: "bakery", name: "Artisan Bakery", startup: 26000, minRet: -0.12, maxRet: 0.28 },
    { id: "rental", name: "Short-Stay Rental Unit", startup: 85000, minRet: -0.08, maxRet: 0.26 },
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
    if (typeof localPrice === "function") {
      try {
        return Math.max(10, Math.round(localPrice(n)));
      } catch {
        // fallback
      }
    }
    return Math.round(n);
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
    if (!L.ext || typeof L.ext !== "object") {
      const lang = pick(LOVE_LANGUAGES);
      const rel = clampN(L.rel ?? 60);
      L.ext = {
        v: 1,
        trust: clampN(rel + ri(-10, 10), 25, 95),
        passion: clampN(rel + ri(0, 15), 35, 98),
        chemistry: clampN(48 + ri(-10, 28), 30, 92),
        lang: lang.id,
        langKnown: false,
        startedAge: age,
        lastDateAge: age,
        intimateCountYear: 0,
        intimateCountAge: age,
        bcMethod: L.bc ? "pill" : "none",
        sterilized: false,
        unprotectedAge: -1,
        planBUsedAge: -1,
        stiClearAge: -1,
        therapyAge: -1,
        dateAge: -1,
        deepTalkAge: -1,
        careerHelpAge: -1,
        piAge: -1,
        prenatalAge: -1,
        annivCelebratedAge: -1,
        separated: false,
        separatedAge: -1,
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
    x.trust = clampN(x.trust ?? 65);
    x.passion = clampN(x.passion ?? 65);
    x.chemistry = clampN(x.chemistry ?? 60);
    if (!LOVE_LANGUAGES.some((l) => l.id === x.lang)) x.lang = LOVE_LANGUAGES[0].id;
    if (!Array.isArray(x.memories)) x.memories = [];
    if (x.intimateCountAge !== age) {
      x.intimateCountAge = age;
      x.intimateCountYear = 0;
    }
    if (L.bc && x.bcMethod === "none") x.bcMethod = "pill";
    return x;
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
    const yrsSinceIntimate = L.lovedAt != null ? age - L.lovedAt : age - x.startedAge;
    const yrsSinceDate = age - (x.lastDateAge ?? x.startedAge);
    if (age - x.startedAge <= 2 || (L.married && yearsMarried(L) <= 1)) return "Honeymoon Phase";
    if (L.discoveredCheating && x.trust < 45) return "Rebuilding Trust";
    if (x.passion <= 30 || (yrsSinceIntimate >= 3 && yrsSinceDate >= 3)) return "Growing Distant";
    if (x.trust >= 80 && x.passion >= 75 && (L.rel ?? 0) >= 80) return "Power Couple";
    if ((L.rel ?? 0) >= 70 && x.trust >= 65) return "Strong & Steady";
    return "Navigating Life";
  }

  function hasActivePregnancyWith(L) {
    const s = st();
    if (!s || !Array.isArray(s.babies) || !s.babies.length) return false;
    return s.babies.some((b) => b && b.keep && b.other && b.other.first === L.first && b.other.last === L.last);
  }

  function calcPregnancyOdds(L, opts = {}) {
    const s = st();
    if (!s || !L) return 0;
    if (L.g === bioSex()) return 0;
    if (Array.isArray(s.babies) && s.babies.length) return 0;
    const x = extOf(L);
    if (s.sterilized || x.sterilized) return 0;
    const method = opts.method || (L.bc ? "pill" : x.bcMethod || "none");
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
    const ageFactor = fAge <= 30 ? 1 : fAge <= 35 ? 0.82 : fAge <= 40 ? 0.52 : 0.22;
    const base = opts.trying ? 0.44 : 0.28;
    return Math.min(0.78, base * Math.max(0.2, fert / 50) * ageFactor);
  }

  function triggerNativePregnancy(L) {
    if (window.LOVE && typeof window.LOVE.pregnancyCard === "function") {
      queueIt(() => window.LOVE.pregnancyCard(L, { partner: L }));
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
    if (typeof notice === "function") notice("Pregnancy", `You and ${L.first} are expecting a baby!`, returnToLover(L), true);
  }

  // ------------------------------------------------------------------ 1. EXTENDED MAKE LOVE (18+, tasteful)
  function extendedMakeLove(L) {
    const s = st();
    if (!s || !L) return;
    const p = pron(L);
    const title = pTitle(L).toLowerCase();
    if (s.age < 18 || pAge(L) < 18) {
      return typeof notice === "function" && notice("Make Love", "You both need to be at least 18.", returnToLover(L), true);
    }
    const x = extOf(L);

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
    let declineChance = 0;
    let declineReason = "";
    if (L.unresolvedArgument) {
      declineChance = 0.72;
      declineReason = `"We still haven't resolved our last fight," ${L.first} said. "I'm not in the mood right now."`;
    } else if ((L.rel ?? 50) < 25) {
      declineChance = 0.85;
      declineReason = `${L.first} shook ${p.his} head. "Things have been rough between us. I just don't feel close right now."`;
    } else if (x.intimateCountYear >= 4) {
      declineChance = 0.65;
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

    // Step 1: Choose Mood & Setting
    const moods = [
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
            return notice("Not enough cash", `You need ${money(m.cost)} for ${m.label.split("(")[0].trim()}.`, () => extendedMakeLove(L), true);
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
    const onLongBc = L.bc || x.bcMethod === "pill" || x.bcMethod === "iud";

    if (sameSex || sterile) {
      return resolveIntimacy(L, mood, { method: sterile ? "sterile" : "none", trying: false, unprotected: false });
    }

    const choices = [
      [
        onLongBc ? `Use protection (on ${x.bcMethod === "iud" ? "IUD" : "Birth Control"})` : "Use protection (Condom)",
        () => resolveIntimacy(L, mood, { method: onLongBc ? x.bcMethod : "condom", trying: false, unprotected: false }),
      ],
      [
        "Don't use protection",
        () => resolveIntimacy(L, mood, { method: onLongBc ? x.bcMethod : "none", trying: false, unprotected: !onLongBc }),
      ],
      [
        "Actively try for a baby",
        () => {
          if (onLongBc) {
            return jCard({
              tag: "Family Planning",
              person: personObj(L, "happy"),
              iconSrc: "emoji/1f476.png",
              title: "Stop Birth Control?",
              lead: `${L.first} is currently using ${x.bcMethod === "iud" ? "an IUD" : "birth control"}. Would you like to pause it and try for a baby?`,
              choices: [
                [
                  "Yes, let's try for a baby",
                  () => {
                    L.bc = false;
                    x.bcMethod = "none";
                    resolveIntimacy(L, mood, { method: "none", trying: true, unprotected: true });
                  },
                ],
                ["Keep using protection", () => resolveIntimacy(L, mood, { method: x.bcMethod, trying: false, unprotected: false })],
              ],
            });
          }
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
      lead: `How do you and ${L.first} want to handle protection tonight?`,
      choices,
    });
  }

  function resolveIntimacy(L, mood, opts) {
    const s = st();
    const x = extOf(L);
    const p = pron(L);
    const title = pTitle(L).toLowerCase();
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
    else if (mood.id === "hotel") addMemory(L, "2728", "Boutique hotel getaway", `An unforgettable romantic night with ${L.first}.`);

    const noteLine = firstTime
      ? `I lost my virginity to my ${title}, ${L.first}.`
      : opts.trying
        ? `My ${title}, ${L.first}, and I tried for a baby.`
        : `I shared a ${mood.tag} intimate evening with my ${title}, ${L.first}${opts.unprotected ? " without protection" : ""}.`;
    sayIt(noteLine);

    const odds = calcPregnancyOdds(L, opts);
    const conceived = odds > 0 && ch(odds);
    const slipNote = !opts.unprotected && conceived ? " (The protection slipped!)" : "";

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
            if (conceived) return triggerNativePregnancy(L);
            returnToLover(L)();
          },
        ],
        [
          "Grab snacks & watch a show",
          () => {
            x.trust = clampN(x.trust + ri(1, 3));
            L.rel = clampN((L.rel ?? 50) + ri(1, 3));
            if (conceived) return triggerNativePregnancy(L);
            returnToLover(L)();
          },
        ],
        [
          "Roll over & scroll your phone",
          () => {
            x.passion = clampN(x.passion - ri(4, 8));
            L.rel = clampN((L.rel ?? 50) - ri(2, 5));
            sayIt(`${L.first} looked disappointed when I immediately got on my phone afterward.`);
            if (conceived) return triggerNativePregnancy(L);
            returnToLover(L)();
          },
        ],
      ],
    });
  }

  // ------------------------------------------------------------------ 2. DATE NIGHT & GETAWAY
  function dateNightMenu(L) {
    const s = st();
    const x = extOf(L);
    const p = pron(L);
    if (x.dateAge === s.age) {
      return notice("Date Night", `You already went on a special date night with ${L.first} this year. Save the next surprise for next year!`, returnToLover(L), true);
    }
    jCard({
      tag: "Date Night",
      person: personObj(L, "happy"),
      iconSrc: "emoji/1f377.png",
      title: `Plan a Date with ${L.first}`,
      close: true,
      lead: `Choose how to spend a dedicated evening with ${L.first}.${x.langKnown ? `<br><br><b>Tip:</b> ${L.first}'s love language is <b>${langObj(x).name}</b>.` : ""}`,
      choices: DATE_OPTIONS.map((d) => {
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
            x.lastDateAge = s.age;

            const vibe = pVibe(L);
            const matchLang = x.lang === d.lang;
            const mult = matchLang ? 1.5 : 1;
            const goldPenalty = vibe === "gold" && d.cost < 100 ? -4 : vibe === "gold" && d.cost >= 900 ? 6 : 0;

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

  // ------------------------------------------------------------------ 3. DEEP TALK & BOUNDARIES
  function deepTalkCard(L) {
    const s = st();
    const x = extOf(L);
    const p = pron(L);
    if (x.deepTalkAge === s.age) {
      return notice("Deep Talk", `You already had a heart-to-heart with ${L.first} this year.`, returnToLover(L), true);
    }
    jCard({
      tag: pTitle(L),
      person: personObj(L, "neutral"),
      iconSrc: "emoji/1f4ac.png",
      title: "Deep Talk & Boundaries",
      close: true,
      lead: `Sit down with ${L.first} with no distractions. What do you want to talk about?`,
      choices: [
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
            notice("On the Same Page", `You and ${L.first} feel more aligned about the future.`, returnToLover(L), true);
          },
        ],
      ],
    });
  }

  // ------------------------------------------------------------------ 4. COUPLES THERAPY
  function couplesTherapyCard(L) {
    const s = st();
    const x = extOf(L);
    const p = pron(L);
    const cost = price(350);
    if (x.therapyAge === s.age) {
      return notice("Couples Therapy", "You already attended couples therapy this year.", returnToLover(L), true);
    }
    const issues = [];
    if (L.unresolvedArgument) issues.push("Unresolved argument");
    if (L.discoveredCheating) issues.push("Past infidelity");
    if (x.separated) issues.push("Trial separation");
    if (x.trust < 50) issues.push("Low trust");
    if (x.passion < 40) issues.push("Fading spark");

    jCard({
      tag: "Couples Therapy",
      person: personObj(L, "neutral"),
      iconSrc: "emoji/1f9e0.png",
      title: "Couples Therapy",
      close: true,
      lead:
        `A licensed therapist can help you and ${L.first} work through friction and rebuild trust.<br><br>` +
        `<b>Focus areas:</b> ${issues.length ? issues.join(", ") : "Preventive maintenance"}<br><b>Session fee:</b> ${money(cost)}`,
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
              return notice("Not enough cash", `You need ${money(cost)} for couples therapy.`, returnToLover(L), true);
            }
            s.money -= cost;
            renderAll();
            x.therapyAge = s.age;

            const agrees = ch(clampN(35 + (L.rel ?? 50) * 0.65, 25, 95) / 100);
            if (!agrees) {
              sayIt(`I booked couples therapy, but ${L.first} refused to go.`);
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
              healed.push("ended the trial separation");
            }
            applyFx({ Happiness: ri(3, 7) });
            sayIt(`${L.first} and I went to couples therapy. It helped us communicate honestly.`);
            addMemory(L, "1f9e0", "Couples therapy breakthrough", healed.length ? `We ${healed.join(" and ")}.` : `Strengthened communication with ${L.first}.`);

            jCard({
              tag: "Couples Therapy",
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
    notice("Happy Anniversary!", `${L.first} was deeply touched by your ${milestone} celebration.`, returnToLover(L), true);
  }

  // ------------------------------------------------------------------ 6. CAREER SUPPORT & JOINT SIDE HUSTLE
  function careerAndVentureCard(L) {
    const s = st();
    const x = extOf(L);
    const p = pron(L);
    const v = x.venture;

    const choices = [];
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
          notice("Business Sold", `You and ${L.first} sold ${vName} for ${money(payout)}.`, returnToLover(L), true);
        },
      ]);
    }

    const allowCost = price(1500);
    choices.push([
      `Give personal spending allowance (${money(allowCost)})`,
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
        notice("Appreciated", `${L.first} loved the generous gesture!`, returnToLover(L), true);
      },
    ]);

    jCard({
      tag: "Partner & Finances",
      person: personObj(L, "happy"),
      iconSrc: "emoji/1f4bc.png",
      title: "Career & Joint Ventures",
      close: true,
      lead: v
        ? `You and ${L.first} co-run <b>${v.name}</b> (Level ${v.level}, Capital: ${money(v.invested)}, Total Profit: ${money(v.totalProfit || 0)}).`
        : `Support ${L.first}'s career or launch a small business together.`,
      choices,
    });
  }

  function startVenturePicker(L) {
    const s = st();
    const x = extOf(L);
    jCard({
      tag: "Joint Side Hustle",
      person: personObj(L, "happy"),
      iconSrc: "emoji/1f3ea.png",
      title: "Launch a Venture Together",
      close: true,
      lead: `Pick a business to co-own with ${L.first}. Returns settle every year when you age up.`,
      choices: VENTURE_TYPES.map((vt) => {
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
    if (s.age < 18 || pAge(L) < 18) {
      return notice("Family Planning", "Both partners must be at least 18.", returnToLover(L), true);
    }

    const choices = [];
    const pregnantNow = hasActivePregnancyWith(L);

    if (pregnantNow && x.prenatalAge !== s.age) {
      const preCost = price(450);
      choices.push([
        `Attend Prenatal Checkup & Prep Nursery (${money(preCost)})`,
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
          sayIt(`I went to the prenatal checkup with ${L.first} and prepared the nursery together.`);
          addMemory(L, "1f476", "Prenatal care", `Prepared for our baby together with ${L.first}.`);
          notice("Healthy & Ready", `The doctor said everything looks great. ${L.first} felt completely supported.`, returnToLover(L), true);
        },
      ]);
    }

    // Contraception selector
    if (L.g !== bioSex() && !s.sterilized && !x.sterilized) {
      choices.push([
        `Contraception Plan (Current: ${x.bcMethod.toUpperCase()})`,
        () => contraceptionPicker(L),
      ]);
    }

    // Emergency Pill (Morning-After)
    if (L.g !== bioSex() && x.unprotectedAge === s.age && x.planBUsedAge !== s.age) {
      const pillCost = price(65);
      choices.push([
        `Emergency Contraception Pill (${money(pillCost)})`,
        () => {
          if ((Number(s.money) || 0) < pillCost) {
            return notice("Not enough cash", `You need ${money(pillCost)}.`, () => familyPlanningCard(L), true);
          }
          s.money -= pillCost;
          x.planBUsedAge = s.age;
          // Cancel un-born accidental baby created this year if player wants emergency pill
          if (Array.isArray(s.babies)) {
            s.babies = s.babies.filter((b) => !(b && b.due === s.age + 1 && b.other && b.other.first === L.first));
          }
          renderAll();
          sayIt(`We used emergency contraception after an unprotected scare.`);
          notice("Peace of Mind", `Emergency contraception taken in time.`, returnToLover(L), true);
        },
      ]);
    }

    // Fertility Checkup (reveals real hidden Fertility values)
    const checkCost = price(300);
    choices.push([
      `Fertility Checkup (${money(checkCost)})`,
      () => {
        if ((Number(s.money) || 0) < checkCost) {
          return notice("Not enough cash", `You need ${money(checkCost)}.`, () => familyPlanningCard(L), true);
        }
        s.money -= checkCost;
        renderAll();
        const myF = s.attrs && s.attrs.Fertility != null ? Math.round(s.attrs.Fertility) : 50;
        const pF = Math.round((L.fertility ??= ri(25, 100)));
        sayIt(`${L.first} and I got a fertility checkup at the clinic.`);
        jCard({
          tag: "Fertility Clinic",
          person: personObj(L, "neutral"),
          iconSrc: "emoji/1f3e5.png",
          title: "Fertility Results",
          lead: `Here are the clinic's fertility readings for you and ${L.first}:`,
          bars: [
            ["Your Fertility", myF],
            [`${L.first}'s Fertility`, pF],
          ],
          ok: returnToLover(L),
        });
      },
    ]);

    // IVF Treatment
    if (!pregnantNow && L.g !== bioSex() && !s.sterilized && !x.sterilized) {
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
          const ivfChance = fAge > 48 ? 0.12 : fAge > 42 ? 0.35 : 0.68;
          if (ch(ivfChance)) {
            addMemory(L, "1f476", "IVF success", `IVF treatment succeeded with ${L.first}!`);
            sayIt(`Our IVF treatment succeeded!`);
            triggerNativePregnancy(L);
          } else {
            L.rel = clampN((L.rel ?? 50) + ri(1, 3));
            sayIt(`Our IVF cycle didn't take this time, but ${L.first} and I supported each other.`);
            notice("Cycle Unsuccessful", `The IVF cycle was unsuccessful this time. You can try again whenever you're ready.`, returnToLover(L), true);
          }
        },
      ]);
    }

    // STI / Couple Health Screening
    if (x.stiClearAge !== s.age) {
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

    // Permanent Sterilization / Reversal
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

    jCard({
      tag: "Family Planning",
      person: personObj(L, "happy"),
      iconSrc: "emoji/1f3e5.png",
      title: "Family Planning & Fertility",
      close: true,
      lead:
        `Manage contraception, fertility care, and health together with ${L.first}.` +
        (s.sterilized ? `<br><br><b>Status:</b> Permanent contraception active (${procName}).` : ""),
      choices,
    });
  }

  function contraceptionPicker(L) {
    const s = st();
    const x = extOf(L);
    const methods = [
      ["none", "None (Natural)", 0, false],
      ["condom", "Condoms (~97.5% effective)", price(25), false],
      ["pill", "Birth Control Pill (~98.5% effective)", price(120), true],
      ["iud", "IUD / Implant (~99.6% effective)", price(650), true],
    ];
    jCard({
      tag: "Family Planning",
      person: personObj(L, "neutral"),
      iconSrc: "emoji/1f48a.png",
      title: "Contraception Plan",
      close: true,
      lead: `Choose a contraception plan with ${L.first}:`,
      choices: methods.map(([id, label, cost, setsBc]) => [
        cost > 0 ? `${label} — ${money(cost)}` : label,
        () => {
          if (cost > 0 && (Number(s.money) || 0) < cost) {
            return notice("Not enough cash", `You need ${money(cost)}.`, () => contraceptionPicker(L), true);
          }
          if (cost > 0) {
            s.money -= cost;
            renderAll();
          }
          x.bcMethod = id;
          L.bc = setsBc;
          sayIt(`${L.first} and I updated our contraception plan to: ${label.split("(")[0].trim()}.`);
          notice("Plan Updated", `Contraception plan set to <b>${label.split("(")[0].trim()}</b>.`, returnToLover(L), true);
        },
      ]),
    });
  }

  // ------------------------------------------------------------------ 8. MARRIAGE MATTERS (PI, POSTNUP, SEPARATION)
  function marriageMattersCard(L) {
    const s = st();
    const x = extOf(L);
    const p = pron(L);
    const choices = [];

    // Private Investigator
    const piCost = price(2200);
    if (x.piAge !== s.age) {
      choices.push([
        `Hire Private Investigator (${money(piCost)})`,
        () => {
          if ((Number(s.money) || 0) < piCost) {
            return notice("Not enough cash", `You need ${money(piCost)} to hire a PI.`, () => marriageMattersCard(L), true);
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
            sayIt(`My private investigator caught ${L.first} secretly seeing someone else!`);
            addMemory(L, "1f575-fe0f", "PI caught infidelity", `Discovered ${L.first} was being unfaithful.`);
            return jCard({
              tag: "Private Investigator",
              person: personObj(L, "angry"),
              iconSrc: "emoji/1f575-fe0f.png",
              title: "Caught Red-Handed!",
              lead: `The investigator sent photos of ${L.first} at a hotel bar with someone else.<br><br>What will you do?`,
              choices: [
                [
                  "Confront & demand couples therapy",
                  () => {
                    L.rel = clampN(L.rel - 5);
                    sayIt(`I confronted ${L.first} with the PI photos and demanded we work on our trust.`);
                    couplesTherapyCard(L);
                  },
                ],
                [
                  "Start a Trial Separation",
                  () => {
                    x.separated = true;
                    x.separatedAge = s.age;
                    sayIt(`I asked ${L.first} for a trial separation after the PI report.`);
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
              sayIt(`The PI found ${L.first} was loyal—but ${L.first} found out I hired someone to follow ${p.him}.`);
              notice("Backfired!", `${L.first} is completely faithful, but ${p.he} spotted the PI and is furious you didn't trust ${p.him}.`, returnToLover(L), true);
            } else {
              x.trust = clampN(x.trust + ri(6, 12));
              sayIt(`The PI confirmed ${L.first} has been completely faithful.`);
              notice("All Clear", `The PI confirmed ${L.first} has been completely loyal to you.`, returnToLover(L), true);
            }
          }
        },
      ]);
    }

    // Postnuptial Agreement (if married without prenup)
    if (L.married && L.marriage && !L.marriage.prenup) {
      const lawCost = price(3000);
      choices.push([
        `Propose a Postnuptial Agreement (${money(lawCost)})`,
        () => {
          if ((Number(s.money) || 0) < lawCost) {
            return notice("Not enough cash", `You need ${money(lawCost)} for legal fees.`, () => marriageMattersCard(L), true);
          }
          s.money -= lawCost;
          renderAll();
          const ok = ch(clampN(20 + x.trust * 0.55 - (pVibe(L) === "gold" ? 30 : 0), 10, 80) / 100);
          if (ok) {
            L.marriage.prenup = true;
            L.rel = clampN((L.rel ?? 50) - ri(3, 8));
            x.trust = clampN(x.trust - ri(4, 8));
            sayIt(`${L.first} agreed to sign a postnuptial agreement protecting our separate assets.`);
            addMemory(L, "1f4dc", "Signed postnup", `Agreed to a postnuptial asset protection contract.`);
            notice("Postnup Signed", `${L.first} signed the postnuptial agreement. Your separate assets are now protected.`, returnToLover(L), true);
          } else {
            L.rel = clampN((L.rel ?? 50) - ri(10, 20));
            x.trust = clampN(x.trust - ri(10, 18));
            L.unresolvedArgument = true;
            sayIt(`${L.first} flatly refused to sign a postnuptial agreement.`);
            notice("Refused", `${L.first} tore up the draft. "You're already planning our divorce?"`, returnToLover(L), true);
          }
        },
      ]);
    }

    // Trial Separation / Reconcile
    if (!x.separated) {
      choices.push([
        "Suggest a Trial Separation",
        () => {
          x.separated = true;
          x.separatedAge = s.age;
          L.rel = clampN((L.rel ?? 50) - ri(8, 15));
          x.passion = clampN(x.passion - ri(10, 18));
          sayIt(`${L.first} and I agreed to take a trial separation to think things through.`);
          addMemory(L, "1f9f3", "Trial separation", `Took time apart to reassess our relationship.`);
          notice("Trial Separation", `You and ${L.first} are taking space apart. You can reconcile anytime or attend couples therapy.`, returnToLover(L), true);
        },
      ]);
    } else {
      choices.push([
        "Reconcile & Move Back In Together",
        () => {
          const ok = ch(clampN(30 + (L.rel ?? 40) * 0.6 + x.trust * 0.25, 25, 95) / 100);
          if (ok) {
            x.separated = false;
            L.unresolvedArgument = false;
            L.rel = clampN((L.rel ?? 50) + ri(10, 18));
            x.trust = clampN(x.trust + ri(8, 14));
            x.passion = clampN(x.passion + ri(10, 16));
            sayIt(`${L.first} and I reconciled and moved back in together.`);
            addMemory(L, "1f3e0", "Reconciled", `Ended our trial separation stronger than before.`);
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
      iconSrc: "emoji/1f4dc.png",
      title: "High-Stakes Relationship Actions",
      close: true,
      lead: `Handle sensitive trust, legal, or separation decisions with ${L.first}.`,
      choices,
    });
  }

  // ------------------------------------------------------------------ 9. RELATIONSHIP JOURNAL SCREEN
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

    const ll = langObj(x);
    const headerRows =
      `<div class="sec">${esc(L.first)} ${esc(L.last)} · ${esc(phaseLabel(L))}</div>` +
      `<div class="row sm"><img src="emoji/1f498.png"><div class="t"><b>Depth Profile</b><span>Trust ${x.trust}% · Passion ${x.passion}% · Chemistry ${x.chemistry}%</span></div></div>` +
      `<div class="row sm"><img src="emoji/1f4ac.png"><div class="t"><b>Love Language</b><span>${x.langKnown ? `${esc(ll.name)} — ${esc(ll.hint)}` : "Unknown (have a Deep Talk to discover!)"}</span></div></div>`;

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

  // ------------------------------------------------------------------ 10. ANNUAL EVENTS & SIMULATION
  const ANNUAL_EVENTS = [
    {
      id: "surprise_bday",
      cond: (L, x) => !x.separated && (L.rel ?? 0) >= 60,
      run: (L, x) => {
        const p = pron(L);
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
      cond: (L, x, s) => !x.separated && s.age >= 18 && pAge(L) >= 18 && x.passion >= 68 && (L.rel ?? 0) >= 65,
      run: (L, x) => {
        const p = pron(L);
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
            ["Plan a Date Night right now", () => dateNightMenu(L)],
            [
              "Promise to do better & apologize",
              () => {
                x.trust = clampN(x.trust + ri(3, 6));
                x.passion = clampN(x.passion + ri(4, 8));
                L.rel = clampN((L.rel ?? 50) + ri(3, 6));
                sayIt(`${L.first} opened up about feeling distant, and I promised to make more time for ${p.him}.`);
              },
            ],
            [
              "Brush it off as normal",
              () => {
                x.passion = clampN(x.passion - ri(6, 12));
                L.rel = clampN((L.rel ?? 50) - ri(6, 12));
                L.unresolvedArgument = true;
                sayIt(`I brushed off ${L.first}'s concerns about our relationship.`);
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
        jCard({
          tag: pTitle(L),
          person: personObj(L, "neutral"),
          iconSrc: "emoji/1f4f1.png",
          title: "Late-Night Message",
          surprise: true,
          lead: `You saw a notification pop up on ${L.first}'s phone from ${p.his} ex: "Hey, been thinking about you lately."`,
          choices: [
            [
              "Ask calmly & honestly",
              () => {
                const honest = ch(clampN(45 + x.trust * 0.5, 35, 95) / 100);
                if (honest) {
                  x.trust = clampN(x.trust + ri(6, 11));
                  L.rel = clampN((L.rel ?? 50) + ri(3, 6));
                  sayIt(`${L.first} showed me the message right away and blocked ${p.his} ex.`);
                  notice("Reassured", `${L.first} handed you the phone and blocked ${p.his} ex on the spot.`, null, true);
                } else {
                  x.trust = clampN(x.trust - ri(12, 20));
                  L.unresolvedArgument = true;
                  sayIt(`${L.first} got defensive about a text from ${p.his} ex.`);
                  notice("Tense", `${L.first} got defensive and turned the phone face down.`, null, true);
                }
              },
            ],
            [
              "Ignore it & trust them",
              () => {
                x.trust = clampN(x.trust + ri(2, 5));
                sayIt(`I chose not to snoop on ${L.first}'s phone.`);
              },
            ],
            [
              "Start a huge accusation",
              () => {
                x.trust = clampN(x.trust - ri(10, 16));
                L.rel = clampN((L.rel ?? 50) - ri(8, 15));
                L.unresolvedArgument = true;
                sayIt(`I accused ${L.first} over a message from ${p.his} ex, sparking a big fight.`);
              },
            ],
          ],
        });
      },
    },
    {
      id: "inlaw_meddling",
      cond: (L, x) => L.married && !x.separated,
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
                sayIt(`${L.first} and I stood united and set healthy boundaries with ${p.his} family.`);
              },
            ],
            [
              "Snap at her in front of everyone",
              () => {
                L.rel = clampN((L.rel ?? 50) - ri(8, 14));
                L.unresolvedArgument = true;
                sayIt(`I lost my temper with ${L.first}'s mother.`);
              },
            ],
            [
              "Smile and endure it quietly",
              () => {
                L.rel = clampN((L.rel ?? 50) + ri(1, 4));
                applyFx({ Happiness: -ri(2, 5) });
              },
            ],
          ],
        });
      },
    },
    {
      id: "lifestyle_creep",
      cond: (L, x, s) => !x.separated && (Number(s.money) || 0) >= price(50000),
      run: (L, x, s) => {
        const splurge = price(3800);
        jCard({
          tag: pTitle(L),
          person: personObj(L, "happy"),
          iconSrc: "emoji/1f6cd-fe0f.png",
          title: "Lifestyle Creep",
          surprise: true,
          lead: `${L.first} wants to upgrade your wardrobe and living room decor together for ${money(splurge)}.`,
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
              },
            ],
            [
              "Suggest a sensible budget instead",
              () => {
                const vibe = pVibe(L);
                L.rel = clampN((L.rel ?? 50) + (vibe === "gold" ? -ri(5, 10) : ri(2, 5)));
                x.trust = clampN(x.trust + ri(3, 6));
                sayIt(`${L.first} and I talked through a sensible monthly budget.`);
              },
            ],
          ],
        });
      },
    },
    {
      id: "care_when_sick",
      cond: (L, x) => !x.separated,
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
              },
            ],
            [
              "Order medicine & soup delivery",
              () => {
                L.rel = clampN((L.rel ?? 50) + ri(2, 5));
                x.trust = clampN(x.trust + ri(2, 4));
              },
            ],
          ],
        });
      },
    },
  ];

  let lastProcessedAge = -1;
  function yearlyTick() {
    const s = st();
    if (!s || s.dead || s.prison) return;
    if (s.age === lastProcessedAge) return;
    lastProcessedAge = s.age;

    const L =
      (s.spouse && !s.spouse.dead && s.spouse) ||
      (typeof mainLover === "function" && mainLover()) ||
      (Array.isArray(s.lovers) && s.lovers.find((e) => e && !e.dead && (e.main || e.married)));
    if (!L || L.dead) return;

    const x = extOf(L);

    // 1. Drift passion naturally if neglected, or sustain during honeymoon phase
    const yrsNoDate = s.age - (x.lastDateAge ?? s.age);
    const yrsNoIntim = L.lovedAt != null ? s.age - L.lovedAt : yrsNoDate;
    if (s.age - x.startedAge <= 2) {
      x.passion = clampN(x.passion + ri(1, 4));
    } else if (yrsNoDate >= 2 && yrsNoIntim >= 2) {
      x.passion = clampN(x.passion - ri(6, 12));
    } else {
      x.passion = clampN(x.passion - ri(1, 4));
    }
    if (L.discoveredCheating) x.trust = clampN(x.trust - ri(2, 5));

    // 2. Settle Joint Side Hustle annual return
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

    // 3. Anniversary milestone popup
    const yrs = yearsMarried(L);
    if (L.married && ANNIVERSARY_MILESTONES[yrs] && x.annivCelebratedAge !== s.age) {
      return queueIt(() => {
        if (!st() || st().dead || L.dead) return;
        anniversaryCard(L);
      });
    }

    // 4. Prenatal cravings event if expecting
    if (hasActivePregnancyWith(L) && ch(0.65)) {
      return queueIt(() => {
        if (!st() || st().dead || L.dead) return;
        const p = pron(L);
        jCard({
          tag: "Pregnancy",
          person: personObj(L, "happy"),
          iconSrc: "emoji/1f476.png",
          title: "Midnight Craving",
          surprise: true,
          lead: `At 1:30 AM, ${L.first} nudged you awake craving spicy noodles and strawberry ice cream.`,
          choices: [
            [
              "Make the late-night run happily",
              () => {
                L.rel = clampN((L.rel ?? 50) + ri(6, 10));
                x.trust = clampN(x.trust + ri(4, 8));
                sayIt(`I made a 1:30 AM snack run for ${L.first} during the pregnancy.`);
              },
            ],
            [
              "Order delivery & stay in bed",
              () => {
                L.rel = clampN((L.rel ?? 50) + ri(2, 5));
              },
            ],
          ],
        });
      });
    }

    // 5. Pick 1 annual relationship event (45% chance)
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

  // ------------------------------------------------------------------ 11. HOOKS (openLover, LOVE.makeLove, ageBtn)
  function injectIntoLoverScreen(L) {
    const s = st();
    const listEl = typeof sList !== "undefined" ? sList : document.getElementById("sList");
    if (!s || !L || !listEl) return;
    if (listEl.querySelector('[data-rext="depth"]')) return;

    const x = extOf(L);
    const p = pron(L);
    const isAdult = s.age >= 18 && pAge(L) >= 18;
    const phase = phaseLabel(L);

    // Override native Make Love row click so it launches our Extended Intimacy flow
    const nativeML = listEl.querySelector('[data-mg="makelove"]');
    if (nativeML) {
      nativeML.onclick = () => {
        playIt("choice");
        extendedMakeLove(L);
      };
      const sub = nativeML.querySelector(".t span");
      if (sub) sub.textContent = `Mood, chemistry & family planning (${x.chemistry}% chem)`;
    }

    // Inject Relationship Depth card + Extended Actions cleanly at bottom of lover screen
    const rows = [];
    rows.push(["date", "emoji/1f377.png", "Date Night & Getaway", `Spark passion & match ${p.his} love language`, () => dateNightMenu(L)]);
    rows.push(["talk", "emoji/1f4ac.png", "Deep Talk & Boundaries", x.langKnown ? `Love language: ${langObj(x).name}` : "Build trust & discover love language", () => deepTalkCard(L)]);
    rows.push(["therapy", "emoji/1f9e0.png", "Couples Therapy", L.unresolvedArgument || L.discoveredCheating ? "Heal conflict & rebuild trust" : "Strengthen your bond", () => couplesTherapyCard(L)]);
    if (L.married) {
      const yrs = yearsMarried(L);
      rows.push(["anniv", "emoji/1f48d.png", "Anniversary & Renew Vows", `${yrs} ${yrs === 1 ? "year" : "years"} married`, () => anniversaryCard(L)]);
    }
    if (isAdult && (L.main || L.married)) {
      rows.push(["venture", "emoji/1f4bc.png", "Career & Joint Side Hustle", x.venture ? `${x.venture.name} (Lvl ${x.venture.level})` : `Support ${L.first} or start a business`, () => careerAndVentureCard(L)]);
      rows.push(["family", "emoji/1f3e5.png", "Family Planning & Fertility", hasActivePregnancyWith(L) ? "Prenatal care & nursery prep" : "Contraception, IVF, checkups & clinic", () => familyPlanningCard(L)]);
      rows.push(["matters", "emoji/1f575-fe0f.png", "Marriage & Trust Matters", x.separated ? "Trial separation active — reconcile?" : "Private investigator, postnup & separation", () => marriageMattersCard(L)]);
    }
    rows.push(["journal", "emoji/1f4d6.png", "Relationship Journal", `${x.memories.length} memories · ${phase}`, () => openJournalScreen(L)]);

    const meterBar = (lbl, val) =>
      `<span style="display:inline-block;margin-right:8px"><b>${lbl}:</b> <span style="color:${colOf(val)}">${val}%</span></span>`;

    const html =
      `<div class="sec" data-rext="depth">Relationship Extended · ${esc(phase)}</div>` +
      `<div class="row sm" data-rext="stats"><img src="emoji/1f498.png"><div class="t"><b>Bond Meters</b><span>${meterBar("Trust", x.trust)}${meterBar("Passion", x.passion)}${meterBar("Chem", x.chemistry)}</span></div>${chevHtml()}</div>` +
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

  function installHooks() {
    if (window.__FL_REL_EXT_HOOKED) return;
    window.__FL_REL_EXT_HOOKED = true;

    // 1. Wrap openLover
    const origOpenLover = window.openLover;
    if (typeof origOpenLover === "function") {
      window.openLover = function (idx) {
        const out = origOpenLover.apply(this, arguments);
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

    // 2. Wrap window.LOVE.makeLove & pregnancyOdds
    if (window.LOVE && typeof window.LOVE.makeLove === "function") {
      const origML = window.LOVE.makeLove;
      window.LOVE.makeLove = function (L) {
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
        setTimeout(() => {
          try {
            yearlyTick();
          } catch (e) {
            console.warn("[relationship-ext] yearlyTick", e);
          }
        }, 60);
      });
    }

    window.FL_REL_EXT = {
      version: VERSION,
      extOf,
      makeLove: extendedMakeLove,
      dateNight: dateNightMenu,
      therapy: couplesTherapyCard,
      familyPlanning: familyPlanningCard,
      journal: openJournalScreen,
      tick: yearlyTick,
    };

    console.log(`[relationship-ext] v${VERSION} loaded`);
  }

  function boot() {
    const ready =
      typeof window.openLover === "function" &&
      typeof st() === "object" &&
      st() !== null &&
      typeof jCard === "function" &&
      (window.MARRIAGE || document.readyState === "complete");
    if (!ready) return setTimeout(boot, 80);
    // Defer slightly so marriage.js finishes wrapping openLover first
    setTimeout(installHooks, 120);
  }

  boot();
})();
