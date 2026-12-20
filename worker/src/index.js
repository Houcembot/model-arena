/**
 * Model Arena — Lightweight Analytics & Admin Stats Worker (Cloudflare Workers + D1).
 * Privacy-first: no IPs, no cookies, no emails.
 * Auth for /api/admin/stats: Authorization: Bearer <ADMIN_KEY> (set via `wrangler secret put ADMIN_KEY`).
 */

function utcDay(tsSec) {
  return new Date(tsSec * 1000).toISOString().slice(0, 10);
}

function parseUA(uaRaw) {
  const ua = String(uaRaw || "");
  const low = ua.toLowerCase();
  let device = "desktop";
  if (/bot|crawl|spider|slurp|headless|lighthouse|pingdom|uptime|curl|wget|python-requests/i.test(low)) {
    device = "bot";
  } else if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(low)) {
    device = "tablet";
  } else if (/mobi|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(low)) {
    device = "mobile";
  }

  let os = "Autre";
  if (/windows/i.test(low)) os = "Windows";
  else if (/iphone|ipad|ipod/i.test(low)) os = "iOS";
  else if (/android/i.test(low)) os = "Android";
  else if (/mac os x|macintosh/i.test(low)) os = "macOS";
  else if (/linux/i.test(low)) os = "Linux";

  let browser = "Autre";
  if (/edg\//i.test(low)) browser = "Edge";
  else if (/opr\/|opera/i.test(low)) browser = "Opera";
  else if (/firefox|fxios/i.test(low)) browser = "Firefox";
  else if (/chrome|crios/i.test(low)) browser = "Chrome";
  else if (/safari/i.test(low)) browser = "Safari";

  return { device, os, browser };
}

function parseSource(ref, utm) {
  const cleanUtm = String(utm || "").trim().toLowerCase().slice(0, 48);
  if (cleanUtm) return cleanUtm;
  const r = String(ref || "").trim();
  if (!r) return "direct";
  try {
    const host = new URL(r).hostname.replace(/^www\./, "").toLowerCase();
    if (!host || host === "arena.voxel3ds.com" || host === "localhost" || host === "127.0.0.1") {
      return "direct";
    }
    if (host.includes("linkedin")) return "linkedin";
    if (host.includes("google.")) return "google";
    if (host === "t.co" || host.includes("twitter") || host === "x.com") return "x";
    if (host.includes("facebook") || host === "fb.com" || host === "l.facebook.com") return "facebook";
    if (host.includes("reddit")) return "reddit";
    if (host.includes("github")) return "github";
    if (host.includes("youtube") || host === "youtu.be") return "youtube";
    if (host.includes("tiktok")) return "tiktok";
    if (host.includes("kitchen.voxel3ds.com")) return "ai-kitchen";
    return host.slice(0, 48);
  } catch {
    return "direct";
  }
}

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = String(env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const allowOrigin = allowed.includes(origin) ? origin : allowed[0] || "*";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function jsonResponse(payload, status, request, env) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...corsHeaders(request, env),
    },
  });
}

function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const enc = new TextEncoder();
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  if (ab.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ab.length; i++) diff |= ab[i] ^ bb[i];
  return diff === 0;
}

async function handleVisit(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON" }, 400, request, env);
  }

  const id = String(body.id || "").trim().slice(0, 32);
  const t = String(body.t || "start");
  if (!id || !/^[a-zA-Z0-9_-]{6,32}$/.test(id)) {
    return jsonResponse({ error: "Invalid id" }, 400, request, env);
  }

  const now = Math.floor(Date.now() / 1000);
  const day = utcDay(now);
  const active = Math.max(0, Math.min(3600, Math.round(Number(body.active) || 0)));

  if (t === "start") {
    const country = String(request.cf?.country || "XX").slice(0, 4).toUpperCase();
    const { device, os, browser } = parseUA(request.headers.get("User-Agent"));
    const source = parseSource(body.ref, body.utm);
    const lang = String(body.lang || "").trim().slice(0, 16);
    const path = String(body.path || "/").trim().slice(0, 120) || "/";

    await env.DB.prepare(
      `INSERT INTO visits (id, day, started_at, last_seen, active_sec, country, source, device, os, browser, lang, path)
       VALUES (?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET last_seen = excluded.last_seen`
    )
      .bind(id, day, now, now, country, source, device, os, browser, lang, path)
      .run();
  } else {
    await env.DB.prepare(
      `UPDATE visits SET last_seen = ?, active_sec = MIN(86400, active_sec + ?) WHERE id = ?`
    )
      .bind(now, active, id)
      .run();
  }

  return jsonResponse({ ok: true }, 200, request, env);
}

