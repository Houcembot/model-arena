# Model Arena

**One prompt. Real speed. Exact cost.**

A free, lightweight, open-source web arena to compare and blind-test AI models side-by-side—free, budget, flagship, or local Ollama—in seconds.

> **Little sibling of [AI Kitchen](https://kitchen.voxel3ds.com)** — Model Arena tests AI models solo on a single subject. When you want to put them around the same table and watch them debate each other live, head over to [AI Kitchen](https://kitchen.voxel3ds.com).

---

## Why Model Arena?

- **Live OpenRouter Catalog (300+ models)** — Filter by `Free`, `Budget (<$0.50/1M)`, `Flagship`, or `Local (Ollama)`, or pick 1-click presets (`Free 5`, `Budget`, `David vs Goliath`).
- **Two Modes**:
  - **Open Prompt** — Ask any question (or roll 🎲 Random), stream answers in parallel, compare real latency & exact token cost, vote 👍 for the best answer, and optionally hide names (`Blind mode`).
  - **Blind Quiz (3 rounds)** — Ready-made challenge packs (`Quick Mix`, `Coding & Precision`, `Reasoning Traps`, `Writing & Clarity`). Model names stay hidden (`Contender A/B/C…`) until the final **Podium Reveal** (Quality Winner, Fastest, Best Value).
- **1-Click Shareable Results** — Copy clean Markdown tables or download a **1200×630 PNG Podium Card** ready for X, Reddit, or Discord.
- **Zero-Friction Demo Mode** — Visitors without an API key can immediately test the full Open Prompt & Blind Quiz flow with built-in simulated battles.
- **100% Static BYOK & Zero Dependencies** — Host directly on GitHub Pages / Cloudflare Pages with no build step, or run locally with Python 3 stdlib for **Ollama** support.
- **Bilingual & Theme-Ready** — English / French toggle, Warm Light / Warm Dark themes.

---

## Privacy & API Key Safety

- **Zero keys in this repository.**
- In static web mode (GitHub Pages / Cloudflare Pages), your OpenRouter key is stored **strictly in your browser's `localStorage`** and sent directly from your browser to `https://openrouter.ai`. It never touches any third-party server.
- In local Python mode, the server binds to `127.0.0.1:8765` by default and never exposes server-side keys to the frontend.

---

## Quick Start

### Option 1 — Static Web (GitHub Pages / Cloudflare Pages)

No build step required. Just publish the repository root (`index.html` + `assets/`) to GitHub Pages or Cloudflare Pages.

1. Open the page.
2. Try **Demo Mode** right away, or click **Demo Mode → Use My OpenRouter Key** and paste a free key from [openrouter.ai/keys](https://openrouter.ai/keys).

### Option 2 — Local Server (with Ollama auto-detection)

Requires Python 3.9+ (stdlib only, zero `pip install`):

```bash
git clone <your-repo-url>
cd model-arena
python3 model_arena_web.py
# or: ./start.sh
```

Open **http://127.0.0.1:8765**.

- If [Ollama](https://ollama.com) is running locally (`http://127.0.0.1:11434`), your installed models appear automatically under **Local Ollama**.
- Optional: copy `.env.example` to `.env` to configure `OPENROUTER_API_KEY`, `HOST`, `PORT`, or `OLLAMA_HOST`. Never commit `.env`.

---

## En bref (Français)

**Model Arena** est le petit frère open-source d'[AI Kitchen](https://kitchen.voxel3ds.com). Il permet de tester plusieurs modèles IA en parallèle sur une même question ou via un **Blind Quiz** en 3 manches (identités masquées jusqu'au podium final), avec vitesse réelle, coût exact en `$`, catalogue OpenRouter dynamique, détection locale Ollama et mode Démo sans clé.

---

## Version History

- **`v1-local` (tag)** — Original frozen single-file Python version (2026-12-09).
- **`v2` (current)** — Public open-source static web UI (BYOK + Demo Mode + Blind Quiz + Podium PNG export) + hardened local Python/Ollama bridge.

---

## License

MIT © [Voxel Studio](https://voxel3ds.com)
