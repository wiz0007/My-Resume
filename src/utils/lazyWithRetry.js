import { lazy } from "react";

const RELOAD_COOLDOWN_MS = 15_000;
const RELOAD_STORAGE_KEY = "lazy_chunk_reload_at";

const getReloadKey = () => {
  if (typeof window === "undefined") return RELOAD_STORAGE_KEY;
  return `${RELOAD_STORAGE_KEY}:${window.location.pathname}`;
};

const clearReloadMarker = () => {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(getReloadKey());
  } catch {
    // Ignore storage access errors in restricted browsing contexts
  }
};

const tryHardReloadOnce = () => {
  if (typeof window === "undefined") return false;
  try {
    const key = getReloadKey();
    const lastReloadAt = Number(window.sessionStorage.getItem(key) || 0);
    const now = Date.now();
    if (!lastReloadAt || now - lastReloadAt > RELOAD_COOLDOWN_MS) {
      window.sessionStorage.setItem(key, String(now));
      window.location.reload();
      return true;
    }
    window.sessionStorage.removeItem(key);
  } catch {
    // Fall through to reject if sessionStorage or reload is unavailable
  }
  return false;
};

/**
 * Robust lazy loader that retries failed dynamic imports before falling back
 * to a single clean page reload for stale chunk-hash invalidations.
 */
export const lazyWithRetry = (importFn, retries = 2, interval = 150) =>
  lazy(
    () =>
      new Promise((resolve, reject) => {
        const attempt = (remaining, delay) => {
          importFn()
            .then((mod) => {
              clearReloadMarker();
              resolve(mod);
            })
            .catch((error) => {
              if (remaining > 0) {
                setTimeout(() => attempt(remaining - 1, delay * 2), delay);
                return;
              }

              if (tryHardReloadOnce()) {
                // Fallback rejection if navigation/reload does not immediately unload the page
                setTimeout(() => reject(error), 2000);
                return;
              }

              reject(error);
            });
        };
        attempt(retries, interval);
      })
  );

export default lazyWithRetry;
