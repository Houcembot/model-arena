#!/usr/bin/env python3
"""
Model Arena — serveur local stdlib (aucune dépendance externe).
Lance :  python3 model_arena_web.py
Ouvre :   http://localhost:8765
"""
import json, os, threading, queue, urllib.request, urllib.error, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

# --- clé API OpenRouter (depuis .env) ---
def load_key():
    if os.environ.get("OPENROUTER_API_KEY"):
        return os.environ["OPENROUTER_API_KEY"]
    env = os.path.expanduser("~/.hermes/.env")
    try:
        for line in open(env):
            line = line.strip()
            if line.startswith("OPENROUTER_API_KEY="):
                v = line.split("=", 1)[1].strip().strip('"').strip("'")
                if v:
                    return v
    except FileNotFoundError:
        pass
    return None

API_KEY = load_key()

# Catalogue : (nom affiché, id OpenRouter). Modifiable librement.
MODEL_CATALOG = [
    ("Nemotron 3 Ultra", "nvidia/nemotron-3-ultra-550b-a55b:free"),
    ("Nemotron 3.5 Super VL", "nvidia/nemotron-3.5-super-vl:free"),
    ("Nemotron 3.5 Lightning", "nvidia/nemotron-3.5-lightning:free"),
    ("Particle-1", "particle-ai/particle-1:free"),
    ("DeepSeek V4.1 Flash 1017", "deepseek/deepseek-v4.1-flash-1017"),
    ("DeepSeek V4.1 Flash", "deepseek/deepseek-v4.1-flash"),
    ("Kimi K3.1 Pro", "moonshotai/kimi-k3.1-pro"),
    ("MiniMax M3.1 Flash", "minimax/minimax-m3.1-flash"),
    ("GLM 5.3", "z-ai/glm-5.3"),
    ("GLM 5.3 Flash", "z-ai/glm-5.3-flash"),
    ("Hy4 Flash", "tencent/hy4-flash"),
    ("Gemini 4 Neon", "google/gemini-4-neon"),
    ("Muse Spark 1.3 Contributor", "meta/muse-spark-1.3-contributor"),
    ("MiniMax M4", "minimax/minimax-m4"),
    ("Gemma 4 31B", "google/gemma-4-31b-it:free"),
    ("Qwen3 8B (local)", "ollama/qwen3:8b"),
]

DEFAULTS = [
    "nvidia/nemotron-3-ultra-550b-a55b:free",
    "deepseek/deepseek-v4.1-flash-1017",
    "moonshotai/kimi-k3.1-pro",
    "z-ai/glm-5.3-flash",
    "tencent/hy4-flash",
]

# Prix /1M tokens : id -> (in, out, tag) ; rempli au démarrage depuis l'API
PRICES = {}

def fetch_prices():
    global PRICES
    try:
        d = json.load(urllib.request.urlopen("https://openrouter.ai/api/v1/models", timeout=40))["data"]
        idx = {m["id"]: m for m in d}
        for _, mid in MODEL_CATALOG:
            if mid.startswith("ollama/"):
                PRICES[mid] = (0.0, 0.0, "local"); continue
            m = idx.get(mid)
            if not m:
                PRICES[mid] = (None, None, "?"); continue
            p = m.get("pricing", {})
            try:
                pin = float(p.get("prompt", 0)) * 1_000_000
                pout = float(p.get("completion", 0)) * 1_000_000
                PRICES[mid] = (round(pin, 3), round(pout, 3),
                               "free" if pin == 0 and pout == 0 else "$")
            except (ValueError, TypeError):
                PRICES[mid] = (None, None, "?")
    except Exception as e:
        print("⚠ Impossible de récupérer les prix:", e)

def price_str(mid):
    if mid not in PRICES:
        return "—"
    pin, pout, tag = PRICES[mid]
    if tag == "local":
        return "local"
    if pin is None:
        return "?"
    if tag == "free" or (pin == 0 and pout == 0):
        return "gratuit"
    return f"${pin:.2f} / ${pout:.2f}"

