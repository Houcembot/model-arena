#!/usr/bin/env python3
"""
Model Arena Web UI — Single file server + HTML
Run: python3 model_arena.py
Open: http://localhost:8765
"""
import asyncio, json, time, subprocess, os, sys
from pathlib import Path
from aiohttp import web
from aiohttp_sse import sse_response

MODELS = [
    ("Nemotron 3 Ultra", "nvidia/nemotron-3-ultra-550b-a55b:free"),
    ("Nemotron 3.5 Super VL", "nvidia/nemotron-3.5-super-vl:free"),
    ("Nemotron 3.5 Lightning", "nvidia/nemotron-3.5-lightning:free"),
    ("Particle-1", "particle-1:free"),
    ("Qwen3 8B local", "ollama/qwen3:8b"),
]

HTML = r"""
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<title>Model Arena — Live Comparison</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
:root { --bg:#0b0f14; --fg:#e8eef4; --muted:#6b7b8c; --accent:#ffd200; --card:#121820; --border:#233040; }
*{box-sizing:border-box} body{margin:0;font-family:system-ui,sans-serif;background:var(--bg);color:var(--fg);min-height:100vh;display:flex;flex-direction:column}
header{padding:1rem 1.5rem;background:#0e141b;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:1rem;flex-wrap:wrap}
h1{margin:0;font-size:1.3rem;font-weight:600;color:var(--accent)}
.subtitle{margin:0;color:var(--muted);font-size:.85rem}
main{flex:1;padding:1.5rem;overflow:auto}
.controls{display:flex;gap:.75rem;margin-bottom:1rem;flex-wrap:wrap;align-items:center}
input[type="text"]{flex:1;min-width:280px;padding:.7rem 1rem;background:#0e141b;border:1px solid var(--border);color:var(--fg);border-radius:6px;font-size:1rem;outline:none}
input[type="text"]:focus{border-color:var(--accent)}
button{padding:.7rem 1.2rem;background:var(--accent);color:#0b0f14;border:none;border-radius:6px;font-weight:600;cursor:pointer;font-size:.95rem;transition:opacity .15s}
button:hover{opacity:.9} button:disabled{opacity:.5;cursor:not-allowed}
.status{color:var(--muted);font-size:.85rem;min-height:1.2em}
table{width:100%;border-collapse:collapse;font-size:.9rem}
th,td{padding:.75rem .5rem;text-align:left;vertical-align:top;border-bottom:1px solid var(--border)}
th{color:var(--accent);font-weight:600;background:#0e141b;position:sticky;top:0;z-index:1}
tr:hover td{background:#0e141b}
.model-name{font-weight:600;white-space:nowrap;color:var(--fg)}
.time{color:var(--accent);font-variant-numeric:tabular-nums;white-space:nowrap;font-size:.85rem}
.response{color:var(--fg);line-height:1.5;max-width:100%;overflow-wrap:anywhere}
.response.pending{color:var(--muted);font-style:italic}
.error{color:#ff6b6b}
@media (max-width: 900px) {
  table, thead, tbody, th, td, tr { display:block; }
  thead { display:none; }
  tr { margin-bottom:1rem; border:1px solid var(--border); border-radius:6px; background:var(--card); }
  td { border:none; border-bottom:1px solid var(--border); padding:.5rem .75rem; display:flex; gap:.75rem; align-items:flex-start; }
  td:last-child { border-bottom:none; }
  td::before { content: attr(data-label); font-weight:600; color:var(--accent); min-width:90px; flex-shrink:0; }
}
</style>
</head>
<body>
<header>
  <h1>🏟️ Model Arena</h1>
  <p class="subtitle">5 modèles gratuits — réponses en temps réel, 3 phrases max</p>
</header>
<main>
  <div class="controls">
    <input type="text" id="question" placeholder="Pose ta question… (Entrée pour lancer)" autocomplete="off">
    <button id="runBtn" onclick="run()">Lancer</button>
  </div>
  <div class="status" id="status">Prêt. Tape une question et appuie sur Entrée.</div>
  <table id="results">
    <thead>
      <tr>
        <th>Modèle</th>
        <th>Temps</th>
        <th>Réponse</th>
      </tr>
    </thead>
    <tbody></tbody>
  </table>
</main>
<script>
const models = %MODELS_JSON%;
const tbody = document.querySelector('#results tbody');
const statusEl = document.getElementById('status');
const input = document.getElementById('question');
const btn = document.getElementById('runBtn');

function escapeHtml(s) { return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

function limitSentences(text, max=3) {
  const parts = text.split(/([.!?]+)\s*/);
  let out = '', count = 0;
  for (let i=0; i<parts.length && count<max; i+=2) {
    if (parts[i].trim()) { out += parts[i].trim() + (parts[i+1] || '. '); count++; }
  }
  return out.trim() || text.slice(0, 300);
}

function renderRow(modelName, time, text, isError=false, isPending=false) {
  const cls = isPending ? 'pending' : (isError ? 'error' : '');
  return `<tr data-model="${escapeHtml(modelName)}">
    <td class="model-name" data-label="Modèle">${escapeHtml(modelName)}</td>
    <td class="time" data-label="Temps">${escapeHtml(time)}</td>
    <td class="response ${cls}" data-label="Réponse">${escapeHtml(text)}</td>
  </tr>`;
}

async function run() {
  const q = input.value.trim();
  if (!q) return;
  btn.disabled = true;
  input.disabled = true;
  tbody.innerHTML = '';
  statusEl.textContent = `Lancement sur ${models.length} modèles…`;

  // Créer les lignes en attente
  models.forEach(([name]) => {
    tbody.innerHTML += renderRow(name, '—', '⏳ En attente…', false, true);
  });

  // SSE pour streaming des résultats
  const evtSource = new EventSource(`/api/ask?q=${encodeURIComponent(q)}`);
  evtSource.onmessage = e => {
    const {model, time, text, error, done} = JSON.parse(e.data);
    const row = tbody.querySelector(`tr[data-model="${escapeHtml(model)}"]`);
    if (row) {
      row.querySelector('.time').textContent = time;
      row.querySelector('.response').textContent = limitSentences(text);
      row.querySelector('.response').className = 'response' + (error ? ' error' : '');
    }
    if (done) {
      evtSource.close();
      btn.disabled = false;
      input.disabled = false;
      input.value = '';
      input.focus();
      statusEl.textContent = 'Fini. Nouvelle question ?';
    }
  };
  evtSource.onerror = () => {
    evtSource.close();
    btn.disabled = false;
    input.disabled = false;
    statusEl.textContent = 'Erreur de connexion au serveur.';
  };
}

input.addEventListener('keydown', e => { if (e.key === 'Enter') run(); });
input.focus();
</script>
</body>
</html>
"""

