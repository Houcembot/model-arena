/* Model Arena — v1-local Table Simplicity + v2 Engine (Live OpenRouter, Ollama, Demo, BYOK, Blind Quiz, Medals/Trophies) */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const DEMO = window.DEMO_DATA || { models: [], prompts: { fr: [], en: [] }, quizPacks: [] };

  const DEFAULT_CATALOG = [
    { id: "nvidia/nemotron-3-super-120b-a12b:free", name: "Nemotron 3 Super 120B", pin: 0, pout: 0, tier: "free" },
    { id: "meta-llama/llama-3.3-70b-instruct:free", name: "Llama 3.3 70B", pin: 0, pout: 0, tier: "free" },
    { id: "google/gemma-3-27b-it:free", name: "Gemma 3 27B", pin: 0, pout: 0, tier: "free" },
    { id: "mistralai/mistral-small-3.1-24b-instruct:free", name: "Mistral Small 3.1 24B", pin: 0, pout: 0, tier: "free" },
    { id: "qwen/qwen3-32b:free", name: "Qwen 3 32B", pin: 0, pout: 0, tier: "free" },
    { id: "deepseek/deepseek-chat-v3-0324", name: "DeepSeek V3", pin: 0.27, pout: 1.1, tier: "budget" },
    { id: "google/gemini-2.5-flash", name: "Gemini 2.5 Flash", pin: 0.15, pout: 0.6, tier: "budget" },
    { id: "openai/gpt-4o-mini", name: "GPT-4o Mini", pin: 0.15, pout: 0.6, tier: "budget" },
    { id: "anthropic/claude-3.5-haiku", name: "Claude 3.5 Haiku", pin: 0.8, pout: 4.0, tier: "budget" },
    { id: "openai/gpt-4.1", name: "GPT-4.1", pin: 2.0, pout: 8.0, tier: "flagship" },
    { id: "anthropic/claude-sonnet-4", name: "Claude Sonnet 4", pin: 3.0, pout: 15.0, tier: "flagship" },
    { id: "google/gemini-2.5-pro", name: "Gemini 2.5 Pro", pin: 1.25, pout: 10.0, tier: "flagship" },
  ];

  const RANDOM_QS = {
    fr: [
      "Explique la différence entre latence et débit réseau en 3 phrases.",
      "Écris une fonction Python qui déduplique une liste en gardant l'ordre, et donne sa complexité.",
      "Quel est le résultat de 17 × 23 ? Réponds uniquement par le nombre.",
      "Écris un email professionnel de 3 phrases pour reporter une réunion client à vendredi 10h.",
      "Compare REST et GraphQL en 3 points clés.",
      "Détecte et corrige le bug : for i in range(len(lst)): print(lst[i+1])",
      "Explique le théorème de Pythagore à un enfant de 10 ans en 3 phrases.",
    ],
    en: [
      "Explain the difference between network latency and throughput in 3 sentences.",
      "Write a Python function to deduplicate a list while preserving order, and state its complexity.",
      "What is 17 × 23? Reply with the number only.",
      "Write a polite 3-sentence email rescheduling tomorrow's client review to Friday at 10:00.",
      "Compare REST and GraphQL in 3 key bullet points.",
      "Spot and fix the bug: for i in range(len(lst)): print(lst[i+1])",
    ],
  };

  const state = {
    lang: localStorage.getItem("arena_lang") || "fr",
    mode: "open", // "open" | "quiz"
    apiKey: localStorage.getItem("openrouter_api_key") || "",
    hasServerKey: false,
    ollamaModels: [],
    catalog: [...DEFAULT_CATALOG],
    lineup: DEFAULT_CATALOG.slice(0, 5).map((m) => ({ id: m.id, paused: false })),
    results: {}, // modelId -> { status, text, sec, cost, tokens, error, voted, expanded, aliasLetter }
    blind: false,
    revealed: false,
    running: false,
    filter: "all",
    quiz: null, // { pack, round, votes: {}, stats: {} }
  };

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function pixelTrophySvg(num, fill, baseFill, glow) {
    return `<span class="cup-wrap" style="filter:drop-shadow(0 0 8px ${glow});">
      <svg width="52" height="52" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" style="image-rendering:pixelated;" aria-hidden="true">
        <rect x="4" y="1" width="8" height="2" fill="${fill}"/>
        <rect x="2" y="2" width="2" height="5" fill="${fill}"/>
        <rect x="12" y="2" width="2" height="5" fill="${fill}"/>
        <rect x="4" y="3" width="8" height="6" fill="${fill}"/>
        <rect x="5" y="3" width="2" height="2" fill="#ffffff" fill-opacity="0.35"/>
        <rect x="6" y="9" width="4" height="2" fill="${fill}"/>
        <rect x="7" y="11" width="2" height="2" fill="${fill}"/>
        <rect x="4" y="13" width="8" height="2" fill="${baseFill}"/>
        <rect x="3" y="15" width="10" height="1" fill="#000000" fill-opacity="0.55"/>
      </svg>
      <span class="cup-num">${num}</span>
    </span>`;
  }

  function playBling() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const now = ctx.currentTime;
      [987.77, 1318.51].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.001, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.22, now + i * 0.08 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.3);
      });
      setTimeout(() => ctx.close().catch(() => {}), 500);
    } catch {}
  }

  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(t._tm);
    t._tm = setTimeout(() => { t.hidden = true; }, 2600);
  }

  function getModel(id) {
    return state.catalog.find((m) => m.id === id) || { id, name: id.split("/").pop(), pin: 0, pout: 0, tier: "free" };
  }

  function formatPrice(m) {
    if (m.tier === "local" || m.id.startsWith("ollama/")) return "local";
    if (!m.pin && !m.pout) return state.lang === "fr" ? "gratuit" : "free";
    return `$${Number(m.pin).toFixed(2)} / $${Number(m.pout).toFixed(2)}`;
  }

  function formatCost(cost, isFree) {
    if (cost == null) return "—";
    if (isFree || cost === 0) return "$0";
    return cost < 0.01 ? `$${cost.toFixed(6)}` : `$${cost.toFixed(4)}`;
  }

  function renderMarkdown(raw) {
    let h = esc(raw || "");
    h = h.replace(/```(\w*)\n([\s\S]*?)```/g, "<pre><code>$2</code></pre>");
    h = h.replace(/`([^`]+)`/g, "<code>$1</code>");
    h = h.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    h = h.replace(/\n/g, "<br>");
    return h;
  }

  function isBlindActive() {
    return (state.mode === "quiz" && state.quiz && !state.revealed) || (state.mode === "open" && state.blind && !state.revealed);
  }

  function updateKeyUI() {
    const btn = $("keyToggleBtn");
    const lbl = $("keyStatusLabel");
    const live = Boolean(state.apiKey || state.hasServerKey);
    btn.classList.toggle("key-live", live);
    btn.classList.toggle("key-demo", !live);
    lbl.textContent = live
      ? (state.apiKey ? "OpenRouter Live" : "Local Key")
      : (state.lang === "fr" ? "Mode Démo" : "Demo Mode");
    $("serverKeyNote").hidden = !state.hasServerKey;
  }

  function setStatus(msg) {
    $("statusLine").textContent = msg;
  }

  /* ---- Render 6-column v1-local Table with Real-Time FLIP Reordering ---- */
  function renderTable() {
    const grid = $("arenaGrid");
    // 1. FLIP: record current vertical positions before reordering
    const prevTops = new Map();
    grid.querySelectorAll(".row[data-mid]").forEach((el) => {
      prevTops.set(el.dataset.mid, el.getBoundingClientRect().top);
    });

    grid.innerHTML = "";
    const blind = isBlindActive();

    // Compute rankings & trophies for completed results
    const doneIds = state.lineup
      .map((e) => e.id)
      .filter((id) => state.results[id] && state.results[id].status === "done");
    const bySpeed = [...doneIds].sort((a, b) => (state.results[a].sec ?? 999) - (state.results[b].sec ?? 999));
    const fastestId = bySpeed[0] || null;
    const cheapestId = doneIds.length
      ? [...doneIds].sort((a, b) => (state.results[a].cost ?? 999) - (state.results[b].cost ?? 999))[0]
      : null;

    // Sort lineup display order in real time: finished (by speed) -> pending -> idle/paused
    const hasAnyResult = Object.keys(state.results).length > 0;
    const orderedEntries = state.lineup.map((entry, idx) => ({ entry, idx }));
    if (hasAnyResult) {
      orderedEntries.sort((a, b) => {
        const ra = state.results[a.entry.id];
        const rb = state.results[b.entry.id];
        const sa = ra ? (ra.status === "done" ? 0 : ra.status === "pending" ? 1 : 2) : 3;
        const sb = rb ? (rb.status === "done" ? 0 : rb.status === "pending" ? 1 : 2) : 3;
        if (sa !== sb) return sa - sb;
        if (sa === 0) return (ra.sec ?? 999) - (rb.sec ?? 999);
        return a.idx - b.idx;
      });
    }

    orderedEntries.forEach(({ entry, idx }) => {
      const m = getModel(entry.id);
      const r = state.results[entry.id];
      const rankIdx = r && r.status === "done" ? bySpeed.indexOf(entry.id) + 1 : 0;

      const row = document.createElement("div");
      row.dataset.mid = entry.id;
      row.className =
        "row" +
        (entry.paused ? " paused" : "") +
        (rankIdx === 1 ? " rank-1" : "") +
        (r && r.voted ? " voted" : "");

      // 1. Rank (bigger trophy + mini LED progress bar)
      const rankCell = document.createElement("div");
      rankCell.className = "rank";
      let badgeHtml = "—";
      if (rankIdx === 1) badgeHtml = `<span class="rank-badge r1">${pixelTrophySvg(1, "#ffcc00", "#00f0ff", "rgba(255,204,0,0.5)")}</span>`;
      else if (rankIdx === 2) badgeHtml = `<span class="rank-badge r2">${pixelTrophySvg(2, "#cbd5e1", "#94a3b8", "rgba(203,213,225,0.35)")}</span>`;
      else if (rankIdx === 3) badgeHtml = `<span class="rank-badge r3">${pixelTrophySvg(3, "#e07b24", "#b45309", "rgba(224,123,36,0.35)")}</span>`;
      else if (rankIdx > 3) badgeHtml = `<span class="rank-badge ro">#${rankIdx}</span>`;
      else if (r && r.status === "pending") badgeHtml = `<span class="rank-badge ro"><span class="cup">⏳</span></span>`;

      let ledHtml = "";
      if (r && (r.status === "pending" || r.status === "done")) {
        const isPending = r.status === "pending";
        const segs = Array.from({ length: 8 }, (_, i) => {
          if (isPending) return `<span class="mini-led-seg"></span>`;
          const cls = i < 3 ? "lit-low" : i < 6 ? "lit-mid" : "lit-high";
          return `<span class="mini-led-seg ${cls}"></span>`;
        }).join("");
        ledHtml = `<div class="mini-led-track ${isPending ? "is-active" : ""}" aria-hidden="true">${segs}</div>`;
      }
      rankCell.innerHTML = `${badgeHtml}${ledHtml}`;

      // 2. Model selector (▶ + <select> + ✕)
      const mh = document.createElement("div");
      mh.className = "mh";
      const mtop = document.createElement("div");
      mtop.className = "mtop";

      const tog = document.createElement("button");
      tog.type = "button";
      tog.className = "tog " + (entry.paused ? "off" : "on");
      tog.textContent = entry.paused ? "⏸" : "▶";
      tog.title = entry.paused ? "Activer" : "Mettre en pause";
      tog.addEventListener("click", () => {
        entry.paused = !entry.paused;
        renderTable();
      });

      const sel = document.createElement("select");
      sel.className = "sel";
      if (blind) {
        const opt = document.createElement("option");
        opt.textContent = `Contender ${String.fromCharCode(65 + idx)}`;
        sel.appendChild(opt);
        sel.disabled = true;
      } else {
        state.catalog.slice(0, 80).forEach((cm) => {
          const opt = document.createElement("option");
          opt.value = cm.id;
          opt.textContent = `${cm.name} — ${formatPrice(cm)}`;
          if (cm.id === entry.id) opt.selected = true;
          sel.appendChild(opt);
        });
        if (!state.catalog.slice(0, 80).some((cm) => cm.id === entry.id)) {
          const opt = document.createElement("option");
          opt.value = entry.id;
          opt.textContent = `${m.name} — ${formatPrice(m)}`;
          opt.selected = true;
          sel.prepend(opt);
        }
        sel.addEventListener("change", () => {
          entry.id = sel.value;
          delete state.results[entry.id];
          renderTable();
        });
      }

      const rm = document.createElement("button");
      rm.type = "button";
      rm.className = "rm";
      rm.textContent = "✕";
      rm.title = "Supprimer cette ligne";
      rm.disabled = state.lineup.length <= 1;
      rm.addEventListener("click", () => {
        if (state.lineup.length <= 1) return;
        state.lineup.splice(idx, 1);
        renderTable();
      });

      mtop.append(tog, sel, rm);
      const mid = document.createElement("div");
      mid.className = "mid";
      mid.textContent = blind ? "Identité masquée" : entry.id;
      mh.append(mtop, mid);

      // 3. Price /1M
      const priceCell = document.createElement("div");
      priceCell.className = "price";
      priceCell.textContent = blind ? "—" : formatPrice(m);

      // 4. Cost
      const costCell = document.createElement("div");
      const isFree = m.tier === "free" || m.tier === "local" || entry.id.startsWith("ollama/");
      costCell.className = "cost" + (isFree || (r && r.cost === 0) ? " zero" : "");
      costCell.textContent = r && r.status === "done" && !blind ? formatCost(r.cost, isFree) : "—";

      // 5. Speed
      const tmCell = document.createElement("div");
      tmCell.className = "tm";
      if (r && r.status === "pending") {
        tmCell.innerHTML = `…<span class="vu-meter active"><span class="vu-bar"></span><span class="vu-bar"></span><span class="vu-bar"></span></span>`;
      } else {
        tmCell.textContent = r && r.sec != null ? `${r.sec.toFixed(2)}s` : "—";
      }

      // 6. Response + Trophies + Vote
      const respCol = document.createElement("div");
      respCol.className = "resp-col";

      const resp = document.createElement("div");
      if (!r) {
        resp.className = "resp pending";
        resp.textContent = state.lang === "fr" ? "Tape une question pour lancer." : "Type a question to launch.";
      } else if (r.status === "pending") {
        resp.className = "resp pending";
        resp.innerHTML = `${state.lang === "fr" ? "Réflexion en cours" : "Thinking"}<span class="retro-cursor"></span>`;
      } else if (r.status === "error") {
        resp.className = "resp error";
        resp.textContent = r.error;
      } else {
        const isLong = (r.text || "").length > 420;
        resp.className = "resp" + (isLong && !r.expanded ? " collapsed" : "");
        resp.innerHTML = renderMarkdown(r.text);

        const bar = document.createElement("div");
        bar.className = "resp-meta-bar";

        if (r.voted) bar.insertAdjacentHTML("beforeend", `<span class="trophy">🏆 Champion</span>`);
        if (entry.id === fastestId && doneIds.length > 1) bar.insertAdjacentHTML("beforeend", `<span class="trophy fast">⚡ Rapide</span>`);
        if (!blind && entry.id === cheapestId && doneIds.length > 1) bar.insertAdjacentHTML("beforeend", `<span class="trophy val">💰 Valeur</span>`);

        const voteBtn = document.createElement("button");
        voteBtn.type = "button";
        voteBtn.className = "vote-btn" + (r.voted ? " active" : "");
        voteBtn.textContent = r.voted ? "👍 Voté" : "👍 Meilleure";
        voteBtn.addEventListener("click", () => {
          const prev = r.voted;
          Object.values(state.results).forEach((x) => { x.voted = false; });
          r.voted = !prev;
          if (state.quiz && r.voted) {
            state.quiz.votes[state.quiz.round] = entry.id;
            $("quizNextBtn").disabled = false;
          }
          renderTable();
        });
        bar.appendChild(voteBtn);

        if (isLong) {
          const exp = document.createElement("button");
          exp.type = "button";
          exp.className = "vote-btn";
          exp.textContent = r.expanded ? "Réduire" : "Lire tout";
          exp.addEventListener("click", () => { r.expanded = !r.expanded; renderTable(); });
          bar.appendChild(exp);
        }

        if (r.tokens) {
          const tk = document.createElement("span");
          tk.className = "mid";
          tk.textContent = r.tokens;
          bar.appendChild(tk);
        }

        respCol.append(resp, bar);
      }
      if (!respCol.contains(resp)) respCol.appendChild(resp);

      row.append(rankCell, mh, priceCell, costCell, tmCell, respCol);
      grid.appendChild(row);
    });

    // 2. FLIP: smoothly animate rows gliding to their new vertical positions
    if (prevTops.size) {
      grid.querySelectorAll(".row[data-mid]").forEach((el) => {
        const oldTop = prevTops.get(el.dataset.mid);
        if (oldTop == null) return;
        const delta = oldTop - el.getBoundingClientRect().top;
        if (Math.abs(delta) < 1) return;
        el.style.transition = "none";
        el.style.transform = `translateY(${delta}px)`;
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            el.style.transition = "transform 0.42s cubic-bezier(0.22, 1, 0.36, 1)";
            el.style.transform = "";
          });
        });
      });
    }

    $("copyMdBtn").hidden = doneIds.length === 0;
    $("revealBtn").hidden = !isBlindActive() || doneIds.length === 0;
  }

  /* ---- Execution Engine (Demo / OpenRouter BYOK / Local Ollama) ---- */
  async function callOneModel(modelId, question) {
    const start = performance.now();

    // Local Ollama or local server key
    if (modelId.startsWith("ollama/") || (!state.apiKey && state.hasServerKey)) {
      const r = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: modelId, question }),
      });
      const d = await r.json();
      if (!r.ok || d.error) throw new Error(d.error || `HTTP ${r.status}`);
      return d;
    }

    // Demo Mode (no API key)
    if (!state.apiKey) {
      const delay = 450 + Math.random() * 1100;
      await new Promise((res) => setTimeout(res, delay));
      const m = getModel(modelId);
      const demoPool = (DEMO.demoAnswers && (DEMO.demoAnswers[state.lang] || DEMO.demoAnswers.en)) || null;
      const sample =
        (demoPool && demoPool[Math.floor(Math.random() * demoPool.length)]) ||
        `[Mode Démo — ${m.name}] Réponse simulée pour : « ${question.slice(0, 90)} ». Ajoute ta clé OpenRouter gratuite (en haut à droite) pour lancer les vrais modèles en direct.`;
      return {
        text: sample,
        sec: (performance.now() - start) / 1000,
        cost: 0,
        tokens: "demo",
      };
    }

    // Direct OpenRouter BYOK call
    const resp = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${state.apiKey}`,
        "HTTP-Referer": location.origin,
        "X-Title": "Model Arena",
      },
      body: JSON.stringify({
        model: modelId,
        messages: [{ role: "user", content: question }],
        temperature: 0.3,
        max_tokens: 900,
        usage: { include: true },
      }),
    });
    const data = await resp.json();
    if (!resp.ok || data.error) throw new Error((data.error && data.error.message) || `HTTP ${resp.status}`);
    const text = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || "(réponse vide)";
    const u = data.usage || {};
    const m = getModel(modelId);
    const cost = ((u.prompt_tokens || 0) / 1e6) * (m.pin || 0) + ((u.completion_tokens || 0) / 1e6) * (m.pout || 0);
    return {
      text: text.trim(),
      sec: (performance.now() - start) / 1000,
      cost,
      tokens: u.prompt_tokens || u.completion_tokens ? `${u.prompt_tokens || 0}→${u.completion_tokens || 0} tok` : "",
    };
  }

  async function runArena(questionText) {
    const q = (questionText ?? $("promptInput").value).trim();
    if (!q || state.running) return;
    const active = state.lineup.filter((e) => !e.paused);
    if (!active.length) return toast("Active au moins un modèle (▶).");

    state.running = true;
    state.revealed = false;
    state.results = {};
    active.forEach((e) => { state.results[e.id] = { status: "pending" }; });
    $("runPromptBtn").disabled = true;
    if ($("globalLed")) $("globalLed").classList.add("running");
    setStatus(`Envoi à ${active.length} modèles…`);
    renderTable();

    let done = 0;
    let blingPlayed = false;
    await Promise.all(
      active.map(async (e) => {
        try {
          const res = await callOneModel(e.id, q);
          state.results[e.id] = { status: "done", ...res, voted: false, expanded: false };
          if (!blingPlayed) {
            blingPlayed = true;
            playBling();
          }
        } catch (err) {
          state.results[e.id] = { status: "error", error: String(err.message || err).slice(0, 240) };
        }
        done++;
        setStatus(done < active.length ? `Réponses reçues : ${done}/${active.length}…` : `Terminé (${done}/${active.length}).`);
        renderTable();
      })
    );

    state.running = false;
    $("runPromptBtn").disabled = false;
    if ($("globalLed")) $("globalLed").classList.remove("running");
  }

  /* ---- Catalog Picker ---- */
  function renderPicker() {
    const q = ($("pickerSearch").value || "").trim().toLowerCase();
    const grid = $("pickerGrid");
    grid.innerHTML = "";
    const inLineup = new Set(state.lineup.map((e) => e.id));

    const filtered = state.catalog.filter((m) => {
      if (state.filter !== "all" && m.tier !== state.filter) return false;
      if (q && !m.name.toLowerCase().includes(q) && !m.id.toLowerCase().includes(q)) return false;
      return true;
    }).slice(0, 60);

    filtered.forEach((m) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "picker-item" + (inLineup.has(m.id) ? " in-lineup" : "");
      btn.innerHTML = `<span>${esc(m.name)}</span><span class="mid">${esc(formatPrice(m))}</span>`;
      btn.addEventListener("click", () => {
        const idx = state.lineup.findIndex((e) => e.id === m.id);
        if (idx >= 0) {
          if (state.lineup.length > 1) state.lineup.splice(idx, 1);
        } else {
          state.lineup.push({ id: m.id, paused: false });
        }
        renderTable();
        renderPicker();
      });
      grid.appendChild(btn);
    });
  }

  /* ---- Presets ---- */
  function applyPreset(name) {
    let pick = [];
    if (name === "free") pick = state.catalog.filter((m) => m.tier === "free").slice(0, 5);
    else if (name === "budget") pick = state.catalog.filter((m) => m.tier === "budget").slice(0, 5);
    else if (name === "flagship") pick = state.catalog.filter((m) => m.tier === "flagship").slice(0, 4);
    else if (name === "ollama") pick = state.catalog.filter((m) => m.tier === "local").slice(0, 5);
    else if (name === "mixed") {
      pick = [
        ...state.catalog.filter((m) => m.tier === "free").slice(0, 2),
        ...state.catalog.filter((m) => m.tier === "budget").slice(0, 1),
        ...state.catalog.filter((m) => m.tier === "flagship").slice(0, 2),
      ];
    }
    if (!pick.length) return toast("Aucun modèle disponible pour ce preset.");
    state.lineup = pick.map((m) => ({ id: m.id, paused: false }));
    state.results = {};
    renderTable();
    toast(`Preset chargé : ${name}`);
  }

  /* ---- Blind Quiz ---- */
  const QUIZ_PACKS = [
    {
      id: "mix",
      title: "Quick Mix (3 manches)",
      desc: "Logique, code & clarté",
      qs: [
        "Quel est le résultat de 17 × 23 ? Réponds uniquement par le nombre.",
        "Écris une fonction Python qui déduplique une liste en gardant l'ordre.",
        "Explique la différence entre latence et débit réseau en 3 phrases.",
      ],
    },
    {
      id: "code",
      title: "Coding & Précision",
      desc: "Debug, SQL & JSON strict",
      qs: [
        "Détecte et corrige le bug : for i in range(len(lst)): print(lst[i+1])",
        "Donne une requête SQL pour trouver les 3 clients avec le plus grand chiffre d'affaires.",
        "Retourne un JSON strict avec 3 risques de migration cloud (clés: risk, mitigation).",
      ],
    },
  ];

  function renderQuizPacks() {
    const box = $("quizPacks");
    box.innerHTML = "";
    QUIZ_PACKS.forEach((p) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "quiz-pack";
      b.innerHTML = `<strong>${esc(p.title)}</strong><span>${esc(p.desc)}</span>`;
      b.addEventListener("click", () => startQuiz(p));
      box.appendChild(b);
    });
  }

  function startQuiz(pack) {
    state.quiz = { pack, round: 0, votes: {} };
    state.revealed = false;
    $("quizSetup").hidden = true;
    $("quizActiveBar").hidden = false;
    $("podiumPanel").hidden = true;
    runQuizRound();
  }

  function runQuizRound() {
    const q = state.quiz.pack.qs[state.quiz.round];
    $("quizRoundTag").textContent = `Manche ${state.quiz.round + 1} / ${state.quiz.pack.qs.length} · Noms masqués`;
    $("quizQuestionText").textContent = q;
    $("quizNextBtn").disabled = true;
    $("quizNextBtn").textContent = state.quiz.round === state.quiz.pack.qs.length - 1 ? "Révéler le podium 🏆" : "Manche suivante →";
    runArena(q);
  }

  function showPodium() {
    state.revealed = true;
    const tally = {};
    Object.values(state.quiz.votes).forEach((id) => { tally[id] = (tally[id] || 0) + 1; });
    const sorted = Object.entries(tally).sort((a, b) => b[1] - a[1]);
    const winner = sorted[0] ? getModel(sorted[0][0]) : null;
    $("podiumPanel").innerHTML = `
      <strong>🏆 Podium final — ${esc(state.quiz.pack.title)}</strong>
      <div class="podium-cards">
        <div class="podium-card"><div class="mid">🥇 Vainqueur (votes)</div><strong>${winner ? esc(winner.name) : "—"}</strong></div>
        <div class="podium-card"><div class="mid">Manches votées</div><strong>${Object.keys(state.quiz.votes).length} / ${state.quiz.pack.qs.length}</strong></div>
      </div>
    `;
    $("podiumPanel").hidden = false;
    renderTable();
  }

  /* ---- Remote OpenRouter Catalog + Local Ollama Detection ---- */
  async function loadExternalData() {
    try {
      const cfg = await fetch("/api/config").then((r) => (r.ok ? r.json() : null)).catch(() => null);
      if (cfg) {
        state.hasServerKey = Boolean(cfg.hasServerKey);
        state.ollamaModels = cfg.ollamaModels || [];
        if (state.ollamaModels.length) {
          $("presetOllamaBtn").hidden = false;
          $("filterLocalBtn").hidden = false;
          state.ollamaModels.forEach((name) => {
            const id = `ollama/${name}`;
            if (!state.catalog.some((m) => m.id === id)) {
              state.catalog.unshift({ id, name: `${name} (Ollama)`, pin: 0, pout: 0, tier: "local" });
            }
          });
        }
        updateKeyUI();
      }
    } catch {}

    try {
      const r = await fetch("https://openrouter.ai/api/v1/models");
      if (r.ok) {
        const list = (await r.json()).data || [];
        const existing = new Set(state.catalog.map((m) => m.id));
        list.forEach((m) => {
          if (!m.id || existing.has(m.id)) return;
          const pin = Number((m.pricing && m.pricing.prompt) || 0) * 1e6;
          const pout = Number((m.pricing && m.pricing.completion) || 0) * 1e6;
          const tier = pin === 0 && pout === 0 ? "free" : pin < 0.5 ? "budget" : "flagship";
          state.catalog.push({ id: m.id, name: m.name || m.id.split("/").pop(), pin, pout, tier });
        });
      }
    } catch {}

    $("catalogCount").textContent = String(state.catalog.length);
    renderTable();
  }

  /* ---- Wire Events ---- */
  $("runPromptBtn").addEventListener("click", () => runArena());
  $("promptInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); runArena(); }
  });
  $("randomPromptBtn").addEventListener("click", () => {
    const pool = RANDOM_QS[state.lang] || RANDOM_QS.fr;
    $("promptInput").value = pool[Math.floor(Math.random() * pool.length)];
    $("promptInput").focus();
    setStatus("🎲 Question aléatoire insérée — clique Lancer.");
  });

  $("blindToggle").addEventListener("change", (e) => {
    state.blind = e.target.checked;
    state.revealed = false;
    renderTable();
  });
  $("revealBtn").addEventListener("click", () => {
    state.revealed = true;
    renderTable();
  });

  $("addRowBtn").addEventListener("click", () => {
    const used = new Set(state.lineup.map((e) => e.id));
    const next = state.catalog.find((m) => !used.has(m.id)) || state.catalog[0];
    state.lineup.push({ id: next.id, paused: false });
    renderTable();
  });

  $("openCatalogBtn").addEventListener("click", () => {
    const d = $("catalogDrawer");
    d.hidden = !d.hidden;
    if (!d.hidden) renderPicker();
  });
  $("pickerSearch").addEventListener("input", renderPicker);
  $("pickerFilters").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-filter]");
    if (!btn) return;
    state.filter = btn.dataset.filter;
    $("pickerFilters").querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === btn));
    renderPicker();
  });

  $("presetGroup").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-preset]");
    if (btn) applyPreset(btn.dataset.preset);
  });

  $("copyMdBtn").addEventListener("click", () => {
    const rows = state.lineup
      .map((e) => ({ m: getModel(e.id), r: state.results[e.id] }))
      .filter((x) => x.r && x.r.status === "done")
      .map((x) => `| ${x.m.name} | ${x.r.sec.toFixed(2)}s | ${formatCost(x.r.cost, x.m.tier === "free")} | ${x.r.voted ? "🏆" : ""} |`);
    const md = `| Modèle | Vitesse | Coût | Vote |\n|---|---|---|---|\n${rows.join("\n")}`;
    navigator.clipboard.writeText(md).then(() => toast("Tableau Markdown copié !"));
  });

  $("keyToggleBtn").addEventListener("click", () => {
    const d = $("keyDrawer");
    d.hidden = !d.hidden;
    $("keyToggleBtn").setAttribute("aria-expanded", String(!d.hidden));
    if (!d.hidden) $("keyInput").value = state.apiKey;
  });
  $("closeDrawerBtn").addEventListener("click", () => { $("keyDrawer").hidden = true; });
  $("keyForm").addEventListener("submit", (e) => {
    e.preventDefault();
    state.apiKey = $("keyInput").value.trim();
    if (state.apiKey) localStorage.setItem("openrouter_api_key", state.apiKey);
    else localStorage.removeItem("openrouter_api_key");
    $("keyDrawer").hidden = true;
    updateKeyUI();
    toast(state.apiKey ? "Clé OpenRouter enregistrée." : "Retour en Mode Démo.");
  });
  $("clearKeyBtn").addEventListener("click", () => {
    state.apiKey = "";
    $("keyInput").value = "";
    localStorage.removeItem("openrouter_api_key");
    updateKeyUI();
    toast("Clé effacée — Mode Démo actif.");
  });

  $("modeOpenBtn").addEventListener("click", () => {
    state.mode = "open";
    state.quiz = null;
    $("modeOpenBtn").classList.add("active");
    $("modeQuizBtn").classList.remove("active");
    $("openModeSection").hidden = false;
    $("quizModeSection").hidden = true;
    $("podiumPanel").hidden = true;
    renderTable();
  });
  $("modeQuizBtn").addEventListener("click", () => {
    state.mode = "quiz";
    $("modeQuizBtn").classList.add("active");
    $("modeOpenBtn").classList.remove("active");
    $("openModeSection").hidden = true;
    $("quizModeSection").hidden = false;
    $("quizSetup").hidden = false;
    $("quizActiveBar").hidden = true;
    renderQuizPacks();
    renderTable();
  });
  $("quizCancelBtn").addEventListener("click", () => {
    state.quiz = null;
    $("quizSetup").hidden = false;
    $("quizActiveBar").hidden = true;
    $("podiumPanel").hidden = true;
    renderTable();
  });
  $("quizNextBtn").addEventListener("click", () => {
    if (!state.quiz) return;
    if (state.quiz.round < state.quiz.pack.qs.length - 1) {
      state.quiz.round++;
      runQuizRound();
    } else {
      showPodium();
    }
  });

  $("langToggleBtn").addEventListener("click", () => {
    state.lang = state.lang === "fr" ? "en" : "fr";
    localStorage.setItem("arena_lang", state.lang);
    $("langToggleBtn").textContent = state.lang === "fr" ? "EN" : "FR";
    updateKeyUI();
    renderTable();
  });

  /* ---- Retro Theme Switcher ---- */
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("arena_retro_theme", theme);
    document.querySelectorAll("[data-set-theme]").forEach((b) => {
      b.classList.toggle("active", b.dataset.setTheme === theme);
    });
  }
  document.querySelectorAll("[data-set-theme]").forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.setTheme));
  });
  applyTheme(localStorage.getItem("arena_retro_theme") || "arcade");

  /* ---- Init ---- */
  $("langToggleBtn").textContent = state.lang === "fr" ? "EN" : "FR";
  updateKeyUI();
  renderTable();
  loadExternalData();
})();