def call_model(model_id, question):
    """Retourne (text, elapsed, error, cost_usd, tokens_str)."""
    start = time.time()
    if model_id.startswith("ollama/"):
        payload = {"model": model_id.split("/", 1)[1], "messages": [{"role": "user", "content": question}], "stream": False}
        url = "http://localhost:11434/api/chat"
        headers = {"Content-Type": "application/json"}
    else:
        payload = {"model": model_id, "messages": [{"role": "user", "content": question}], "temperature": 0.3, "max_tokens": 800, "usage": {"include": True}}
        url = "https://openrouter.ai/api/v1/chat/completions"
        headers = {"Content-Type": "application/json", "Authorization": f"Bearer {API_KEY}", "HTTP-Referer": "http://localhost", "X-Title": "Model Arena"}
    try:
        req = urllib.request.Request(url, data=json.dumps(payload).encode(), headers=headers, method="POST")
        with urllib.request.urlopen(req, timeout=120) as r:
            data = json.loads(r.read().decode())
        if model_id.startswith("ollama/"):
            text = data.get("message", {}).get("content", "")
            # ollama renvoie prompt_eval_count / eval_count
            pin_tok = data.get("prompt_eval_count", 0)
            pout_tok = data.get("eval_count", 0)
        else:
            choices = data.get("choices") or []
            msg = (choices[0].get("message") if choices else None) or {}
            text = msg.get("content")
            if not text:
                # certains modèles renvoient content=null (raisonnement/tool-call/refus)
                reason = (choices[0].get("finish_reason") if choices else None) or "réponse vide"
                text = f"[le modèle n'a renvoyé aucun texte — finish_reason: {reason}]"
        text = (text or "").strip() or "(réponse vide)"
        # coût réel via usage renvoyé par OpenRouter
        cost = 0.0; tok_str = ""
        if not model_id.startswith("ollama/"):
            usage = data.get("usage", {}) or {}
            pin_tok = usage.get("prompt_tokens", 0) or 0
            pout_tok = usage.get("completion_tokens", 0) or 0
            pr = PRICES.get(model_id)
            if pr and pr[0] is not None:
                cost = (pin_tok / 1_000_000) * pr[0] + (pout_tok / 1_000_000) * pr[1]
            tok_str = f"{pin_tok}+{pout_tok} tok"
        else:
            tok_str = f"{pin_tok}+{pout_tok} tok"
        return text.strip(), f"{time.time()-start:.1f}s", None, cost, tok_str
    except urllib.error.HTTPError as e:
        body = e.read().decode()[:300]
        return "", f"{time.time()-start:.1f}s", f"HTTP {e.code}: {body}", 0.0, ""
    except Exception as e:
        return "", f"{time.time()-start:.1f}s", str(e)[:300], 0.0, ""

def limit_sentences(text, n=3):
    import re
    parts = re.split(r'(?<=[.!?])\s+', text)
    out = " ".join(parts[:n]).strip()
    return out if out else text[:300]

def fmt_cost(cost, mid):
    if cost is None:
        return "—"
    if cost == 0:
        return "0"
    # affichage en $ avec assez de décimales pour les petits montants
    if cost < 0.01:
        return f"${cost:.6f}"
    return f"${cost:.4f}"

