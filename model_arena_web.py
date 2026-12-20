#!/usr/bin/env python3
"""
Model Arena — Local Zero-Dependency Server (Python stdlib only).

Serves the static web UI and provides an optional local bridge for:
  - Auto-detected local Ollama models (http://127.0.0.1:11434)
  - Optional server-side OPENROUTER_API_KEY (loaded from environment or local .env)

Security defaults:
  - Binds to 127.0.0.1:8765 by default (override with HOST / PORT env vars)
  - Never exposes API keys to the client
"""

import json
import mimetypes
import os
import time
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

ROOT_DIR = Path(__file__).resolve().parent


def load_dotenv(env_path: Path) -> None:
    if not env_path.is_file():
        return
    try:
        for raw in env_path.read_text(encoding="utf-8").splitlines():
            line = raw.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = val
    except OSError:
        pass


load_dotenv(ROOT_DIR / ".env")

HOST = os.environ.get("HOST", "127.0.0.1")
PORT = int(os.environ.get("PORT", "8765"))
OLLAMA_HOST = os.environ.get("OLLAMA_HOST", "http://127.0.0.1:11434").rstrip("/")
OPENROUTER_API_KEY = os.environ.get("OPENROUTER_API_KEY", "").strip()

PRICES_CACHE = {}


def fetch_openrouter_prices() -> None:
    try:
        req = urllib.request.Request(
            "https://openrouter.ai/api/v1/models",
            headers={"User-Agent": "ModelArena/2.0"},
        )
        with urllib.request.urlopen(req, timeout=15) as r:
            data = json.loads(r.read().decode("utf-8")).get("data", [])
        for m in data:
            mid = m.get("id")
            p = m.get("pricing") or {}
            try:
                pin = float(p.get("prompt", 0)) * 1_000_000
                pout = float(p.get("completion", 0)) * 1_000_000
                if mid and pin >= 0 and pout >= 0:
                    PRICES_CACHE[mid] = (pin, pout)
            except (TypeError, ValueError):
                continue
    except Exception:
        pass


def detect_ollama_models() -> list[str]:
    try:
        with urllib.request.urlopen(f"{OLLAMA_HOST}/api/tags", timeout=1.5) as r:
            data = json.loads(r.read().decode("utf-8"))
        return [m["name"] for m in data.get("models", []) if m.get("name")]
    except Exception:
        return []


def call_model(model_id: str, question: str) -> dict:
    start = time.time()
    if model_id.startswith("ollama/"):
        ollama_model = model_id.split("/", 1)[1]
        payload = {
            "model": ollama_model,
            "messages": [{"role": "user", "content": question}],
            "stream": False,
        }
        req = urllib.request.Request(
            f"{OLLAMA_HOST}/api/chat",
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=120) as r:
            data = json.loads(r.read().decode("utf-8"))
        text = (data.get("message") or {}).get("content", "").strip() or "(empty response)"
        pin_tok = data.get("prompt_eval_count", 0) or 0
        pout_tok = data.get("eval_count", 0) or 0
        return {
            "text": text,
            "sec": round(time.time() - start, 3),
            "cost": 0.0,
            "tokens": f"{pin_tok}→{pout_tok} tok" if (pin_tok or pout_tok) else "",
        }

    if not OPENROUTER_API_KEY:
        return {"error": "No server-side OPENROUTER_API_KEY configured."}

    payload = {
        "model": model_id,
        "messages": [{"role": "user", "content": question}],
        "temperature": 0.3,
        "max_tokens": 900,
        "usage": {"include": True},
    }
    req = urllib.request.Request(
        "https://openrouter.ai/api/v1/chat/completions",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            "HTTP-Referer": f"http://{HOST}:{PORT}",
            "X-Title": "Model Arena",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=120) as r:
        data = json.loads(r.read().decode("utf-8"))

    choices = data.get("choices") or []
    msg = (choices[0].get("message") if choices else None) or {}
    text = msg.get("content")
    if not text:
        reason = (choices[0].get("finish_reason") if choices else None) or "empty"
        text = f"[Model returned no text — finish_reason: {reason}]"

    usage = data.get("usage") or {}
    pin_tok = usage.get("prompt_tokens", 0) or 0
    pout_tok = usage.get("completion_tokens", 0) or 0
    cost = 0.0
    if model_id in PRICES_CACHE:
        pin, pout = PRICES_CACHE[model_id]
        cost = (pin_tok / 1_000_000) * pin + (pout_tok / 1_000_000) * pout

    return {
        "text": text.strip(),
        "sec": round(time.time() - start, 3),
        "cost": cost,
        "tokens": f"{pin_tok}→{pout_tok} tok" if (pin_tok or pout_tok) else "",
    }


class ArenaHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

    def _send_json(self, code: int, payload: dict) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _serve_static(self, rel_path: str) -> None:
        if rel_path in ("", "/"):
            rel_path = "index.html"
        elif rel_path in ("/admin", "/admin/"):
            rel_path = "admin/index.html"
        rel_path = rel_path.lstrip("/")
        # Only expose index.html, admin/index.html and assets/*
        if rel_path not in ("index.html", "admin/index.html") and not rel_path.startswith("assets/"):
            self.send_error(404)
            return
        target = (ROOT_DIR / rel_path).resolve()
        if not str(target).startswith(str(ROOT_DIR)) or not target.is_file():
            self.send_error(404)
            return
        ctype, _ = mimetypes.guess_type(str(target))
        if target.suffix == ".woff2":
            ctype = "font/woff2"
        body = target.read_bytes()
        self.send_response(200)
        if ctype and (ctype.startswith("text/") or ctype in ("application/javascript", "application/json")):
            self.send_header("Content-Type", f"{ctype}; charset=utf-8")
        else:
            self.send_header("Content-Type", ctype or "application/octet-stream")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/api/config":
            self._send_json(
                200,
                {
                    "hasServerKey": bool(OPENROUTER_API_KEY),
                    "ollamaModels": detect_ollama_models(),
                },
            )
            return
        self._serve_static(path)

    def do_POST(self):
        path = urlparse(self.path).path
        if path != "/api/ask":
            self._send_json(404, {"error": "Not found"})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(min(length, 256_000))
            body = json.loads(raw.decode("utf-8"))
        except Exception:
            self._send_json(400, {"error": "Invalid JSON body"})
            return

        model_id = str(body.get("model") or "").strip()
        question = str(body.get("question") or "").strip()
        if not model_id or not question:
            self._send_json(400, {"error": "Missing model or question"})
            return

        try:
            res = call_model(model_id, question)
            self._send_json(200 if "error" not in res else 400, res)
        except urllib.error.HTTPError as e:
            detail = e.read().decode("utf-8", errors="replace")[:300]
            self._send_json(502, {"error": f"HTTP {e.code}: {detail}"})
        except Exception as e:
            self._send_json(500, {"error": str(e)[:300]})


if __name__ == "__main__":
    if OPENROUTER_API_KEY:
        fetch_openrouter_prices()
    ollama = detect_ollama_models()
    print(f"Model Arena server ready at http://{HOST}:{PORT}")
    print(f"  Server OpenRouter key : {'configured' if OPENROUTER_API_KEY else 'not set (BYOK / Demo Mode in browser)'}")
    print(f"  Local Ollama models   : {len(ollama)} detected")
    ThreadingHTTPServer((HOST, PORT), ArenaHandler).serve_forever()
