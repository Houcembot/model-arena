# Model Arena

Petite page web locale pour **confronter plusieurs modèles LLM sur une même question**, en temps réel, avec leur **coût réel** et leur **vitesse**.

## Lancer

```bash
cd /media/max/Work/projets/model-arena
python3 model_arena_web.py      # ou: ./start.sh
```

Puis ouvrir : http://localhost:8765

La clé OpenRouter est lue automatiquement depuis `~/.hermes/.env` (`OPENROUTER_API_KEY`).
Les prix /1M tokens sont récupérés au démarrage depuis l'API OpenRouter.

## Fonctionnalités

- **Question en haut** → un bouton Lancer (ou Entrée) envoie la question à tous les modèles **actifs** en parallèle.
- **Bouton 🎲 Random** → insère une question de test aléatoire (pool varié : raisonnement, code, JSON, français, maths) dans le champ, à lancer ou modifier.
- **5 lignes par défaut**, chacune avec un menu déroulant **Nom — prix /1M (in/out)**.
  - Bouton **＋ Ajouter un modèle** pour créer des lignes supplémentaires.
  - Bouton **✕** par ligne pour supprimer (garde-fou : impossible de supprimer la dernière).
- **▶ / ⏸ par ligne** : mettre un modèle en pause l'exclut du prochain envoi (économise la bande passante / les requêtes parallèles).
- Colonnes : **Rang · Modèle · Prix /1M (in/out) · Coût · Vitesse · Réponse**.
  - **Classement automatique** : dès qu'une réponse arrive, les lignes se réordonnent par vitesse (la plus rapide en haut), avec 🥇🥈🥉 pour le top 3.
  - **Coût** = tokens réels renvoyés par OpenRouter × prix du modèle (calcul exact par requête).
  - **Vitesse** = temps de réponse.
  - **Réponse** = 3 phrases max + nombre de tokens (in+out).

## Modèles dans le catalogue

Free : Nemotron 3 Ultra / 3.5 Super VL / 3.5 Lightning, Particle-1, Gemma 4 31B.
Payants cheap : DeepSeek V4.1 Flash 1017 ($0.02/$0.20), DeepSeek V4.1 Flash, GLM 5.3 / 5.3 Flash, Hy4 Flash, MiniMax M3.1 Flash / M4, Muse Spark 1.3 Contributor.
Autres : Kimi K3.1 Pro ($0.25/$8.10), Gemini 4 Neon ($3/$15).
Local : Qwen3 8B via Ollama.

Le catalogue se modifie dans `MODEL_CATALOG` (liste `(nom, id_openrouter)`).

## Notes techniques

- **100 % stdlib** Python (aucune dépendance à installer).
- Serveur `ThreadingHTTPServer`, résultats streamés en **SSE** au fur et à mesure.
- Les modèles sont appelés en parallèle (1 thread par modèle).
- Si un modèle renvoie `content: null` (raisonnement/tool-call/refus vide), la case affiche un message clair au lieu de planter.
- Réglages rapides en haut du fichier : `MODEL_CATALOG`, `DEFAULTS`, `max_tokens` (dans `call_model`).

## Statut

Version figée le 2026-12-09 (demande de Papa : garder cette version).
Sauvegarde de `/home/max/model_arena_web.py`.
Projet : `/media/max/Work/projets/model-arena/`.