HTML = r"""<!DOCTYPE html>
<html lang="fr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Model Arena</title>
<style>
:root{--bg:#0b0f14;--fg:#e8eef4;--muted:#6b7b8c;--accent:#ffd200;--card:#121820;--border:#233040;--err:#ff6b6b;--ok:#8fd694}
*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;background:var(--bg);color:var(--fg);min-height:100vh}
header{padding:1.1rem 1.6rem;background:#0e141b;border-bottom:1px solid var(--border);display:flex;align-items:baseline;gap:1rem;flex-wrap:wrap}
h1{margin:0;font-size:1.35rem;color:var(--accent)}.sub{color:var(--muted);font-size:.85rem}
main{max-width:1400px;margin:0 auto;padding:1.5rem}
.qbar{display:flex;gap:.75rem;margin-bottom:1.2rem}
input.q{flex:1;padding:.85rem 1.1rem;background:#0e141b;border:1px solid var(--border);color:var(--fg);border-radius:8px;font-size:1.05rem;outline:none}
input.q:focus{border-color:var(--accent)}
button{padding:.85rem 1.5rem;background:var(--accent);color:#0b0f14;border:none;border-radius:8px;font-weight:700;cursor:pointer;font-size:1rem;transition:opacity .15s}
button:hover{opacity:.9}button:disabled{opacity:.45;cursor:not-allowed}
#rnd{background:#0e141b;border:1px solid var(--accent);color:var(--accent)}
.status{color:var(--muted);font-size:.85rem;min-height:1.3em;margin-bottom:1rem}
.head,.row{display:grid;grid-template-columns:44px 230px 120px 75px 70px 1fr;gap:1rem;align-items:start}
.head{padding:.5rem 1rem;color:var(--accent);font-weight:600;font-size:.76rem;text-transform:uppercase;letter-spacing:.03em}
.grid{display:flex;flex-direction:column;gap:.8rem}
.row{background:var(--card);border:1px solid var(--border);border-radius:10px;padding:.9rem 1rem;transition:opacity .15s,border-color .15s}
.row.paused{opacity:.42;border-style:dashed}
.mh{display:flex;flex-direction:column;gap:.4rem}
.mtop{display:flex;gap:.45rem;align-items:center}
select{flex:1;padding:.6rem .7rem;background:#0e141b;border:1px solid var(--border);color:var(--fg);border-radius:6px;font-size:.9rem;outline:none;min-width:0}
select:focus{border-color:var(--accent)}
.tog{flex-shrink:0;width:34px;height:34px;padding:0;background:#0e141b;border:1px solid var(--border);color:var(--fg);border-radius:6px;font-size:1rem;cursor:pointer;display:flex;align-items:center;justify-content:center}
.tog.on{border-color:var(--ok);color:var(--ok)}
.tog.off{color:var(--muted)}
.rm{flex-shrink:0;width:34px;height:34px;padding:0;background:#0e141b;border:1px solid var(--border);color:var(--muted);border-radius:6px;font-size:.9rem;cursor:pointer;display:flex;align-items:center;justify-content:center}
.rm:hover{color:var(--err);border-color:var(--err)}
.rm:disabled{opacity:.25;cursor:not-allowed}
.addrow{margin-top:.8rem;width:100%;background:#0e141b;border:1px dashed var(--border);color:var(--accent);padding:.8rem;border-radius:10px;cursor:pointer;font-weight:700;font-size:.95rem;transition:border-color .15s}
.addrow:hover{border-color:var(--accent)}
.mid{color:var(--muted);font-size:.7rem;overflow-wrap:anywhere}
.price{color:var(--ok);font-family:ui-monospace,monospace;font-size:.8rem;padding-top:.55rem;white-space:nowrap}
.cost{color:#7fd0ff;font-family:ui-monospace,monospace;font-size:.82rem;padding-top:.55rem;white-space:nowrap}
.cost.zero{color:var(--ok)}
.tm{color:var(--accent);font-family:ui-monospace,monospace;font-variant-numeric:tabular-nums;font-size:.9rem;padding-top:.55rem;white-space:nowrap}
.rank{color:var(--accent);font-weight:800;font-size:1.05rem;padding-top:.42rem;text-align:center}
.resp{line-height:1.55;font-size:.95rem;overflow-wrap:anywhere;padding-top:.15rem}
.resp.pending{color:var(--muted);font-style:italic}.resp.error{color:var(--err)}
@media(max-width:900px){.head{display:none}.row{grid-template-columns:1fr;gap:.5rem}.tm,.price,.cost{padding-top:0}}
</style></head><body>
<header><h1>🏟️ Model Arena</h1><span class="sub">Question → modèles actifs en direct · prix /1M (in/out) · coût réel de chaque réponse · ▶/⏸ par modèle</span></header>
<main>
  <div class="qbar">
    <input class="q" id="q" placeholder="Ta question… puis Entrée ou Lancer" autocomplete="off">
    <button id="run" onclick="run()">Lancer</button>
    <button id="rnd" onclick="randomQ()" title="Insérer une question aléatoire">🎲 Random</button>
  </div>
  <div class="status" id="status">Prêt.</div>
  <div class="head"><div>Rang</div><div>Modèle (▶ = actif)</div><div>Prix /1M (in/out)</div><div>Coût</div><div>Vitesse</div><div>Réponse</div></div>
  <div class="grid" id="grid"></div>
  <button class="addrow" id="addbtn" onclick="addRow()">＋ Ajouter un modèle</button>
</main>
<script>
const CATALOG = __CATALOG__;
const DEFAULTS = __DEFAULTS__;
const grid = document.getElementById('grid');
const q = document.getElementById('q');
const btn = document.getElementById('run');
const statusEl = document.getElementById('status');
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const RANDOM_QS = [
  "Explique la différence entre latence et débit réseau en 3 phrases.",
  "Planifie un lancement de produit en 4 étapes avec dépendances, sortie en JSON strict (clés: steps, depends_on).",
  "Écris une fonction Python qui déduplique une liste en gardant l'ordre, et explique sa complexité en 1 phrase.",
  "Quel est le résultat de 17 × 23 ? Réponds uniquement par le nombre.",
  "Donne 3 risques d'un projet de migration cloud, avec une mitigation concrète pour chacun.",
  "Corrige cette phrase et explique l'erreur en 1 phrase : « Les données est sauvegardé. »",
  "Écris un email professionnel de 3 phrases pour reporter une réunion à la semaine prochaine.",
  "Compare REST et GraphQL en 3 points clés.",
  "Génère un mot de passe de 16 caractères (majuscule, minuscule, chiffre, symbole) et explique la règle.",
  "Traduis en anglais : « Nous livrons vendredi, sauf imprévu. »",
  "Explique le théorème de Pythagore à un enfant de 10 ans, en 3 phrases.",
  "Liste 5 façons concrètes de réduire les coûts d'une infrastructure cloud.",
  "Écris un test unitaire pytest pour une fonction add(a, b) qui additionne deux nombres.",
  "Que signifie « idempotent » pour une API ? Donne un exemple en 3 phrases.",
  "Détecte et corrige le bug en 3 phrases : for i in range(len(lst)): print(lst[i+1])",
  "Rédige un tweet de moins de 280 caractères annonçant un nouveau service de livraison le jour même.",
  "Résume l'idée de l'intégration continue en 3 phrases pour un non-technicien.",
  "Classe ces langages par ordre de popularité estimée (Python, Rust, Go, PHP) et justifie brièvement."
];
function randomQ(){
  const idx = Math.floor(Math.random()*RANDOM_QS.length);
  q.value = RANDOM_QS[idx];
  q.focus();
  statusEl.textContent = '🎲 Question aléatoire insérée — modifie-la ou clique Lancer.';
}

function makeRow(selectedId){
  const row=document.createElement('div');row.className='row';
  const opts = CATALOG.map(([n,id,p])=>`<option value="${esc(id)}" ${id===selectedId?'selected':''}>${esc(n)} — ${esc(p||'—')}</option>`).join('');
  row.innerHTML=`<div class="rank" data-rank>—</div><div class="mh"><div class="mtop"><button class="tog on" title="Pause / Activer">▶</button><select class="sel">${opts}</select><button class="rm" title="Supprimer cette ligne">✕</button></div><div class="mid"></div></div>
    <div class="price" data-price>—</div>
    <div class="cost" data-cost>—</div>
    <div class="tm" data-tm>—</div>
    <div class="resp pending" data-resp>Tape une question pour lancer.</div>`;
  const tog=row.querySelector('.tog');
  tog.addEventListener('click',()=>{
    const paused=row.classList.toggle('paused');
    tog.classList.toggle('on',!paused);
    tog.classList.toggle('off',paused);
    tog.textContent=paused?'⏸':'▶';
    updateStatus();
  });
  row.querySelector('.rm').addEventListener('click',()=>{
    if(grid.querySelectorAll('.row').length<=1){return;}
    row.remove();updateStatus();refreshRemove();
  });
  const s=row.querySelector('.sel');
  const pr=row.querySelector('[data-price]');
  const upd=()=>{
    row.querySelector('.mid').textContent=s.value;
    const opt=CATALOG.find(e=>e[1]===s.value);
    pr.textContent = opt ? (opt[2]||'—') : '—';
  };
  s.addEventListener('change',upd);upd();
  return row;
}

function refreshRemove(){
  const n=grid.querySelectorAll('.row').length;
  grid.querySelectorAll('.rm').forEach(b=>{b.disabled = n<=1;});
}

function addRow(selectedId){
  grid.appendChild(makeRow(selectedId || (CATALOG[0] && CATALOG[0][1])));
  refreshRemove();updateStatus();
}

function buildRows(){
  grid.innerHTML='';
  DEFAULTS.forEach(id=>grid.appendChild(makeRow(id)));
  refreshRemove();updateStatus();
}

function activeRows(){ return [...grid.querySelectorAll('.row')].filter(r=>!r.classList.contains('paused')); }
function updateStatus(){
  const n=activeRows().length;
  statusEl.textContent = n===0 ? '⚠ Aucun modèle actif — clique ▶ pour en activer.' : `Prêt · ${n} modèle(s) actif(s).`;
}
function reorder(){
  const rows=[...grid.querySelectorAll('.row')];
  const resp=rows.filter(r=>r.dataset.sec!==undefined);
  const pend=rows.filter(r=>r.dataset.sec===undefined);
  resp.sort((a,b)=>parseFloat(a.dataset.sec)-parseFloat(b.dataset.sec));
  resp.forEach((r,i)=>{
    const el=r.querySelector('[data-rank]');
    el.textContent = i===0?'🥇':i===1?'🥈':i===2?'🥉':String(i+1);
  });
  pend.forEach(r=>{r.querySelector('[data-rank]').textContent='—';});
  [...resp,...pend].forEach(r=>grid.appendChild(r));
}

async function run(){
  const question=q.value.trim();
  if(!question){q.focus();return;}
  const rows=activeRows();
  if(rows.length===0){updateStatus();return;}
  const ids=rows.map(r=>r.querySelector('.sel').value);
  grid.querySelectorAll('.row').forEach(r=>{delete r.dataset.sec;r.querySelector('[data-rank]').textContent='—';});
  rows.forEach(r=>{r.querySelector('[data-tm]').textContent='—';const x=r.querySelector('[data-resp]');x.className='resp pending';x.textContent='⏳ …';r.querySelector('[data-cost]').textContent='—';});
  btn.disabled=true;q.disabled=true;statusEl.textContent='Appel de '+ids.length+' modèle(s) en parallèle…';

  const params = new URLSearchParams();
  params.set('q',question);
  ids.forEach(m=>params.append('m',m));

  const es = new EventSource('/ask?'+params.toString());
  let doneCount=0;
  es.onmessage = e=>{
    const d=JSON.parse(e.data);
    if(d.done){es.close();btn.disabled=false;q.disabled=false;q.focus();updateStatus();statusEl.textContent=`✅ Fini (${doneCount}/${ids.length}).`;return;}
    const row=rows[d.idx];if(!row)return;
    row.querySelector('[data-tm]').textContent=d.time;
    const x=row.querySelector('[data-resp]');
    if(d.error){x.className='resp error';x.textContent='❌ '+d.error;}
    else{x.className='resp';x.textContent=d.text + (d.tokens? '  ('+d.tokens+')':'');}
    const costEl=row.querySelector('[data-cost]');
    if(d.error){costEl.textContent='—';costEl.classList.remove('zero');}
    else{costEl.textContent=d.cost;costEl.classList.toggle('zero', d.cost==='0'||d.cost==='gratuit');}
    const sec=parseFloat(d.time);
    row.dataset.sec = (d.error||isNaN(sec)) ? 99999 : sec;
    reorder();
    doneCount++;statusEl.textContent=`⏳ ${doneCount}/${ids.length} réponses reçues…`;
  };
  es.onerror=()=>{es.close();btn.disabled=false;q.disabled=false;statusEl.textContent='⚠ Connexion interrompue.';};
}

q.addEventListener('keydown',e=>{if(e.key==='Enter')run();});
buildRows();q.focus();
</script></body></html>"""

