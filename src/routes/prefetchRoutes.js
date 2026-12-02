export const routePrefetchers = {
  "/": () => import("../HomePage/HomePage"),
  "/projects": () => import("../pages/ProjectsPage"),
  "/process": () => import("../pages/ProcessPage"),
  "/skills": () => import("../pages/SkillsPage"),
  "/profile": () => import("../pages/ProfilePage"),
  "/contact": () => import("../pages/ContactPage"),
};

const warmedRoutes = new Set();

const normalizeRoutePath = (path) => {
  if (typeof path !== "string") return "";
  return path.split(/[?#]/)[0] || "/";
};

const canIdlePrefetch = () => {
  if (typeof navigator === "undefined") return false;
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (!connection) return true;
  if (connection.saveData) return false;
  return connection.effectiveType !== "slow-2g" && connection.effectiveType !== "2g";
};

export const prefetchRoute = (path, { immediate = false } = {}) => {
  const normalized = normalizeRoutePath(path);
  if (typeof window === "undefined" || warmedRoutes.has(normalized)) return Promise.resolve();
  const prefetcher = routePrefetchers[normalized];
  if (!prefetcher) return Promise.resolve();

  warmedRoutes.add(normalized);
  const run = () =>
    prefetcher().catch(() => {
      warmedRoutes.delete(normalized);
    });

  if (immediate) {
    return run();
  }

  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(() => {
      run();
    }, { timeout: 1400 });
    return Promise.resolve();
  }

  window.setTimeout(run, 120);
  return Promise.resolve();
};

export const getPrefetchHandlers = (path) => {
  const warm = () => {
    prefetchRoute(path, { immediate: true });
  };

  return {
    onMouseEnter: warm,
    onFocus: warm,
    onPointerDown: warm,
  };
};

export const scheduleIdlePrefetch = () => {
  if (typeof window === "undefined" || !canIdlePrefetch()) return undefined;

  let cancelled = false;
  let idleId = null;
  let timerId = null;

  const currentPath = normalizeRoutePath(window.location.pathname);
  const routesToWarm = Object.keys(routePrefetchers).filter((route) => route !== currentPath);

  const warmSequentially = async () => {
    for (const route of routesToWarm) {
      if (cancelled) return;
      await prefetchRoute(route, { immediate: true });
    }
  };

  if ("requestIdleCallback" in window) {
    idleId = window.requestIdleCallback(() => {
      if (!cancelled) warmSequentially();
    }, { timeout: 2000 });
  } else {
    timerId = window.setTimeout(() => {
      if (!cancelled) warmSequentially();
    }, 600);
  }

  return () => {
    cancelled = true;
    if (idleId !== null && "cancelIdleCallback" in window) {
      window.cancelIdleCallback(idleId);
    }
    if (timerId !== null) {
      window.clearTimeout(timerId);
    }
  };
};