async function handleEvent(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON" }, 400, request, env);
  }

  const name = String(body.name || "").trim().toLowerCase().slice(0, 40);
  if (!name || !/^[a-z0-9_:-]{2,40}$/.test(name)) {
    return jsonResponse({ error: "Invalid event name" }, 400, request, env);
  }
  const meta = String(body.meta || "").trim().slice(0, 80);
  const now = Math.floor(Date.now() / 1000);
  const day = utcDay(now);

  await env.DB.prepare(
    `INSERT INTO events (day, name, meta, n, last_at)
     VALUES (?, ?, ?, 1, ?)
     ON CONFLICT(day, name, meta) DO UPDATE SET n = n + 1, last_at = excluded.last_at`
  )
    .bind(day, name, meta, now)
    .run();

  return jsonResponse({ ok: true }, 200, request, env);
}

async function handleBug(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON" }, 400, request, env);
  }

  const kind = String(body.kind || "js_error").trim().slice(0, 32);
  const message = String(body.message || "").trim().slice(0, 300);
  if (!message) return jsonResponse({ error: "Missing message" }, 400, request, env);

  const place = String(body.place || "/").trim().slice(0, 120);
  const { device } = parseUA(request.headers.get("User-Agent"));
  const now = Math.floor(Date.now() / 1000);
  const day = utcDay(now);

  await env.DB.prepare(
    `INSERT INTO bugs (day, side, kind, message, place, device, n, first_at, last_at)
     VALUES (?, 'client', ?, ?, ?, ?, 1, ?, ?)
     ON CONFLICT(day, side, kind, message) DO UPDATE SET n = n + 1, last_at = excluded.last_at`
  )
    .bind(day, kind, message, place, device, now, now)
    .run();

  return jsonResponse({ ok: true }, 200, request, env);
}

