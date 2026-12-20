/* Model Arena — Client App (BYOK OpenRouter + Demo Mode + Local Python/Ollama Bridge)
   Clean, uncluttered UX: prompt first, lineup/settings collapsed in drawers. */

(() => {
  "use strict";

  const STORAGE_KEY_API = "model_arena_openrouter_key";
  const STORAGE_KEY_LANG = "model_arena_lang";
  const STORAGE_KEY_THEME = "model_arena_theme";
  const MAX_MODELS = 8;

  const I18N = {
    en: {
      modeOpen: "Open Prompt",
      modeQuiz: "Blind Quiz",
      keyDemo: "Demo Mode",
      keyReady: "OpenRouter Live",
      keyServer: "Local Key Ready",
      keyDrawerTitle: "Connect OpenRouter (BYOK)",
      keyDrawerDesc: "Your key stays strictly in your browser's localStorage and calls OpenRouter directly. Never sent to our servers.",
      getKeyLink: "Get a free OpenRouter key ↗",
      serverKeyActive: "Local server key detected.",
      saveKey: "Save Key",
      clearKey: "Clear",
      close: "Close",
      keyPrivacyNote: "Leave empty to test instantly in Demo Mode.",
      heroTitle: "One prompt. Real speed. Exact cost.",
      heroDescShort: "Compare AI models side-by-side or judge them in a 3-round blind quiz.",
      demoInlineText: "Demo mode",
      addOwnKeyShort: "use your free key",
      lineupKicker: "Models:",
      customizeModels: "Customize ▾",
      hideModels: "Hide ▴",
      presetsLabel: "Presets",
      presetFree: "Free 5",
      presetBudget: "Budget (<$0.50)",
      presetFlagship: "Flagships",
      presetMixed: "David vs Goliath",
      presetOllama: "Local Ollama",
      filterAll: "All",
      filterFree: "Free",
      filterBudget: "Budget",
      filterFlagship: "Flagship",
      filterLocal: "Local",
      searchPlaceholder: "Search 400+ models (e.g. nemotron, deepseek, claude, free)...",
      promptPlaceholder: "Ask one question to every active model… (Enter to launch)",
      randomBtn: "🎲 Random",
      blindToggle: "Blind mode",
      revealBtn: "Reveal names",
      runArena: "Run Arena",
      running: "Running…",
      quizPickPack: "Choose a 3-round blind challenge",
      quizChangePack: "Change pack",
      quizNextRound: "Next round →",
      quizRevealPodium: "Reveal podium 🏆",
      quizRoundTag: (cur, tot) => `Round ${cur} / ${tot} · Identities hidden`,
      sortBy: "Sort:",
      sortSpeed: "Speed",
      sortCost: "Cost",
      sortVotes: "Votes",
      copyMd: "Copy MD",
      kitchenKicker: "The big sibling · Same studio",
      kitchenTitle: "Model Arena tests them solo. AI Kitchen makes them debate each other.",
      kitchenDesc: "Found your favorite models here? Put them around the same table in AI Kitchen for live multi-AI debates on any topic.",
      kitchenCta: "Enter AI Kitchen",
      footerTag: "Open-source by Voxel Studio · MIT · Keys stay in your browser.",
      themeToPaper: "☀ Paper",
      themeToDark: "☾ Dark",
      statusCalling: (n, isDemo) => isDemo ? `Demo simulation: streaming ${n} models…` : `Calling ${n} model(s) in parallel…`,
      statusDone: (ok, total, isDemo) => isDemo ? `Demo complete (${ok}/${total}) · Plug a free OpenRouter key for live calls.` : `Done (${ok}/${total} responded).`,
      statusNoActive: "No active model — open Customize to enable at least one.",
      contender: (letter) => `Contender ${letter}`,
      thinking: "Thinking",
      voteBest: "👍 Best",
      votedBest: "✓ Best",
      expand: "Show full response",
      collapse: "Collapse",
      freeLabel: "FREE",
      localLabel: "LOCAL",
      podiumKicker: "Blind Quiz Complete · Identities Revealed",
      podiumTitle: "Your Model Arena Podium",
      awardQuality: "🏆 Quality Winner",
      awardSpeed: "⚡ Fastest Average",
      awardValue: "💎 Best Value",
      noVotesYet: "No votes cast",
      colModel: "Model",
      colVotes: "Votes",
      colAvgSpeed: "Avg Speed",
      colTotalCost: "Total Cost",
      copySummary: "Copy Markdown Summary",
      downloadCard: "Download Podium Card (PNG)",
      playAgain: "Run Another Quiz",
      toastCopied: "Copied to clipboard!",
      toastKeySaved: "OpenRouter key saved in browser localStorage.",
      toastKeyCleared: "Key removed — switched back to Demo Mode.",
      toastCardSaved: "Podium card PNG downloaded!",
      toastMaxModels: `Maximum ${MAX_MODELS} models in lineup.`,
      toastMinModels: "Keep at least 1 model in lineup.",
      catalogBadge: (n) => `(${n} available)`
    },
    fr: {
      modeOpen: "Question libre",
      modeQuiz: "Blind Quiz",
      keyDemo: "Mode Démo",
      keyReady: "OpenRouter Actif",
      keyServer: "Clé locale active",
      keyDrawerTitle: "Connecter OpenRouter (BYOK)",
      keyDrawerDesc: "Ta clé reste strictement dans le localStorage de ton navigateur et appelle OpenRouter en direct. Jamais envoyée sur nos serveurs.",
      getKeyLink: "Obtenir une clé OpenRouter gratuite ↗",
      serverKeyActive: "Clé serveur locale détectée.",
      saveKey: "Enregistrer",
      clearKey: "Effacer",
      close: "Fermer",
      keyPrivacyNote: "Laisse vide pour tester instantanément en Mode Démo.",
      heroTitle: "Une question. Vraie vitesse. Coût exact.",
      heroDescShort: "Compare des modèles IA côte à côte ou juge-les en quiz aveugle en 3 manches.",
      demoInlineText: "Mode démo",
      addOwnKeyShort: "ajouter ta clé gratuite",
      lineupKicker: "Modèles :",
      customizeModels: "Choisir ▾",
      hideModels: "Masquer ▴",
      presetsLabel: "Packs",
      presetFree: "5 Gratuits",
      presetBudget: "Budget (<0,50 $)",
      presetFlagship: "Phares",
      presetMixed: "David vs Goliath",
      presetOllama: "Ollama Local",
      filterAll: "Tous",
      filterFree: "Gratuits",
      filterBudget: "Budget",
      filterFlagship: "Phares",
      filterLocal: "Local",
      searchPlaceholder: "Rechercher parmi 400+ modèles (ex. nemotron, deepseek, claude, free)...",
      promptPlaceholder: "Pose une question à tous les modèles actifs… (Entrée pour lancer)",
      randomBtn: "🎲 Aléatoire",
      blindToggle: "Mode aveugle",
      revealBtn: "Révéler les noms",
      runArena: "Lancer l'Arène",
      running: "En cours…",
      quizPickPack: "Choisis un défi à l'aveugle en 3 manches",
      quizChangePack: "Changer de pack",
      quizNextRound: "Manche suivante →",
      quizRevealPodium: "Révéler le podium 🏆",
      quizRoundTag: (cur, tot) => `Manche ${cur} / ${tot} · Identités masquées`,
      sortBy: "Trier :",
      sortSpeed: "Vitesse",
      sortCost: "Coût",
      sortVotes: "Votes",
      copyMd: "Copier MD",
      kitchenKicker: "Le grand frère · Même studio",
      kitchenTitle: "Model Arena les teste en solo. AI Kitchen les fait débattre entre eux.",
      kitchenDesc: "Tu as repéré tes modèles préférés ici ? Mets-les autour de la même table dans AI Kitchen pour des débats multi-IA en direct.",
      kitchenCta: "Ouvrir AI Kitchen",
      footerTag: "Open-source Voxel Studio · MIT · Tes clés restent dans ton navigateur.",
      themeToPaper: "☀ Papier",
      themeToDark: "☾ Sombre",
      statusCalling: (n, isDemo) => isDemo ? `Simulation démo : ${n} modèles en cours…` : `Appel de ${n} modèle(s) en parallèle…`,
      statusDone: (ok, total, isDemo) => isDemo ? `Démo terminée (${ok}/${total}) · Ajoute une clé OpenRouter gratuite pour des appels réels.` : `Terminé (${ok}/${total} réponses).`,
      statusNoActive: "Aucun modèle actif — ouvre Choisir pour en activer au moins un.",
      contender: (letter) => `Candidat ${letter}`,
      thinking: "Réflexion",
      voteBest: "👍 Meilleure",
      votedBest: "✓ Choisie",
      expand: "Voir toute la réponse",
      collapse: "Replier",
      freeLabel: "GRATUIT",
      localLabel: "LOCAL",
      podiumKicker: "Blind Quiz terminé · Identités révélées",
      podiumTitle: "Ton podium Model Arena",
      awardQuality: "🏆 Meilleure Qualité",
      awardSpeed: "⚡ Plus Rapide",
      awardValue: "💎 Meilleur Rapport Q/P",
      noVotesYet: "Aucun vote",
      colModel: "Modèle",
      colVotes: "Votes",
      colAvgSpeed: "Vitesse moy.",
      colTotalCost: "Coût total",
      copySummary: "Copier le résumé Markdown",
      downloadCard: "Télécharger la carte Podium (PNG)",
      playAgain: "Relancer un quiz",
      toastCopied: "Copié dans le presse-papiers !",
      toastKeySaved: "Clé OpenRouter enregistrée dans ton navigateur.",
      toastKeyCleared: "Clé effacée — retour en Mode Démo.",
      toastCardSaved: "Carte Podium PNG téléchargée !",
      toastMaxModels: `Maximum ${MAX_MODELS} modèles dans la sélection.`,
      toastMinModels: "Garde au moins 1 modèle dans la sélection.",
      catalogBadge: (n) => `(${n} dispo)`
    }
  };

  // ---------- App State ----------
  const state = {
    lang: localStorage.getItem(STORAGE_KEY_LANG) || "en",
    theme: localStorage.getItem(STORAGE_KEY_THEME) || "dark",
    apiKey: localStorage.getItem(STORAGE_KEY_API) || "",
    serverHasKey: false,
    serverLocal: false,
    mode: "open",
    activePreset: "free",
    catalog: [...window.ARENA_DATA.fallbackModels],
    ollamaModels: [],
    lineup: [],
    pickerFilter: "all",
    pickerSearch: "",
    isRunning: false,
    runId: 0,
    sortBy: "speed",
    blindOpen: false,
    revealedOpen: false,
    currentPrompt: "",
    results: [],
    quiz: { active: false, packId: null, round: 0, roundsData: [], finished: false }
  };

  const $ = (id) => document.getElementById(id);
  const el = {
    modeOpenBtn: $("modeOpenBtn"),
    modeQuizBtn: $("modeQuizBtn"),
    keyToggleBtn: $("keyToggleBtn"),
    keyStatusLabel: $("keyStatusLabel"),
    langToggleBtn: $("langToggleBtn"),
    themeToggleBtn: $("themeToggleBtn"),
    keyDrawer: $("keyDrawer"),
    keyForm: $("keyForm"),
    keyInput: $("keyInput"),
    clearKeyBtn: $("clearKeyBtn"),
    closeDrawerBtn: $("closeDrawerBtn"),
    serverKeyNote: $("serverKeyNote"),
    demoHintInline: $("demoHintInline"),
    demoAddKeyBtn: $("demoAddKeyBtn"),
    lineupSummaryText: $("lineupSummaryText"),
    catalogBadge: $("catalogBadge"),
    customizeLineupBtn: $("customizeLineupBtn"),
    customizeBtnLabel: $("customizeBtnLabel"),
    lineupDrawer: $("lineupDrawer"),
    presetGroup: $("presetGroup"),
    presetOllamaBtn: $("presetOllamaBtn"),
    lineupList: $("lineupList"),
    pickerSearch: $("pickerSearch"),
    pickerFilters: $("pickerFilters"),
    filterLocalBtn: $("filterLocalBtn"),
    pickerGrid: $("pickerGrid"),
    openModeSection: $("openModeSection"),
    promptInput: $("promptInput"),
    randomPromptBtn: $("randomPromptBtn"),
    blindToggle: $("blindToggle"),
    revealBtn: $("revealBtn"),
    runPromptBtn: $("runPromptBtn"),
    quizModeSection: $("quizModeSection"),
    quizSetup: $("quizSetup"),
    quizPacks: $("quizPacks"),
    quizActiveBar: $("quizActiveBar"),
    quizRoundTag: $("quizRoundTag"),
    quizQuestionText: $("quizQuestionText"),
    quizCancelBtn: $("quizCancelBtn"),
    quizNextBtn: $("quizNextBtn"),
    podiumPanel: $("podiumPanel"),
    resultsSection: $("resultsSection"),
    statusLine: $("statusLine"),
    sortControls: $("sortControls"),
    copyMdBtn: $("copyMdBtn"),
    resultsList: $("resultsList"),
    toast: $("toast")
  };

  const t = (key, ...args) => {
    const val = (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
    return typeof val === "function" ? val(...args) : val;
  };

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.toast.hidden = true; }, 2600);
  }

  function isDemoMode() {
    return !state.apiKey && !state.serverHasKey;
  }

  function getModelById(id) {
    return state.catalog.find((m) => m.id === id) ||
      state.ollamaModels.find((m) => m.id === id) ||
      { id, name: id.split("/").pop(), pin: null, pout: null, tier: "other" };
  }

  function formatPrice(m) {
    if (m.tier === "local" || m.id.startsWith("ollama/")) return t("localLabel");
    if (m.pin === 0 && m.pout === 0) return t("freeLabel");
    if (m.pin == null || m.pout == null) return "—";
    const f = (v) => (v < 0.1 ? v.toFixed(3) : v.toFixed(2));
    return `$${f(m.pin)}/$${f(m.pout)}`;
  }

  function formatCost(cost, isFreeOrLocal) {
    if (isFreeOrLocal || cost === 0) return "$0";
    if (cost == null || isNaN(cost)) return "—";
    if (cost < 0.001) return `$${cost.toFixed(6)}`;
    if (cost < 0.01) return `$${cost.toFixed(5)}`;
    return `$${cost.toFixed(4)}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderMarkdown(raw) {
    const text = String(raw || "").replace(/\r\n/g, "\n");
    const codeBlocks = [];
    const withPlaceholders = text.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      const idx = codeBlocks.length;
      codeBlocks.push(`<pre><code class="lang-${escapeHtml(lang)}">${escapeHtml(code.replace(/\n$/, ""))}</code></pre>`);
      return `\n@@CODEBLOCK_${idx}@@\n`;
    });

    const lines = withPlaceholders.split("\n");
    const out = [];
    let listType = null;
    const closeList = () => { if (listType) { out.push(`</${listType}>`); listType = null; } };
    const inline = (s) => escapeHtml(s)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>");

    for (const line of lines) {
      const trimmed = line.trim();
      const cbMatch = trimmed.match(/^@@CODEBLOCK_(\d+)@@$/);
      if (cbMatch) { closeList(); out.push(codeBlocks[Number(cbMatch[1])]); continue; }
      if (!trimmed) { closeList(); continue; }
      const ulMatch = trimmed.match(/^[-*•]\s+(.*)$/);
      if (ulMatch) {
        if (listType !== "ul") { closeList(); listType = "ul"; out.push("<ul>"); }
        out.push(`<li>${inline(ulMatch[1])}</li>`);
        continue;
      }
      const olMatch = trimmed.match(/^\d+[.)]\s+(.*)$/);
      if (olMatch) {
        if (listType !== "ol") { closeList(); listType = "ol"; out.push("<ol>"); }
        out.push(`<li>${inline(olMatch[1])}</li>`);
        continue;
      }
      closeList();
      const hMatch = trimmed.match(/^#{1,4}\s+(.*)$/);
      out.push(hMatch ? `<p><strong>${inline(hMatch[1])}</strong></p>` : `<p>${inline(trimmed)}</p>`);
    }
    closeList();
    return out.join("");
  }

  // ---------- i18n & Theme ----------
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    el.themeToggleBtn.textContent = state.theme === "dark" ? t("themeToPaper") : t("themeToDark");
  }

  function applyI18n() {
    document.documentElement.lang = state.lang;
    el.langToggleBtn.textContent = state.lang === "en" ? "FR" : "EN";
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      const val = t(key);
      if (typeof val === "string") node.textContent = val;
    });
    el.pickerSearch.placeholder = t("searchPlaceholder");
    el.promptInput.placeholder = t("promptPlaceholder");
    applyTheme();
    updateKeyStatusUI();
    updateCustomizeLabel();
    renderLineup();
    renderQuizPacks();
    if (state.quiz.active && !state.quiz.finished) updateQuizBar();
    if (state.quiz.finished) renderPodium();
    if (state.results.length) renderResults();
  }

  function updateCustomizeLabel() {
    el.customizeBtnLabel.textContent = el.lineupDrawer.hidden ? t("customizeModels") : t("hideModels");
  }

  function updateKeyStatusUI() {
    const demo = isDemoMode();
    el.keyToggleBtn.classList.toggle("key-demo", demo);
    el.keyToggleBtn.classList.toggle("key-ready", !demo);
    el.keyStatusLabel.textContent = state.apiKey
      ? t("keyReady")
      : (state.serverHasKey ? t("keyServer") : t("keyDemo"));
    el.demoHintInline.hidden = !demo;
    el.serverKeyNote.hidden = !state.serverHasKey;
  }

  // ---------- Catalog Loading ----------
  async function loadBackendConfig() {
    try {
      const r = await fetch("/api/config", { cache: "no-store" });
      if (!r.ok) return;
      const cfg = await r.json();
      state.serverLocal = true;
      state.serverHasKey = Boolean(cfg.hasServerKey);
      if (Array.isArray(cfg.ollamaModels) && cfg.ollamaModels.length) {
        state.ollamaModels = cfg.ollamaModels.map((name) => ({
          id: `ollama/${name}`,
          name: `${name} (Ollama)`,
          pin: 0,
          pout: 0,
          tier: "local"
        }));
        el.presetOllamaBtn.hidden = false;
        el.filterLocalBtn.hidden = false;
      }
      updateKeyStatusUI();
      renderLineup();
    } catch {
      // Pure static hosting
    }
  }

  async function loadOpenRouterCatalog() {
    try {
      const r = await fetch("https://openrouter.ai/api/v1/models");
      if (!r.ok) throw new Error("HTTP " + r.status);
      const json = await r.json();
      const raw = Array.isArray(json.data) ? json.data : [];
      const parsed = [];
      for (const m of raw) {
        if (!m.id || !m.name) continue;
        const pin = Number(m.pricing?.prompt ?? 0) * 1_000_000;
        const pout = Number(m.pricing?.completion ?? 0) * 1_000_000;
        if (isNaN(pin) || isNaN(pout) || pin < 0 || pout < 0) continue;
        let tier = "other";
        if (m.id.endsWith(":free") || (pin === 0 && pout === 0)) tier = "free";
        else if (pin <= 0.5 && pout <= 1.5) tier = "budget";
        else if (pin >= 1.0) tier = "flagship";
        parsed.push({
          id: m.id,
          name: m.name.replace(/^\s*[^:]+:\s*/, "").replace(/\s*\(free\)\s*$/i, "").trim() || m.name,
          pin: Math.round(pin * 1000) / 1000,
          pout: Math.round(pout * 1000) / 1000,
          tier
        });
      }
      if (parsed.length > 20) {
        const favIds = new Set(window.ARENA_DATA.fallbackModels.map((x) => x.id));
        const liveMap = new Map(parsed.map((x) => [x.id, x]));
        const ordered = [];
        for (const f of window.ARENA_DATA.fallbackModels) {
          if (liveMap.has(f.id)) ordered.push(liveMap.get(f.id));
        }
        for (const m of parsed) {
          if (!favIds.has(m.id)) ordered.push(m);
        }
        state.catalog = ordered;
        el.catalogBadge.textContent = t("catalogBadge", parsed.length);
        const validIds = new Set(state.catalog.map((x) => x.id));
        if (!state.lineup.some((item) => validIds.has(item.id) || item.id.startsWith("ollama/"))) {
          applyPreset("free");
        } else {
          renderLineup();
        }
        if (!el.lineupDrawer.hidden) renderPicker();
        return;
      }
    } catch {
      // Keep fallback curated list
    }
    el.catalogBadge.textContent = t("catalogBadge", state.catalog.length);
  }

  // ---------- Lineup & Presets ----------
  function applyPreset(preset) {
    state.activePreset = preset;
    let picked = [];
    const freeList = state.catalog.filter((m) => m.tier === "free");
    const budgetList = state.catalog.filter((m) => m.tier === "budget");
    const flagshipList = state.catalog.filter((m) => m.tier === "flagship");

    if (preset === "free") picked = freeList.slice(0, 5);
    else if (preset === "budget") picked = budgetList.slice(0, 5);
    else if (preset === "flagship") picked = flagshipList.slice(0, 4);
    else if (preset === "mixed") picked = [...freeList.slice(0, 2), ...budgetList.slice(0, 2), ...flagshipList.slice(0, 1)];
    else if (preset === "ollama") picked = state.ollamaModels.slice(0, 5);
    if (!picked.length) picked = state.catalog.slice(0, 5);

    state.lineup = picked.map((m) => ({ id: m.id, paused: false }));
    document.querySelectorAll("#presetGroup .chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.preset === preset);
    });
    renderLineup();
    if (!el.lineupDrawer.hidden) renderPicker();
  }

  function renderLineup() {
    const active = state.lineup.filter((x) => !x.paused);
    const previewNames = active.slice(0, 3).map((x) => getModelById(x.id).name);
    const extra = active.length > 3 ? ` +${active.length - 3}` : "";
    el.lineupSummaryText.textContent = active.length
      ? `${previewNames.join(", ")}${extra}`
      : "0";

    el.lineupList.innerHTML = "";
    state.lineup.forEach((entry, idx) => {
      const m = getModelById(entry.id);
      const pill = document.createElement("div");
      pill.className = "model-pill" + (entry.paused ? " paused" : "");

      const tog = document.createElement("button");
      tog.type = "button";
      tog.className = "icon-btn";
      tog.textContent = entry.paused ? "⏸" : "▶";
      tog.addEventListener("click", () => {
        entry.paused = !entry.paused;
        renderLineup();
      });

      const name = document.createElement("span");
      name.className = "model-pill-name";
      name.textContent = m.name;
      name.title = m.id;

      const price = document.createElement("span");
      price.className = "model-pill-price" + (m.tier === "free" || m.tier === "local" ? " free" : "");
      price.textContent = formatPrice(m);

      const rm = document.createElement("button");
      rm.type = "button";
      rm.className = "icon-btn remove";
      rm.textContent = "✕";
      rm.disabled = state.lineup.length <= 1;
      rm.addEventListener("click", () => {
        if (state.lineup.length <= 1) { showToast(t("toastMinModels")); return; }
        state.lineup.splice(idx, 1);
        state.activePreset = null;
        document.querySelectorAll("#presetGroup .chip").forEach((c) => c.classList.remove("active"));
        renderLineup();
        renderPicker();
      });

      pill.append(tog, name, price, rm);
      el.lineupList.appendChild(pill);
    });
  }

  function renderPicker() {
    const allModels = [...state.ollamaModels, ...state.catalog];
    const q = state.pickerSearch.trim().toLowerCase();
    const selectedIds = new Set(state.lineup.map((x) => x.id));

    const filtered = allModels.filter((m) => {
      if (state.pickerFilter !== "all" && m.tier !== state.pickerFilter) return false;
      if (q && !m.name.toLowerCase().includes(q) && !m.id.toLowerCase().includes(q)) return false;
      return true;
    }).slice(0, 60);

    el.pickerGrid.innerHTML = "";
    for (const m of filtered) {
      const isSel = selectedIds.has(m.id);
      const item = document.createElement("button");
      item.type = "button";
      item.className = "picker-item" + (isSel ? " selected" : "");
      item.innerHTML = `
        <div class="picker-item-main">
          <div class="picker-item-name">${escapeHtml(m.name)}</div>
          <div class="picker-item-id">${escapeHtml(m.id)}</div>
        </div>
        <span class="picker-item-price ${m.tier === "free" || m.tier === "local" ? "free" : ""}">${escapeHtml(formatPrice(m))}</span>
      `;
      item.addEventListener("click", () => {
        if (isSel) {
          if (state.lineup.length <= 1) { showToast(t("toastMinModels")); return; }
          state.lineup = state.lineup.filter((x) => x.id !== m.id);
        } else {
          if (state.lineup.length >= MAX_MODELS) { showToast(t("toastMaxModels")); return; }
          state.lineup.push({ id: m.id, paused: false });
        }
        state.activePreset = null;
        document.querySelectorAll("#presetGroup .chip").forEach((c) => c.classList.remove("active"));
        renderLineup();
        renderPicker();
      });
      el.pickerGrid.appendChild(item);
    }
  }

  // ---------- Model Execution ----------
  function pickDemoAnswer(prompt, profileIdx) {
    const profiles = window.ARENA_DATA.demoProfiles;
    const p = profiles[profileIdx % profiles.length];
    const bank = (p.answers && p.answers[state.lang]) || p.answers.en || p.answers;
    const low = prompt.toLowerCase();
    let text = bank.generic;
    if (low.includes("bat") || low.includes("raquette") || low.includes("1.10") || low.includes("1,10")) {
      text = bank.bat;
    } else if (low.includes("range(len(") || low.includes("bug") || low.includes("indexerror")) {
      text = bank.bug;
    } else if (low.includes("https") || low.includes("shop") || low.includes("commerçant")) {
      text = bank.https;
    }
    const [minMs, maxMs] = p.delayMs;
    const delay = Math.round(minMs + Math.random() * (maxMs - minMs));
    return { text, delay, pinTok: p.tokens[0], poutTok: p.tokens[1] };
  }

  async function callSingleModel(model, question, profileIdx) {
    const start = performance.now();

    if (model.id.startsWith("ollama/")) {
      if (!state.serverLocal) throw new Error("Local Ollama requires running python3 model_arena_web.py locally.");
      const r = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: model.id, question })
      });
      const data = await r.json();
      if (!r.ok || data.error) throw new Error(data.error || `HTTP ${r.status}`);
      return { text: data.text, sec: data.sec ?? (performance.now() - start) / 1000, cost: 0, tokens: data.tokens || "" };
    }

    if (isDemoMode()) {
      const sim = pickDemoAnswer(question, profileIdx);
      await new Promise((res) => setTimeout(res, sim.delay));
      const cost = model.pin != null ? (sim.pinTok / 1e6) * model.pin + (sim.poutTok / 1e6) * model.pout : 0;
      return { text: sim.text, sec: sim.delay / 1000, cost, tokens: `${sim.pinTok}→${sim.poutTok} tok` };
    }

    if (!state.apiKey && state.serverHasKey) {
      const r = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: model.id, question })
      });
      const data = await r.json();
      if (!r.ok || data.error) throw new Error(data.error || `HTTP ${r.status}`);
      return { text: data.text, sec: data.sec ?? (performance.now() - start) / 1000, cost: data.cost ?? 0, tokens: data.tokens || "" };
    }

    const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${state.apiKey}`,
        "HTTP-Referer": window.location.origin,
        "X-Title": "Model Arena"
      },
      body: JSON.stringify({
        model: model.id,
        messages: [{ role: "user", content: question }],
        temperature: 0.3,
        max_tokens: 900,
        usage: { include: true }
      })
    });

    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data?.error?.message || `HTTP ${r.status}`);

    const choice = data.choices && data.choices[0];
    let text = choice?.message?.content;
    if (!text) text = `[Model returned no text — finish_reason: ${choice?.finish_reason || "empty"}]`;

    const pinTok = data.usage?.prompt_tokens || 0;
    const poutTok = data.usage?.completion_tokens || 0;
    let cost = 0;
    if (model.pin != null && model.pout != null) {
      cost = (pinTok / 1_000_000) * model.pin + (poutTok / 1_000_000) * model.pout;
    }
    return { text: text.trim(), sec: (performance.now() - start) / 1000, cost, tokens: pinTok || poutTok ? `${pinTok}→${poutTok} tok` : "" };
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  async function runBattle(question, { blind = false } = {}) {
    const active = state.lineup.filter((x) => !x.paused).map((x) => getModelById(x.id));
    if (!active.length) {
      el.resultsSection.hidden = false;
      el.statusLine.textContent = t("statusNoActive");
      return;
    }

    const orderedModels = blind ? shuffle(active) : active;
    const myRunId = ++state.runId;
    state.isRunning = true;
    state.currentPrompt = question;
    state.revealedOpen = !blind;

    const letters = "ABCDEFGH";
    state.results = orderedModels.map((model, idx) => ({
      idx,
      aliasLetter: letters[idx] || String(idx + 1),
      model,
      status: "pending",
      text: "",
      sec: null,
      cost: null,
      tokens: "",
      error: null,
      voted: false,
      expanded: false
    }));

    el.lineupDrawer.hidden = true;
    updateCustomizeLabel();
    el.resultsSection.hidden = false;
    el.sortControls.hidden = false;
    el.runPromptBtn.disabled = true;
    el.runPromptBtn.textContent = t("running");
    el.revealBtn.hidden = !(state.mode === "open" && blind);
    el.statusLine.textContent = t("statusCalling", orderedModels.length, isDemoMode());

    renderResults();

    let doneCount = 0;
    let okCount = 0;

    await Promise.all(state.results.map(async (entry, i) => {
      try {
        const res = await callSingleModel(entry.model, question, i);
        if (state.runId !== myRunId) return;
        entry.status = "done";
        entry.text = res.text;
        entry.sec = res.sec;
        entry.cost = res.cost;
        entry.tokens = res.tokens;
        okCount++;
      } catch (err) {
        if (state.runId !== myRunId) return;
        entry.status = "error";
        entry.error = err.message || String(err);
      } finally {
        if (state.runId !== myRunId) return;
        doneCount++;
        el.statusLine.textContent = doneCount < orderedModels.length
          ? `${doneCount}/${orderedModels.length}…`
          : t("statusDone", okCount, orderedModels.length, isDemoMode());
        renderResults();
      }
    }));

    if (state.runId !== myRunId) return;
    state.isRunning = false;
    el.runPromptBtn.disabled = false;
    el.runPromptBtn.textContent = t("runArena");
    if (state.quiz.active) el.quizNextBtn.disabled = false;
  }

  function isBlindActive() {
    if (state.quiz.active && !state.quiz.finished) return true;
    if (state.mode === "open" && state.blindOpen && !state.revealedOpen) return true;
    return false;
  }

  function sortedResults() {
    const list = [...state.results];
    list.sort((a, b) => {
      if (a.status === "pending" && b.status !== "pending") return 1;
      if (b.status === "pending" && a.status !== "pending") return -1;
      if (a.status === "error" && b.status !== "error") return 1;
      if (b.status === "error" && a.status !== "error") return -1;
      if (state.sortBy === "vote" && a.voted !== b.voted) return a.voted ? -1 : 1;
      if (state.sortBy === "cost" && (a.cost ?? 999) !== (b.cost ?? 999)) return (a.cost ?? 999) - (b.cost ?? 999);
      return (a.sec ?? 9999) - (b.sec ?? 9999);
    });
    return list;
  }

  function renderResults() {
    const blind = isBlindActive();
    const list = sortedResults();
    el.resultsList.innerHTML = "";

    const doneList = list.filter((x) => x.status === "done");
    const fastestId = doneList.length
      ? doneList.reduce((best, cur) => (cur.sec != null && (best.sec == null || cur.sec < best.sec) ? cur : best), doneList[0]).model.id
      : null;
    const cheapestId = doneList.length
      ? doneList.reduce((best, cur) => ((cur.cost ?? 999) < (best.cost ?? 999) ? cur : best), doneList[0]).model.id
      : null;

    let rankCounter = 0;
    for (const r of list) {
      const isRanked = r.status === "done";
      if (isRanked) rankCounter++;
      const row = document.createElement("article");
      const rankClass = isRanked && rankCounter <= 3 ? ` rank-${rankCounter}` : "";
      row.className = "result-entry" + (r.voted ? " voted" : "") + rankClass;

      const medalMap = { 1: "🥇", 2: "🥈", 3: "🥉" };
      const rankMark = !isRanked ? "--" : (medalMap[rankCounter] || `#${rankCounter}`);
      const displayName = blind ? t("contender", r.aliasLetter) : r.model.name;
      const isFreeOrLocal = r.model.tier === "free" || r.model.tier === "local";

      const trophies = [];
      if (r.voted) trophies.push(`<span class="trophy-badge champion">🏆 CHAMPION</span>`);
      if (isRanked && r.model.id === fastestId && doneList.length > 1) trophies.push(`<span class="trophy-badge speed-cup">⚡ SPEED CUP</span>`);
      if (isRanked && !blind && r.model.id === cheapestId && doneList.length > 1) trophies.push(`<span class="trophy-badge value-cup">💰 VALUE</span>`);

      const meta = document.createElement("div");
      meta.className = "result-meta";
      meta.innerHTML = `
        <div class="result-rank-row">
          <span class="rank-badge medal">${rankMark}</span>
          <span class="result-model-name" title="${blind ? "" : escapeHtml(r.model.id)}">${escapeHtml(displayName)}</span>
        </div>
        ${trophies.length ? `<div class="trophy-row">${trophies.join("")}</div>` : ""}
        <div class="metrics-grid">
          <span class="metric-chip speed">${r.sec != null ? r.sec.toFixed(2) + "s" : "—"}</span>
          ${!blind ? `<span class="metric-chip ${isFreeOrLocal ? "free" : ""}">${escapeHtml(formatCost(r.cost, isFreeOrLocal))}</span>` : ""}
        </div>
        ${r.tokens ? `<div class="result-tech-meta">${escapeHtml(r.tokens)}</div>` : ""}
      `;

      if (r.status === "done") {
        const actions = document.createElement("div");
        actions.className = "result-actions";
        const voteBtn = document.createElement("button");
        voteBtn.type = "button";
        voteBtn.className = "vote-btn" + (r.voted ? " active" : "");
        voteBtn.textContent = r.voted ? t("votedBest") : t("voteBest");
        voteBtn.addEventListener("click", () => {
          const wasVoted = r.voted;
          state.results.forEach((x) => { x.voted = false; });
          r.voted = !wasVoted;
          renderResults();
        });
        actions.appendChild(voteBtn);
        meta.appendChild(actions);
      }

      const bodyWrap = document.createElement("div");
      bodyWrap.className = "result-body-wrap";
      const body = document.createElement("div");

      if (r.status === "pending") {
        body.className = "result-body pending pulse-dots";
        body.textContent = t("thinking");
      } else if (r.status === "error") {
        body.className = "result-body error";
        body.textContent = r.error;
      } else {
        const isLong = r.text.length > 420 || (r.text.match(/\n/g) || []).length > 6;
        body.className = "result-body" + (isLong && !r.expanded ? " collapsed" : "");
        body.innerHTML = renderMarkdown(r.text);
        if (isLong) {
          const expBtn = document.createElement("button");
          expBtn.type = "button";
          expBtn.className = "expand-btn";
          expBtn.textContent = r.expanded ? t("collapse") : t("expand");
          expBtn.addEventListener("click", () => { r.expanded = !r.expanded; renderResults(); });
          bodyWrap.append(body, expBtn);
        }
      }

      if (!bodyWrap.contains(body)) bodyWrap.appendChild(body);
      row.append(meta, bodyWrap);
      el.resultsList.appendChild(row);
    }
  }

  // ---------- Mode Switching & Quiz ----------
  function setMode(mode) {
    state.mode = mode;
    el.modeOpenBtn.classList.toggle("active", mode === "open");
    el.modeQuizBtn.classList.toggle("active", mode === "quiz");
    el.openModeSection.hidden = mode !== "open";
    el.quizModeSection.hidden = mode !== "quiz";
    el.podiumPanel.hidden = !(mode === "quiz" && state.quiz.finished);

    if (mode === "quiz" && !state.quiz.active) {
      el.resultsSection.hidden = true;
    } else if (mode === "open") {
      el.resultsSection.hidden = !state.results.length;
    }
  }

  function renderQuizPacks() {
    el.quizPacks.innerHTML = "";
    for (const pack of window.ARENA_DATA.quizPacks) {
      const info = pack[state.lang] || pack.en;
      const card = document.createElement("button");
      card.type = "button";
      card.className = "pack-card" + (state.quiz.packId === pack.id ? " active" : "");
      card.innerHTML = `
        <span class="pack-title">${escapeHtml(info.title)}</span>
        <span class="pack-desc">${escapeHtml(info.desc)}</span>
        <span class="pack-meta">${pack.rounds} rounds · Blind vote → Podium</span>
      `;
      card.addEventListener("click", () => startQuiz(pack.id));
      el.quizPacks.appendChild(card);
    }
  }

  function getActivePack() {
    return window.ARENA_DATA.quizPacks.find((p) => p.id === state.quiz.packId);
  }

  function updateQuizBar() {
    const pack = getActivePack();
    if (!pack) return;
    const qs = (pack[state.lang] || pack.en).questions;
    el.quizRoundTag.textContent = t("quizRoundTag", state.quiz.round + 1, qs.length);
    el.quizQuestionText.textContent = qs[state.quiz.round];
    el.quizNextBtn.textContent = state.quiz.round + 1 < qs.length ? t("quizNextRound") : t("quizRevealPodium");
  }

  async function startQuiz(packId) {
    state.quiz = { active: true, packId, round: 0, roundsData: [], finished: false };
    el.quizSetup.hidden = true;
    el.quizActiveBar.hidden = false;
    el.podiumPanel.hidden = true;
    el.quizNextBtn.disabled = true;
    updateQuizBar();
    const pack = getActivePack();
    await runBattle((pack[state.lang] || pack.en).questions[0], { blind: true });
  }

  async function advanceQuizRound() {
    const pack = getActivePack();
    if (!pack) return;
    state.quiz.roundsData.push(state.results.map((r) => ({ ...r })));
    const qs = (pack[state.lang] || pack.en).questions;

    if (state.quiz.round + 1 < qs.length) {
      state.quiz.round++;
      el.quizNextBtn.disabled = true;
      updateQuizBar();
      await runBattle(qs[state.quiz.round], { blind: true });
    } else {
      state.quiz.active = false;
      state.quiz.finished = true;
      el.quizActiveBar.hidden = true;
      el.resultsSection.hidden = true;
      renderPodium();
    }
  }

  function computePodiumStats() {
    const map = new Map();
    for (const round of state.quiz.roundsData) {
      for (const r of round) {
        if (!map.has(r.model.id)) map.set(r.model.id, { model: r.model, votes: 0, totalSec: 0, count: 0, totalCost: 0 });
        const st = map.get(r.model.id);
        if (r.voted) st.votes++;
        if (r.status === "done" && r.sec != null) { st.totalSec += r.sec; st.count++; st.totalCost += r.cost || 0; }
      }
    }
    const rows = [...map.values()].map((s) => ({ ...s, avgSec: s.count ? s.totalSec / s.count : 999 }));
    rows.sort((a, b) => (b.votes - a.votes) || (a.avgSec - b.avgSec));
    return rows;
  }

  function renderPodium() {
    const rows = computePodiumStats();
    const qualityWinner = rows.find((r) => r.votes > 0);
    const fastest = [...rows].filter((r) => r.count > 0).sort((a, b) => a.avgSec - b.avgSec)[0];
    const bestValue = [...rows].filter((r) => r.count > 0).sort((a, b) => {
      return ((b.votes + 0.5) / (b.totalCost + 0.0001)) - ((a.votes + 0.5) / (a.totalCost + 0.0001));
    })[0];

    el.podiumPanel.hidden = false;
    el.podiumPanel.innerHTML = `
      <div class="podium-header">
        <div class="hero-kicker">${escapeHtml(t("podiumKicker"))}</div>
        <h2>${escapeHtml(t("podiumTitle"))}</h2>
      </div>
      <div class="podium-awards">
        <div class="award-block">
          <div class="award-label">${escapeHtml(t("awardQuality"))}</div>
          <div class="award-winner">${escapeHtml(qualityWinner ? qualityWinner.model.name : t("noVotesYet"))}</div>
          <div class="award-sub">${qualityWinner ? `${qualityWinner.votes}/${state.quiz.roundsData.length} rounds` : "—"}</div>
        </div>
        <div class="award-block speed">
          <div class="award-label">${escapeHtml(t("awardSpeed"))}</div>
          <div class="award-winner">${escapeHtml(fastest ? fastest.model.name : "—")}</div>
          <div class="award-sub">${fastest ? `${fastest.avgSec.toFixed(2)}s avg` : "—"}</div>
        </div>
        <div class="award-block value">
          <div class="award-label">${escapeHtml(t("awardValue"))}</div>
          <div class="award-winner">${escapeHtml(bestValue ? bestValue.model.name : "—")}</div>
          <div class="award-sub">${bestValue ? formatCost(bestValue.totalCost, bestValue.model.tier === "free") : "—"}</div>
        </div>
      </div>
      <table class="podium-table">
        <thead>
          <tr>
            <th>#</th>
            <th>${escapeHtml(t("colModel"))}</th>
            <th>${escapeHtml(t("colVotes"))}</th>
            <th>${escapeHtml(t("colAvgSpeed"))}</th>
            <th>${escapeHtml(t("colTotalCost"))}</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map((r, i) => `
            <tr>
              <td class="mono">0${i + 1}</td>
              <td><strong>${escapeHtml(r.model.name)}</strong><br><span class="result-model-id">${escapeHtml(r.model.id)}</span></td>
              <td class="mono">${r.votes}</td>
              <td class="mono">${r.count ? r.avgSec.toFixed(2) + "s" : "—"}</td>
              <td class="mono">${escapeHtml(formatCost(r.totalCost, r.model.tier === "free"))}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
      <div class="podium-actions">
        <button type="button" class="btn btn-primary btn-sm" id="downloadPodiumBtn">${escapeHtml(t("downloadCard"))}</button>
        <button type="button" class="btn btn-secondary btn-sm" id="copyPodiumBtn">${escapeHtml(t("copySummary"))}</button>
        <button type="button" class="btn btn-ghost btn-sm" id="playAgainBtn">${escapeHtml(t("playAgain"))}</button>
      </div>
    `;

    $("downloadPodiumBtn").addEventListener("click", () => downloadPodiumCard(rows));
    $("copyPodiumBtn").addEventListener("click", () => copyPodiumMarkdown(rows));
    $("playAgainBtn").addEventListener("click", () => {
      state.quiz = { active: false, packId: null, round: 0, roundsData: [], finished: false };
      el.podiumPanel.hidden = true;
      el.quizSetup.hidden = false;
      renderQuizPacks();
    });
  }

  // ---------- Exports ----------
  function copyCurrentMarkdown() {
    const blind = isBlindActive();
    const lines = [
      `## Model Arena — Prompt Benchmark`,
      `> ${state.currentPrompt}`,
      ``,
      `| Rank | Model | Speed | Cost | Pick |`,
      `|---:|---|---:|---:|:---:|`
    ];
    sortedResults().forEach((r, i) => {
      const name = blind ? t("contender", r.aliasLetter) : r.model.name;
      lines.push(`| ${i + 1} | ${name} | ${r.sec != null ? r.sec.toFixed(2) + "s" : "err"} | ${formatCost(r.cost, r.model.tier === "free")} | ${r.voted ? "👍" : ""} |`);
    });
    lines.push(``, `*Tested with Model Arena · Sibling of [AI Kitchen](https://kitchen.voxel3ds.com)*`);
    navigator.clipboard.writeText(lines.join("\n")).then(() => showToast(t("toastCopied")));
  }

  function copyPodiumMarkdown(rows) {
    const pack = getActivePack();
    const title = pack ? (pack[state.lang] || pack.en).title : "Blind Quiz";
    const lines = [
      `## 🏆 Model Arena — Blind Quiz Podium (${title})`,
      ``,
      `| Rank | Model | Votes | Avg Speed | Total Cost |`,
      `|---:|---|---:|---:|---:|`
    ];
    rows.forEach((r, i) => {
      lines.push(`| ${i + 1} | ${r.model.name} | ${r.votes}/${state.quiz.roundsData.length} | ${r.count ? r.avgSec.toFixed(2) + "s" : "—"} | ${formatCost(r.totalCost, r.model.tier === "free")} |`);
    });
    lines.push(``, `*Blind-tested with Model Arena · Want them to debate? Try [AI Kitchen](https://kitchen.voxel3ds.com)*`);
    navigator.clipboard.writeText(lines.join("\n")).then(() => showToast(t("toastCopied")));
  }

  function downloadPodiumCard(rows) {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#120a06";
    ctx.fillRect(0, 0, 1200, 630);
    ctx.fillStyle = "#000000";
    ctx.fillRect(36, 36, 1136, 566);
    ctx.fillStyle = "#1a1009";
    ctx.fillRect(28, 28, 1136, 566);
    ctx.strokeStyle = "#b5651d";
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, 1136, 566);

    ctx.fillStyle = "#f59e0b";
    ctx.font = "400 18px 'Press Start 2P', monospace";
    ctx.fillText("MODEL ARENA :: BLIND QUIZ PODIUM", 64, 92);

    ctx.fillStyle = "#ffe2a6";
    ctx.font = "400 34px 'VT323', monospace";
    ctx.fillText("Which AI actually earned the vote?", 64, 144);

    let y = 222;
    rows.slice(0, 5).forEach((r, i) => {
      ctx.fillStyle = "#000000";
      ctx.fillRect(68, y - 32, 1064, 54);
      ctx.fillStyle = i === 0 ? "#2a180b" : "#0c0704";
      ctx.fillRect(64, y - 36, 1064, 54);
      ctx.strokeStyle = i === 0 ? "#f59e0b" : "#5a3c22";
      ctx.lineWidth = 2;
      ctx.strokeRect(64, y - 36, 1064, 54);

      ctx.fillStyle = i === 0 ? "#f59e0b" : "#b9a58a";
      ctx.font = "400 16px 'Press Start 2P', monospace";
      ctx.fillText(`0${i + 1}`, 82, y - 2);

      ctx.fillStyle = "#ffe2a6";
      ctx.font = "400 30px 'VT323', monospace";
      ctx.fillText(r.model.name.slice(0, 34), 152, y);

      ctx.fillStyle = "#78e08f";
      ctx.font = "400 26px 'VT323', monospace";
      ctx.fillText(`${r.votes} vote(s)`, 680, y);

      ctx.fillStyle = "#f59e0b";
      ctx.fillText(r.count ? `${r.avgSec.toFixed(2)}s` : "—", 850, y);

      ctx.fillStyle = "#e9cfa0";
      ctx.fillText(formatCost(r.totalCost, r.model.tier === "free"), 985, y);
      y += 68;
    });

    ctx.fillStyle = "#f59e0b";
    ctx.font = "400 24px 'VT323', monospace";
    ctx.fillText("Want these models to debate each other live?  ->  kitchen.voxel3ds.com", 64, 566);

    const a = document.createElement("a");
    a.download = "model-arena-podium.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
    showToast(t("toastCardSaved"));
  }

  // ---------- Event Wiring ----------
  function wireEvents() {
    el.modeOpenBtn.addEventListener("click", () => setMode("open"));
    el.modeQuizBtn.addEventListener("click", () => setMode("quiz"));

    el.langToggleBtn.addEventListener("click", () => {
      state.lang = state.lang === "en" ? "fr" : "en";
      localStorage.setItem(STORAGE_KEY_LANG, state.lang);
      applyI18n();
    });

    el.themeToggleBtn.addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      localStorage.setItem(STORAGE_KEY_THEME, state.theme);
      applyTheme();
    });

    const toggleKeyDrawer = (open) => {
      el.keyDrawer.hidden = !open;
      el.keyToggleBtn.setAttribute("aria-expanded", String(open));
      if (open) el.keyInput.focus();
    };

    el.keyToggleBtn.addEventListener("click", () => toggleKeyDrawer(el.keyDrawer.hidden));
    el.closeDrawerBtn.addEventListener("click", () => toggleKeyDrawer(false));
    el.demoAddKeyBtn.addEventListener("click", () => toggleKeyDrawer(true));

    el.keyForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = el.keyInput.value.trim();
      if (!val) return;
      state.apiKey = val;
      localStorage.setItem(STORAGE_KEY_API, val);
      el.keyInput.value = "";
      updateKeyStatusUI();
      toggleKeyDrawer(false);
      showToast(t("toastKeySaved"));
    });

    el.clearKeyBtn.addEventListener("click", () => {
      state.apiKey = "";
      localStorage.removeItem(STORAGE_KEY_API);
      el.keyInput.value = "";
      updateKeyStatusUI();
      showToast(t("toastKeyCleared"));
    });

    el.customizeLineupBtn.addEventListener("click", () => {
      const opening = el.lineupDrawer.hidden;
      el.lineupDrawer.hidden = !opening;
      el.customizeLineupBtn.setAttribute("aria-expanded", String(opening));
      updateCustomizeLabel();
      if (opening) {
        renderPicker();
        el.pickerSearch.focus();
      }
    });

    el.presetGroup.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-preset]");
      if (btn) applyPreset(btn.dataset.preset);
    });

    el.pickerFilters.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-filter]");
      if (!btn) return;
      state.pickerFilter = btn.dataset.filter;
      el.pickerFilters.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === btn));
      renderPicker();
    });

    el.pickerSearch.addEventListener("input", () => {
      state.pickerSearch = el.pickerSearch.value;
      renderPicker();
    });

    el.randomPromptBtn.addEventListener("click", () => {
      const pool = window.ARENA_DATA.randomPrompts[state.lang] || window.ARENA_DATA.randomPrompts.en;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      el.promptInput.value = pick;
      el.promptInput.focus();
    });

    el.blindToggle.addEventListener("change", () => { state.blindOpen = el.blindToggle.checked; });

    el.revealBtn.addEventListener("click", () => {
      state.revealedOpen = true;
      el.revealBtn.hidden = true;
      renderResults();
    });

    el.runPromptBtn.addEventListener("click", () => {
      const q = el.promptInput.value.trim();
      if (!q) { el.promptInput.focus(); return; }
      runBattle(q, { blind: state.blindOpen });
    });

    el.promptInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        el.runPromptBtn.click();
      }
    });

    el.quizCancelBtn.addEventListener("click", () => {
      state.quiz = { active: false, packId: null, round: 0, roundsData: [], finished: false };
      el.quizActiveBar.hidden = true;
      el.quizSetup.hidden = false;
      el.resultsSection.hidden = true;
    });

    el.quizNextBtn.addEventListener("click", () => advanceQuizRound());

    el.sortControls.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-sort]");
      if (!btn) return;
      state.sortBy = btn.dataset.sort;
      el.sortControls.querySelectorAll("[data-sort]").forEach((c) => c.classList.toggle("active", c === btn));
      renderResults();
    });

    el.copyMdBtn.addEventListener("click", () => copyCurrentMarkdown());
  }

  // ---------- Init ----------
  applyPreset("free");
  applyI18n();
  wireEvents();
  loadBackendConfig();
  loadOpenRouterCatalog();
})();
