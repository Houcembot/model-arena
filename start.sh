#!/usr/bin/env bash
# Lance Model Arena (http://localhost:8765)
cd "$(dirname "$0")"
exec python3 model_arena_web.py
