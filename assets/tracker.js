/* Model Arena — Lightweight privacy-first tracker (no cookies, no IPs). */
(function () {
  "use strict";
  if (location.pathname.startsWith("/admin")) return;

  const DEFAULT_API = "https://arena-stats.houcemben.workers.dev";
  const apiBase = (
    window.ARENA_STATS_API ||
    (function () {
      try {
        return localStorage.getItem("arena_stats_api");
      } catch {
        return "";
      }
    })() ||
    DEFAULT_API
  ).replace(/\/+$/, "");

  if (!apiBase) return;

  let visitId = "";
  try {
    visitId = sessionStorage.getItem("arena_visit") || "";
    if (!visitId) {
      const a = new Uint8Array(10);
      crypto.getRandomValues(a);
      visitId = "v_" + Array.from(a, (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 16);
      sessionStorage.setItem("arena_visit", visitId);
    }
  } catch {
    return;
  }

  function post(endpoint, payload, useBeacon) {
    const url = apiBase + endpoint;
    const data = JSON.stringify(payload);
    try {
      if (useBeacon && navigator.sendBeacon) {
        navigator.sendBeacon(url, new Blob([data], { type: "application/json" }));
        return;
      }
      fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: data,
        keepalive: true,
        mode: "cors",
      }).catch(function () {});
    } catch {}
  }

  // Visit start
  try {
    if (!sessionStorage.getItem("arena_visit_started")) {
      sessionStorage.setItem("arena_visit_started", "1");
      const utm = new URLSearchParams(location.search).get("utm_source") || "";
      post("/api/visit", {
        id: visitId,
        t: "start",
        ref: document.referrer || "",
        utm: utm,
        path: location.pathname || "/",
        lang: navigator.language || "",
      });
    }
  } catch {}

  // Active time heartbeat (every 30s while visible)
  let visibleSince = document.visibilityState === "visible" ? Date.now() : 0;
  function flush(type, useBeacon) {
    const now = Date.now();
    const active = visibleSince ? Math.round((now - visibleSince) / 1000) : 0;
    visibleSince = document.visibilityState === "visible" ? now : 0;
    post("/api/visit", { id: visitId, t: type, active: active }, useBeacon);
  }

  window.setInterval(function () {
    if (document.visibilityState === "visible") flush("ping", false);
  }, 30000);

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") flush("end", true);
    else visibleSince = Date.now();
  });

  // Event helper + automatic tracking for AI Kitchen CTA links
  window.arenaTrackEvent = function (name, meta) {
    post("/api/event", { name: name, meta: meta || "" }, false);
  };

  document.addEventListener("click", function (e) {
    const a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (href.includes("kitchen.voxel3ds.com")) {
      post("/api/event", { name: "kitchen_click", meta: a.className || "link" }, true);
    }
  });

  // JS errors (max 5 unique per page)
  const sentBugs = new Set();
  function reportBug(kind, message) {
    const m = String(message || "").slice(0, 300);
    if (!m || sentBugs.has(m) || sentBugs.size >= 5) return;
    sentBugs.add(m);
    post("/api/bug", { kind: kind, message: m, place: location.pathname || "/" }, false);
  }

  window.addEventListener("error", function (e) {
    if (!e.message || /ResizeObserver loop/.test(e.message)) return;
    const at = e.filename ? " (" + e.filename.split("/").pop() + ":" + e.lineno + ")" : "";
    reportBug("js_error", e.message + at);
  });

  window.addEventListener("unhandledrejection", function (e) {
    const r = e.reason;
    reportBug("promise", typeof r === "string" ? r : (r && r.message) || "unhandled rejection");
  });
})();
