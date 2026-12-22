/* JuanKebab Modpack Auto-Updater Loader v1.0.0
 * Install ONCE in NaBlooLife (Mod Workshop -> From a File / Paste Code / From a URL).
 * Checks manifest.json on GitHub on startup, caches juankebab-modpack.js in IndexedDB,
 * auto-updates whenever a new commit is pushed, and works 100% offline from cache.
 *
 * Repo: https://github.com/rafitojuan/nabloolife-mod-collection
 */
(() => {
  "use strict";
  if (window.__JK_LOADER_ACTIVE) return;
  window.__JK_LOADER_ACTIVE = true;

  const LOADER_VERSION = "1.0.1";
  const DEFAULT_MANIFEST =
    "https://raw.githubusercontent.com/rafitojuan/nabloolife-mod-collection/main/manifest.json";
  const DEFAULT_BUNDLE =
    "https://raw.githubusercontent.com/rafitojuan/nabloolife-mod-collection/main/juankebab-modpack.js";
  const MANIFEST_URL = window.__JK_MANIFEST_URL || DEFAULT_MANIFEST;
  const DB_NAME = "jk-modpack-cache";
  const STORE_NAME = "bundle";
  const CACHE_KEY = "latest";
  const MANIFEST_TIMEOUT_MS = 2800;

  const loaderState = {
    loaderVersion: LOADER_VERSION,
    version: null,
    sha256: null,
    source: "init", // "network" | "cache" | "offline-cache" | "error"
    updatedAt: null,
    lastCheck: null,
    lastError: null,
  };

  // ------------------------------------------------------------------ Zero-radius status pill
  let pillEl = null;
  function showPill(text, isErr) {
    try {
      if (!document.body) return;
      if (!pillEl) {
        pillEl = document.createElement("div");
        pillEl.id = "jkLoaderPill";
        pillEl.style.cssText =
          "position:fixed;left:calc(10px + env(safe-area-inset-left, 0px));bottom:calc(10px + env(safe-area-inset-bottom, 0px));z-index:2147483600;padding:6px 10px;" +
          "background:#0c0e11;color:#eef1f6;border:1px solid #3c4556;border-radius:0;" +
          "font:700 10.5px/1.2 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;" +
          "letter-spacing:0.06em;text-transform:uppercase;box-shadow:2px 2px 0 #000;pointer-events:none;";
        document.body.appendChild(pillEl);
      }
      pillEl.style.borderColor = isErr ? "#dc2626" : "#3c4556";
      pillEl.style.color = isErr ? "#f87171" : "#eef1f6";
      pillEl.textContent = text;
    } catch {
      // ignore
    }
  }
  function hidePill(delayMs) {
    if (!pillEl) return;
    const remove = () => {
      try {
        if (pillEl) {
          pillEl.remove();
          pillEl = null;
        }
      } catch {
        // ignore
      }
    };
    if (delayMs > 0) setTimeout(remove, delayMs);
    else remove();
  }

  // ------------------------------------------------------------------ IndexedDB storage
  let dbPromise = null;
  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") return reject(new Error("IndexedDB unavailable"));
      let settled = false;
      const done = (ok, val) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        ok ? resolve(val) : reject(val);
      };
      const timer = setTimeout(() => {
        dbPromise = null;
        done(false, new Error("IndexedDB open timeout"));
      }, 2000);
      try {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
        };
        req.onsuccess = () => done(true, req.result);
        req.onerror = () => {
          dbPromise = null;
          done(false, req.error || new Error("IndexedDB error"));
        };
        req.onblocked = () => {
          dbPromise = null;
          done(false, new Error("IndexedDB blocked"));
        };
      } catch (e) {
        dbPromise = null;
        done(false, e);
      }
    });
    return dbPromise;
  }
  async function readCache() {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).get(CACHE_KEY);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return null;
    }
  }
  async function writeCache(record) {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).put(record, CACHE_KEY);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    } catch (e) {
      console.warn("[jk-loader] cache write failed", e);
      return false;
    }
  }
  async function clearCache() {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(CACHE_KEY);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  // ------------------------------------------------------------------ Network helpers
  function withBust(url, ver) {
    const sep = url.includes("?") ? "&" : "?";
    return `${url}${sep}v=${encodeURIComponent(ver || "0")}&t=${Date.now()}`;
  }
  async function fetchWithTimeout(url, timeoutMs) {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl && timeoutMs ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, {
        cache: "no-store",
        signal: ctrl ? ctrl.signal : undefined,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
  async function fetchManifest(timeoutMs) {
    const res = await fetchWithTimeout(withBust(MANIFEST_URL, "m"), timeoutMs);
    const data = await res.json();
    if (!data || typeof data !== "object" || !data.version) {
      throw new Error("Invalid manifest.json");
    }
    return {
      version: String(data.version),
      sha256: data.sha256 ? String(data.sha256) : "",
      url: data.url && /^https?:\/\//i.test(data.url) ? String(data.url) : DEFAULT_BUNDLE,
      updatedAt: data.updatedAt || null,
    };
  }
  async function downloadBundle(manifest) {
    const res = await fetchWithTimeout(withBust(manifest.url, manifest.version), 90000);
    const code = await res.text();
    if (!code || code.length < 10000 || !code.includes("__juanKebabModpackLoaded")) {
      throw new Error("Downloaded file failed modpack sanity check");
    }
    return code;
  }

  // ------------------------------------------------------------------ Injection
  let injected = false;
  function injectCode(code, version, source) {
    if (injected) return true;
    injected = true;
    loaderState.version = version || loaderState.version;
    loaderState.source = source;
    const s = document.createElement("script");
    s.id = "jkModpackInjected";
    s.textContent = code;
    (document.head || document.documentElement).appendChild(s);
    console.log(`[jk-loader] loaded JuanKebab Modpack v${version || "?"} (${source})`);
    return true;
  }

  // ------------------------------------------------------------------ Update check API
  async function checkUpdate(manual) {
    loaderState.lastCheck = new Date().toISOString();
    const cached = await readCache();
    let manifest;
    try {
      manifest = await fetchManifest(manual ? 10000 : MANIFEST_TIMEOUT_MS);
    } catch (e) {
      loaderState.lastError = String(e && e.message ? e.message : e);
      return { upToDate: false, updated: false, offline: true, error: "OFFLINE / TIMEOUT" };
    }
    const same =
      cached &&
      cached.code &&
      cached.version === manifest.version &&
      (!manifest.sha256 || cached.sha256 === manifest.sha256);
    if (same) {
      loaderState.lastError = null;
      return { upToDate: true, updated: false, version: manifest.version, manifest, cached };
    }
    if (manual) showPill(`JK UPDATING TO v${manifest.version}...`, false);
    const code = await downloadBundle(manifest);
    const rec = {
      version: manifest.version,
      sha256: manifest.sha256,
      updatedAt: manifest.updatedAt,
      savedAt: Date.now(),
      code,
    };
    await writeCache(rec);
    loaderState.sha256 = manifest.sha256;
    loaderState.updatedAt = manifest.updatedAt;
    loaderState.lastError = null;
    if (manual) {
      showPill(`JK UPDATED TO v${manifest.version} — RELOAD`, false);
      hidePill(3500);
    }
    return { upToDate: false, updated: true, version: manifest.version, manifest, record: rec };
  }

  // ------------------------------------------------------------------ Boot sequence
  async function boot() {
    const cached = await readCache();
    let manifest = null;

    // Step 1: Quick manifest check (2.8s timeout so startup never stalls)
    try {
      manifest = await fetchManifest(MANIFEST_TIMEOUT_MS);
      loaderState.lastCheck = new Date().toISOString();
    } catch (e) {
      loaderState.lastError = String(e && e.message ? e.message : e);
    }

    // Step 2: Offline or timeout -> boot immediately from IndexedDB cache
    if (!manifest) {
      if (cached && cached.code) {
        loaderState.sha256 = cached.sha256 || null;
        loaderState.updatedAt = cached.updatedAt || null;
        injectCode(cached.code, cached.version, "offline-cache");
        return;
      }
      loaderState.source = "error";
      showPill("JK LOADER: OFFLINE — CONNECT ONCE TO INSTALL", true);
      hidePill(6000);
      return;
    }

    // Step 3: Cache matches latest GitHub manifest -> instant boot (0 KB download)
    const upToDate =
      cached &&
      cached.code &&
      cached.version === manifest.version &&
      (!manifest.sha256 || cached.sha256 === manifest.sha256);
    if (upToDate) {
      loaderState.sha256 = cached.sha256 || null;
      loaderState.updatedAt = cached.updatedAt || null;
      injectCode(cached.code, cached.version, "cache");
      return;
    }

    // Step 4: New version or first install -> download latest & inject immediately!
    try {
      showPill(
        cached && cached.version
          ? `JK UPDATING v${cached.version} -> v${manifest.version}...`
          : `JK DOWNLOADING MODPACK v${manifest.version}...`,
        false,
      );
      const code = await downloadBundle(manifest);
      const rec = {
        version: manifest.version,
        sha256: manifest.sha256,
        updatedAt: manifest.updatedAt,
        savedAt: Date.now(),
        code,
      };
      await writeCache(rec);
      loaderState.sha256 = manifest.sha256;
      loaderState.updatedAt = manifest.updatedAt;
      loaderState.lastError = null;
      injectCode(code, manifest.version, "network");
      showPill(`JK MODPACK v${manifest.version} READY`, false);
      hidePill(2200);
    } catch (e) {
      loaderState.lastError = String(e && e.message ? e.message : e);
      console.warn("[jk-loader] update download failed, falling back to cache", e);
      if (cached && cached.code) {
        loaderState.sha256 = cached.sha256 || null;
        injectCode(cached.code, cached.version, "cache-fallback");
        showPill(`JK UPDATE FAILED — USING CACHED v${cached.version}`, true);
        hidePill(3500);
      } else {
        loaderState.source = "error";
        showPill("JK DOWNLOAD FAILED — CHECK INTERNET", true);
        hidePill(5000);
      }
    }
  }

  window.JK_LOADER = {
    version: LOADER_VERSION,
    state: loaderState,
    checkUpdate,
    clearCache,
    readCache,
  };

  const start = () => {
    boot().catch((e) => console.error("[jk-loader] fatal", e));
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