async function handleStats(request, env) {
  const adminKey = String(env.ADMIN_KEY || "").trim();
  if (!adminKey) {
    return jsonResponse({ error: "ADMIN_KEY secret not configured" }, 503, request, env);
  }
  const auth = request.headers.get("Authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token || !timingSafeEqual(token, adminKey)) {
    return jsonResponse({ error: "Unauthorized" }, 401, request, env);
  }

  const url = new URL(request.url);
  const days = Math.max(1, Math.min(90, parseInt(url.searchParams.get("days") || "7", 10) || 7));
  const now = Math.floor(Date.now() / 1000);
  const since = now - days * 86400;
  const onlineSince = now - 90;

  const [
    onlineRow,
    botsRow,
    totalsRow,
    dailyRes,
    durRes,
    countryRes,
    sourceRes,
    deviceRes,
    osRes,
    browserRes,
    pathRes,
    eventsRes,
    bugsRes,
  ] = await Promise.all([
    env.DB.prepare(`SELECT COUNT(*) AS n FROM visits WHERE last_seen >= ? AND device != 'bot'`).bind(onlineSince).first(),
    env.DB.prepare(`SELECT COUNT(*) AS n FROM visits WHERE started_at >= ? AND device = 'bot'`).bind(since).first(),
    env.DB.prepare(
      `SELECT COUNT(*) AS visits, SUM(active_sec) AS total_sec, AVG(active_sec) AS avg_sec
       FROM visits WHERE started_at >= ? AND device != 'bot'`
    )
      .bind(since)
      .first(),
    env.DB.prepare(
      `SELECT day AS k, COUNT(*) AS n, AVG(active_sec) AS avg_sec
       FROM visits WHERE started_at >= ? AND device != 'bot'
       GROUP BY day ORDER BY day ASC`
    )
      .bind(since)
      .all(),
    env.DB.prepare(
      `SELECT active_sec FROM visits WHERE started_at >= ? AND device != 'bot' ORDER BY active_sec ASC`
    )
      .bind(since)
      .all(),
    env.DB.prepare(
      `SELECT COALESCE(country, 'XX') AS k, COUNT(*) AS n, AVG(active_sec) AS avg_sec
       FROM visits WHERE started_at >= ? AND device != 'bot'
       GROUP BY k ORDER BY n DESC LIMIT 12`
    )
      .bind(since)
      .all(),
    env.DB.prepare(
      `SELECT COALESCE(source, 'direct') AS k, COUNT(*) AS n, AVG(active_sec) AS avg_sec
       FROM visits WHERE started_at >= ? AND device != 'bot'
       GROUP BY k ORDER BY n DESC LIMIT 12`
    )
      .bind(since)
      .all(),
    env.DB.prepare(
      `SELECT COALESCE(device, 'desktop') AS k, COUNT(*) AS n, AVG(active_sec) AS avg_sec
       FROM visits WHERE started_at >= ? AND device != 'bot'
       GROUP BY k ORDER BY n DESC`
    )
      .bind(since)
      .all(),
    env.DB.prepare(
      `SELECT COALESCE(os, 'Autre') AS k, COUNT(*) AS n, AVG(active_sec) AS avg_sec
       FROM visits WHERE started_at >= ? AND device != 'bot'
       GROUP BY k ORDER BY n DESC LIMIT 10`
    )
      .bind(since)
      .all(),
    env.DB.prepare(
      `SELECT COALESCE(browser, 'Autre') AS k, COUNT(*) AS n, AVG(active_sec) AS avg_sec
       FROM visits WHERE started_at >= ? AND device != 'bot'
       GROUP BY k ORDER BY n DESC LIMIT 10`
    )
      .bind(since)
      .all(),
    env.DB.prepare(
      `SELECT COALESCE(path, '/') AS k, COUNT(*) AS n, AVG(active_sec) AS avg_sec
       FROM visits WHERE started_at >= ? AND device != 'bot'
       GROUP BY k ORDER BY n DESC LIMIT 10`
    )
      .bind(since)
      .all(),
    env.DB.prepare(
      `SELECT name AS k, SUM(n) AS n, MAX(last_at) AS last_at
       FROM events WHERE last_at >= ?
       GROUP BY name ORDER BY n DESC LIMIT 15`
    )
      .bind(since)
      .all(),
    env.DB.prepare(
      `SELECT day, kind, message, place, device, n, last_at
       FROM bugs WHERE last_at >= ?
       ORDER BY last_at DESC LIMIT 25`
    )
      .bind(since)
      .all(),
  ]);

  const secs = (durRes.results || []).map((r) => Number(r.active_sec) || 0);
  const medianSec = secs.length ? secs[Math.floor(secs.length / 2)] : 0;
  const buckets = [
    { k: "< 10 s", n: 0 },
    { k: "10–60 s", n: 0 },
    { k: "1–5 min", n: 0 },
    { k: "> 5 min", n: 0 },
  ];
  for (const s of secs) {
    if (s < 10) buckets[0].n++;
    else if (s < 60) buckets[1].n++;
    else if (s < 300) buckets[2].n++;
    else buckets[3].n++;
  }

  return jsonResponse(
    {
      days,
      now,
      online: Number(onlineRow?.n || 0),
      bots: Number(botsRow?.n || 0),
      totals: {
        visits: Number(totalsRow?.visits || 0),
        total_sec: Number(totalsRow?.total_sec || 0),
        avg_sec: totalsRow?.avg_sec != null ? Math.round(Number(totalsRow.avg_sec)) : 0,
        median_sec: medianSec,
      },
      daily: dailyRes.results || [],
      durations: buckets,
      country: countryRes.results || [],
      source: sourceRes.results || [],
      device: deviceRes.results || [],
      os: osRes.results || [],
      browser: browserRes.results || [],
      path: pathRes.results || [],
      events: eventsRes.results || [],
      bugs: bugsRes.results || [],
    },
    200,
    request,
    env
  );
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    }
    const path = new URL(request.url).pathname;
    try {
      if (request.method === "GET" && path === "/api/health") {
        return jsonResponse({ ok: true }, 200, request, env);
      }
      if (request.method === "POST" && path === "/api/visit") {
        return await handleVisit(request, env);
      }
      if (request.method === "POST" && path === "/api/event") {
        return await handleEvent(request, env);
      }
      if (request.method === "POST" && path === "/api/bug") {
        return await handleBug(request, env);
      }
      if (request.method === "GET" && path === "/api/admin/stats") {
        return await handleStats(request, env);
      }
      return jsonResponse({ error: "Not found" }, 404, request, env);
    } catch (err) {
      return jsonResponse({ error: String(err?.message || err).slice(0, 200) }, 500, request, env);
    }
  },
};