async def ask_model(session, model_id, question):
    """Run hermes chat for one model, return (model_name, time, text, error)."""
    name, mid = model_id
    start = time.time()
    try:
        proc = await asyncio.create_subprocess_exec(
            'hermes', 'chat', '-q', question, '--model', mid,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.DEVNULL,
            env={**os.environ, 'PYTHONUNBUFFERED': '1'}
        )
        stdout, _ = await asyncio.wait_for(proc.communicate(), timeout=120)
        elapsed = time.time() - start
        output = stdout.decode().strip()
        # Nettoyer: enlever les lignes de warning hermes
        lines = [l for l in output.split('\n') if not l.startswith('hermes:') and not l.startswith('⚠') and l.strip()]
        clean = ' '.join(lines).strip()
        return name, f"{elapsed:.1f}s", clean, False
    except asyncio.TimeoutError:
        return name, "timeout", "", True
    except Exception as e:
        return name, f"{time.time()-start:.1f}s", str(e), True

async def sse_handler(request):
    question = request.query.get('q', '').strip()
    if not question:
        return web.Response(status=400, text='Missing question')
    
    async with sse_response(request) as resp:
        # Lancer tous les modèles en parallèle
        tasks = [ask_model(request.app, m, question) for m in MODELS]
        for coro in asyncio.as_completed(tasks):
            name, t, text, err = await coro
            await resp.send(json.dumps({
                'model': name, 'time': t, 'text': text, 'error': err, 'done': False
            }))
        # Signal de fin
        await resp.send(json.dumps({'done': True}))
    return resp

async def index(request):
    html = HTML.replace('%MODELS_JSON%', json.dumps(MODELS))
    return web.Response(text=html, content_type='text/html')

async def init_app():
    app = web.Application()
    app.router.add_get('/', index)
    app.router.add_get('/api/ask', sse_handler)
    return app

if __name__ == '__main__':
    # Check hermes exists
    if not subprocess.run(['which', 'hermes'], capture_output=True).returncode == 0:
        print("❌ 'hermes' non trouvé dans PATH. Lance depuis ton environnement Hermes.")
        sys.exit(1)
    print("🏟️ Model Arena — http://localhost:8765")
    web.run_app(init_app(), host='0.0.0.0', port=8765, print=lambda x: None)