class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/":
            catalog = [[name, mid, price_str(mid)] for name, mid in MODEL_CATALOG]
            html = (HTML.replace("__CATALOG__", json.dumps(catalog))
                        .replace("__DEFAULTS__", json.dumps(DEFAULTS)))
            body = html.encode()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        elif parsed.path == "/ask":
            self.handle_ask(parse_qs(parsed.query))
        else:
            self.send_response(404); self.end_headers(); self.wfile.write(b"not found")

    def handle_ask(self, params):
        question = (params.get("q") or [""])[0].strip()
        models = params.get("m", [])
        if not question or not models:
            self.send_response(400); self.end_headers(); return
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream")
        self.send_header("Cache-Control", "no-cache")
        self.send_header("Connection", "keep-alive")
        self.end_headers()
        q_out = queue.Queue()
        def worker(idx, mid):
            try:
                text, t, err, cost, toks = call_model(mid, question)
                q_out.put({"idx": idx, "time": t,
                           "text": limit_sentences(text) if not err else "",
                           "error": err, "cost": fmt_cost(cost, mid), "tokens": toks})
            except Exception as e:
                q_out.put({"idx": idx, "time": "—", "text": "", "error": str(e)[:200], "cost": "—", "tokens": ""})
        threads = [threading.Thread(target=worker, args=(i, m), daemon=True) for i, m in enumerate(models)]
        for t in threads: t.start()
        received = 0
        try:
            while received < len(models):
                try:
                    item = q_out.get(timeout=130)
                except queue.Empty:
                    break
                received += 1
                self.wfile.write(f"data: {json.dumps(item)}\n\n".encode())
                self.wfile.flush()
            self.wfile.write(f"data: {json.dumps({'done': True})}\n\n".encode())
            self.wfile.flush()
        except (BrokenPipeError, ConnectionResetError):
            pass

if __name__ == "__main__":
    if not API_KEY:
        print("⚠ OPENROUTER_API_KEY introuvable — les modèles OpenRouter échoueront.")
    print("⏳ Récupération des prix…", end=" ", flush=True)
    fetch_prices()
    print("OK")
    print("🏟️  Model Arena prêt sur  http://localhost:8765  (Ctrl+C pour arrêter)")
    ThreadingHTTPServer(("0.0.0.0", 8765), Handler).serve_forever()