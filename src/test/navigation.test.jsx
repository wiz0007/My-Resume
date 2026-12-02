import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import SiteLayout from "../layout/SiteLayout";
import { lazyWithRetry } from "../utils/lazyWithRetry";
import {
  getPrefetchHandlers,
  prefetchRoute,
  scheduleIdlePrefetch,
} from "../routes/prefetchRoutes";

describe("Navigation, Lazy Retry & Prefetch Resilience", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.history.pushState({}, "", "/");
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("shows RouteFallback immediately instead of stalling on Home when navigating to a pending lazy route", async () => {
    let resolveContact;
    const LazyContact = lazyWithRetry(
      () =>
        new Promise((resolve) => {
          resolveContact = resolve;
        })
    );

    const HomeStub = () => (
      <main>
        <h1>Home Stub</h1>
        <Link to="/contact">Go Contact</Link>
      </main>
    );

    render(
      <BrowserRouter useTransitions={false}>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route path="/" element={<HomeStub />} />
            <Route path="/contact" element={<LazyContact />} />
          </Route>
        </Routes>
      </BrowserRouter>
    );

    expect(screen.getByText("Home Stub")).toBeTruthy();

    fireEvent.click(screen.getByRole("link", { name: "Go Contact" }));

    expect(window.location.pathname).toBe("/contact");
    await waitFor(() => {
      expect(screen.getByText("Loading section")).toBeTruthy();
      expect(screen.getByText("Home Stub").closest("main").style.display).toBe("none");
    });

    await act(async () => {
      resolveContact({ default: () => <h1>Contact Loaded</h1> });
    });

    await waitFor(() => {
      expect(screen.getByText("Contact Loaded")).toBeTruthy();
      expect(screen.queryByText("Home Stub")).toBeNull();
    });
  });

  it("recovers ErrorBoundary automatically when navigating to another route", async () => {
    const BrokenPage = () => {
      throw new Error("Chunk failure");
    };
    const SafePage = () => <h1>Recovered Home</h1>;

    window.history.pushState({}, "", "/contact");

    vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <BrowserRouter useTransitions={false}>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route path="/" element={<SafePage />} />
            <Route path="/contact" element={<BrokenPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    );

    expect(screen.getByText("Unable to load page content")).toBeTruthy();

    fireEvent.click(screen.getAllByRole("link", { name: "Home" })[0]);

    await waitFor(() => {
      expect(screen.getByText("Recovered Home")).toBeTruthy();
    });
  });

  it("retries transient import failures and clears any stale reload marker on success", async () => {
    window.sessionStorage.setItem("lazy_chunk_reload_at:/", String(Date.now() - 1000));

    let calls = 0;
    const RetryPage = lazyWithRetry(() => {
      calls += 1;
      if (calls < 2) return Promise.reject(new Error("Temporary network error"));
      return Promise.resolve({ default: () => <h1>Loaded After Retry</h1> });
    }, 2, 10);

    render(
      <BrowserRouter useTransitions={false}>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route path="/" element={<RetryPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Loaded After Retry")).toBeTruthy();
    });
    expect(calls).toBe(2);
    expect(window.sessionStorage.getItem("lazy_chunk_reload_at:/")).toBeNull();
  });

  it("triggers immediate prefetch handlers safely and skips idle prefetch on saveData", async () => {
    const handlers = getPrefetchHandlers("/projects#skillsphere");
    expect(typeof handlers.onMouseEnter).toBe("function");
    expect(typeof handlers.onFocus).toBe("function");
    expect(typeof handlers.onPointerDown).toBe("function");

    await expect(prefetchRoute("/unknown-route", { immediate: true })).resolves.toBeUndefined();

    Object.defineProperty(navigator, "connection", {
      configurable: true,
      value: { saveData: true, effectiveType: "4g" },
    });
    expect(scheduleIdlePrefetch()).toBeUndefined();
    delete navigator.connection;
  });
});
