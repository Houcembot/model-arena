// Curated fallback models, quiz packs, random prompts, and Demo Mode simulations.
// Zero API keys here — Demo Mode lets visitors test the UX immediately without credentials.

window.ARENA_DATA = {
  fallbackModels: [
    { id: "nvidia/nemotron-3-ultra-550b-a55b:free", name: "Nemotron 3 Ultra", pin: 0, pout: 0, tier: "free" },
    { id: "google/gemma-4-31b-it:free", name: "Gemma 4 31B", pin: 0, pout: 0, tier: "free" },
    { id: "meta-llama/llama-3.3-70b-instruct:free", name: "Llama 3.3 70B", pin: 0, pout: 0, tier: "free" },
    { id: "qwen/qwen3-32b:free", name: "Qwen3 32B", pin: 0, pout: 0, tier: "free" },
    { id: "mistralai/mistral-small-3.1-24b-instruct:free", name: "Mistral Small 3.1", pin: 0, pout: 0, tier: "free" },
    { id: "deepseek/deepseek-chat-v3-0324", name: "DeepSeek V3", pin: 0.14, pout: 0.28, tier: "budget" },
    { id: "google/gemini-2.5-flash", name: "Gemini 2.5 Flash", pin: 0.15, pout: 0.60, tier: "budget" },
    { id: "openai/gpt-4o-mini", name: "GPT-4o Mini", pin: 0.15, pout: 0.60, tier: "budget" },
    { id: "qwen/qwen-2.5-72b-instruct", name: "Qwen 2.5 72B", pin: 0.12, pout: 0.39, tier: "budget" },
    { id: "anthropic/claude-sonnet-4", name: "Claude Sonnet 4", pin: 3.00, pout: 15.00, tier: "flagship" },
    { id: "openai/gpt-4.1", name: "GPT-4.1", pin: 2.00, pout: 8.00, tier: "flagship" },
    { id: "google/gemini-2.5-pro", name: "Gemini 2.5 Pro", pin: 1.25, pout: 10.00, tier: "flagship" }
  ],

  randomPrompts: {
    en: [
      "Explain the difference between latency and throughput in 3 crisp sentences with a concrete analogy.",
      "Find and fix the bug in this Python code, then explain why in one line:\n```python\nfor i in range(len(items)):\n    print(items[i + 1])\n```",
      "A bat and a ball cost $1.10 in total. The bat costs $1.00 more than the ball. How much does the ball cost? Show the math in 2 lines.",
      "Output valid JSON only (no markdown wrapper) for a 3-step product launch plan with keys: steps, owner, risk.",
      "Write a polite 3-sentence email rescheduling tomorrow's client review to Friday at 10:00.",
      "Compare SQLite and PostgreSQL for a solo SaaS MVP: 3 pros, 3 tradeoffs, 1 clear recommendation.",
      "What does 'idempotent' mean in REST APIs? Give one real-world payment example.",
      "Write a Python function `dedupe_keep_order(seq)` and state its time and space complexity."
    ],
    fr: [
      "Explique la différence entre latence et débit réseau en 3 phrases claires avec une analogie concrète.",
      "Trouve et corrige le bug dans ce code Python, puis explique pourquoi en une ligne :\n```python\nfor i in range(len(items)):\n    print(items[i + 1])\n```",
      "Une raquette et une balle coûtent 1,10 € ensemble. La raquette coûte 1,00 € de plus que la balle. Combien coûte la balle ? Montre le calcul en 2 lignes.",
      "Retourne uniquement un JSON valide pour un lancement produit en 3 étapes (clés : steps, owner, risk).",
      "Rédige un email professionnel de 3 phrases pour décaler la réunion client de demain à vendredi 10h.",
      "Compare SQLite et PostgreSQL pour un SaaS solo : 3 avantages, 3 limites, 1 recommandation franche.",
      "Que signifie « idempotent » pour une API REST ? Donne un exemple concret de paiement.",
      "Écris une fonction Python `dedupe_keep_order(seq)` et donne sa complexité temps/mémoire."
    ]
  },

  quizPacks: [
    {
      id: "general",
      rounds: 3,
      en: {
        title: "Quick 3-Round Mix",
        desc: "Logic trap, code debugging, and clear explanation — fast signal on overall sharpness.",
        questions: [
          "A bat and a ball cost $1.10 in total. The bat costs $1.00 more than the ball. How much does the ball cost? Keep it brief.",
          "Fix the bug in `for i in range(len(arr)): print(arr[i + 1])` and state the root cause in one sentence.",
          "Explain why HTTPS matters to a non-technical shop owner in 3 short sentences."
        ]
      },
      fr: {
        title: "Mix Express (3 manches)",
        desc: "Piège logique, debug code et vulgarisation — idéal pour jauger rapidement un modèle.",
        questions: [
          "Une raquette et une balle coûtent 1,10 € en tout. La raquette coûte 1,00 € de plus que la balle. Quel est le prix de la balle ? Sois bref.",
          "Corrige le bug dans `for i in range(len(arr)): print(arr[i + 1])` et explique la cause en une phrase.",
          "Explique l'intérêt du HTTPS à un commerçant non-technique en 3 phrases courtes."
        ]
      }
    },
    {
      id: "coding",
      rounds: 3,
      en: {
        title: "Coding & Precision",
        desc: "Clean code, edge cases, and strict format adherence.",
        questions: [
          "Write a Python function `dedupe_keep_order(items)` without external libraries, and state its Big-O complexity.",
          "Return strictly valid JSON describing 3 deployment checks with keys: `name`, `command`, `blocking` (boolean).",
          "What's wrong with storing API keys in frontend JavaScript? Give 2 risks and the exact fix."
        ]
      },
      fr: {
        title: "Code & Précision",
        desc: "Code propre, cas limites et respect strict du format.",
        questions: [
          "Écris une fonction Python `dedupe_keep_order(items)` sans librairie externe et précise sa complexité Big-O.",
          "Renvoie uniquement un JSON valide décrivant 3 vérifications de déploiement (clés : `name`, `command`, `blocking`).",
          "Quel est le danger de mettre une clé API dans du JavaScript frontend ? Donne 2 risques et la bonne solution."
        ]
      }
    },
    {
      id: "reasoning",
      rounds: 3,
      en: {
        title: "Reasoning Traps",
        desc: "Classic intuition traps that separate sharp thinkers from fast guessers.",
        questions: [
          "If 5 machines take 5 minutes to make 5 widgets, how long do 100 machines take to make 100 widgets?",
          "You overtake the person in 2nd place in a race. What position are you in now? One sentence.",
          "A lily pad doubles in size every day. On day 48 it covers the whole pond. Which day did it cover half?"
        ]
      },
      fr: {
        title: "Pièges de Logique",
        desc: "Les pièges classiques qui séparent les vrais raisonneurs des réponses réflexes.",
        questions: [
          "Si 5 machines mettent 5 minutes pour fabriquer 5 pièces, combien de temps mettent 100 machines pour fabriquer 100 pièces ?",
          "Dans une course, tu doubles la personne en 2e position. À quelle place es-tu maintenant ? Une phrase.",
          "Un nénuphar double de taille chaque jour. Au jour 48 il couvre tout l'étang. Quel jour couvrait-il la moitié ?"
        ]
      }
    },
    {
      id: "writing",
      rounds: 3,
      en: {
        title: "Writing & Clarity",
        desc: "Concision, tone control, and zero corporate fluff.",
        questions: [
          "Rewrite this without jargon in 2 sentences: 'We are leveraging synergistic paradigms to optimize cross-functional deliverables.'",
          "Write a 1-paragraph launch announcement for a free open-source tool that benchmarks AI models side-by-side.",
          "Give 3 blunt reasons why most side projects fail to get their first 100 users."
        ]
      },
      fr: {
        title: "Rédaction & Clarté",
        desc: "Concision, justesse du ton et zéro langue de bois.",
        questions: [
          "Réécris sans jargon en 2 phrases : « Nous mobilisons des synergies transverses pour optimiser nos livrables agiles. »",
          "Rédige un court paragraphe d'annonce pour un outil open-source gratuit qui compare des modèles IA côte à côte.",
          "Donne 3 raisons franches pour lesquelles la plupart des side-projects n'atteignent pas leurs 100 premiers utilisateurs."
        ]
      }
    }
  ],

  // Realistic simulated answers for Demo Mode (EN + FR)
  demoProfiles: [
    {
      delayMs: [780, 1280],
      tokens: [34, 72],
      style: "concise",
      answers: {
        en: {
          bat: "The ball costs **$0.05**.\n\n- Let ball = `x`, bat = `x + 1.00`\n- `2x + 1.00 = 1.10` → `x = 0.05` (bat is `$1.05`).",
          bug: "Accessing `arr[i + 1]` throws an `IndexError` on the last iteration.\n\n```python\nfor i in range(len(arr) - 1):\n    print(arr[i + 1])\n```",
          https: "HTTPS encrypts data between your customer's browser and your store so nobody on the network can read passwords or card details. It also proves your site is genuine, avoiding scary browser warnings. That trust directly protects your sales.",
          generic: "**Direct take:** Here is a crisp, structured answer focused on practical tradeoffs.\n\n- **Core point**: start with the simplest working baseline before optimizing.\n- **Watch out for**: hidden edge cases when scaling from 1 to 100 inputs.\n- **Next step**: measure latency and accuracy on your real prompts, not synthetic benchmarks."
        },
        fr: {
          bat: "La balle coûte **0,05 €** (5 centimes).\n\n- Balle = `x`, raquette = `x + 1,00`\n- `2x + 1,00 = 1,10` → `x = 0,05 €` (et la raquette coûte `1,05 €`).",
          bug: "L'accès `arr[i + 1]` déclenche une `IndexError` sur le dernier élément.\n\n```python\nfor i in range(len(arr) - 1):\n    print(arr[i + 1])\n```",
          https: "Le HTTPS chiffre les échanges entre le navigateur du client et votre boutique : personne sur le réseau ne peut lire les mots de passe ni les cartes bancaires. Il prouve aussi que le site est authentique et évite l'alerte rouge du navigateur. Sans ça, les clients partent.",
          generic: "**Réponse directe :**\n\n- **Essentiel** : partir de la version la plus simple qui fonctionne avant d'optimiser.\n- **Point de vigilance** : vérifier les cas limites dès la mise en pratique.\n- **Action** : mesurer vitesse et pertinence sur vos vrais cas d'usage."
        }
      }
    },
    {
      delayMs: [1100, 1750],
      tokens: [38, 118],
      style: "thorough",
      answers: {
        en: {
          bat: "**$0.05** (5 cents).\n\nIf the ball were $0.10, the bat ($1.00 more) would be $1.10, making the total $1.20. Solving `b + (b + 1.00) = 1.10` gives `b = $0.05` and bat = `$1.05`.",
          bug: "**Root cause:** Off-by-one out-of-bounds index when `i == len(arr) - 1`.\n\n```python\n# Option 1: iterate from index 1\nfor item in arr[1:]:\n    print(item)\n```\nIterating the slice directly avoids manual index arithmetic altogether.",
          https: "Think of HTTPS as a **sealed envelope with an ID stamp**:\n\n1. **Privacy**: card numbers and logins are scrambled in transit.\n2. **Authenticity**: customers know they are truly on your shop, not a lookalike.\n3. **Visibility**: browsers flag non-HTTPS sites as *Not Secure*, which hurts trust and Google ranking.",
          generic: "Here is a structured breakdown covering both fundamentals and edge cases:\n\n1. **Definition**: isolate the single variable that actually drives user-perceived quality.\n2. **Practical example**: compare real inputs side-by-side before locking in a vendor.\n3. **Tradeoff**: cheaper models often match flagships on clear, well-scoped prompts—test before paying 20× more."
        },
        fr: {
          bat: "**0,05 €** (5 centimes).\n\nSi la balle coûtait 0,10 €, la raquette (1 € de plus) coûterait 1,10 €, soit 1,20 € au total. En posant `b + (b + 1) = 1,10`, on obtient `b = 0,05 €` et la raquette = `1,05 €`.",
          bug: "**Cause :** dépassement d'indice (*off-by-one*) quand `i == len(arr) - 1`.\n\n```python\nfor item in arr[1:]:\n    print(item)\n```\nParcourir la tranche directement évite toute erreur d'index.",
          https: "Voyez le HTTPS comme une **enveloppe scellée avec cachet officiel** :\n\n1. **Confidentialité** : paiements et identifiants sont illisibles en transit.\n2. **Authenticité** : vos clients savent qu'ils sont bien sur votre boutique.\n3. **Confiance** : les navigateurs affichent *Non sécurisé* sans HTTPS, ce qui fait fuir les acheteurs.",
          generic: "Analyse structurée :\n\n1. **Clarté** : isoler le critère qui fait vraiment la différence sur votre besoin.\n2. **Comparaison réelle** : tester plusieurs modèles côte à côte avant de choisir un abonnement.\n3. **Rapport coût/qualité** : sur des prompts bien cadrés, un modèle gratuit ou économique rivalise souvent avec un modèle 20× plus cher."
        }
      }
    },
    {
      delayMs: [640, 1020],
      tokens: [31, 58],
      style: "fast",
      answers: {
        en: {
          bat: "The ball costs **$0.05** and the bat costs **$1.05** (`$1.05 - $0.05 = $1.00`, sum = `$1.10`).",
          bug: "`arr[i + 1]` overflows on the final element. Fix: `for x in arr[1:]: print(x)`.",
          https: "HTTPS locks customer traffic so hackers on public Wi-Fi cannot steal data. It verifies your store's identity and removes browser security warnings. Without it, shoppers bounce.",
          generic: "Fast summary:\n\n- **What matters**: clarity over verbosity.\n- **Rule of thumb**: verify output structure automatically.\n- **Bottom line**: pick the fastest model that passes your exact test cases."
        },
        fr: {
          bat: "La balle coûte **0,05 €** et la raquette **1,05 €** (`1,05 - 0,05 = 1,00 €`, total = `1,10 €`).",
          bug: "`arr[i + 1]` déborde au dernier tour. Correctif : `for x in arr[1:]: print(x)`.",
          https: "Le HTTPS protège les données clients sur Wi-Fi public, vérifie l'identité de votre boutique et supprime l'alerte de sécurité Chrome. Indispensable pour vendre.",
          generic: "En bref :\n\n- **Priorité** : clarté plutôt que blabla.\n- **Méthode** : juger à l'aveugle sans biais de marque.\n- **Résultat** : garder le modèle le plus rapide qui passe vos vrais tests."
        }
      }
    },
    {
      delayMs: [1450, 2200],
      tokens: [40, 145],
      style: "analytical",
      answers: {
        en: {
          bat: "Let `x` be the price of the ball.\n\n- Equation: `x + (x + 1.00) = 1.10`\n- `2x = 0.10` → **`x = $0.05`**\n\nCheck: `$0.05 + $1.05 = $1.10`, and `$1.05 - $0.05 = $1.00`.",
          bug: "When `i` reaches `len(arr) - 1`, `i + 1` equals `len(arr)`, which is out of bounds and raises `IndexError`.\n\n```python\nfor i in range(len(arr) - 1):\n    print(arr[i + 1])\n```\nIf you don't need the index, `for val in arr[1:]: print(val)` is cleaner and safe even on empty lists.",
          https: "HTTPS protects your shop in three ways:\n\n- **Encryption**: prevents eavesdropping on checkout and login forms.\n- **Integrity**: stops third parties from injecting ads or tampering with pages.\n- **Trust & SEO**: modern browsers warn visitors away from plain HTTP sites.",
          generic: "Breaking this down by decision criteria:\n\n- **Accuracy**: does the model follow every constraint (length, format, edge cases)?\n- **Cost efficiency**: calculate real per-request cost, not just headline `/1M` token prices.\n- **Latency**: sub-2s responses feel interactive; >5s feels sluggish in user-facing apps."
        },
        fr: {
          bat: "Soit `x` le prix de la balle.\n\n- Équation : `x + (x + 1,00) = 1,10`\n- `2x = 0,10` → **`x = 0,05 €`**\n\nVérification : `0,05 € + 1,05 € = 1,10 €`, avec exactement `1,00 €` d'écart.",
          bug: "Quand `i` atteint `len(arr) - 1`, `i + 1` vaut `len(arr)` (hors limites → `IndexError`).\n\n```python\nfor i in range(len(arr) - 1):\n    print(arr[i + 1])\n```\nSi l'indice est inutile, `for val in arr[1:]: print(val)` est plus propre et sûr même sur liste vide.",
          https: "Le HTTPS sécurise votre boutique sur 3 plans :\n\n- **Chiffrement** : protège paniers, formulaires et mots de passe.\n- **Intégrité** : empêche toute modification de vos pages sur le réseau.\n- **Confiance & SEO** : rassure les clients et évite le déclassement Google.",
          generic: "Grille de décision pragmatique :\n\n- **Précision** : le modèle respecte-t-il toutes les consignes sans halluciner ?\n- **Coût réel** : regarder le coût exact par requête, pas seulement le prix affiché par million de tokens.\n- **Latence** : sous 2 s c'est fluide ; au-delà de 5 s l'expérience utilisateur décroche."
        }
      }
    },
    {
      delayMs: [900, 1550],
      tokens: [36, 94],
      style: "direct",
      answers: {
        en: {
          bat: "The ball is **5 cents ($0.05)** — intuitive answer $0.10 is a trap because $1.10 + $0.10 = $1.20.",
          bug: "Off-by-one error: `i + 1` exceeds the last valid index `len(arr) - 1`. Use `for item in arr[1:]: print(item)` instead.",
          https: "HTTPS puts a padlock on every visit to your store: payment info stays private, customers trust the link, and Chrome stops showing a red warning.",
          generic: "Short answer:\n\n- Keep prompts specific and measurable.\n- Compare 3–5 models blindly so brand names don't bias your judgment.\n- Switch to a cheaper model once quality is indistinguishable."
        },
        fr: {
          bat: "La balle vaut **5 centimes (0,05 €)** — le piège classique est 0,10 €, qui donnerait 1,10 € + 0,10 € = 1,20 €.",
          bug: "Erreur d'indice : `i + 1` dépasse `len(arr) - 1`. Remplacez par `for item in arr[1:]: print(item)`.",
          https: "Le HTTPS met un cadenas sur chaque visite : les paiements restent privés, vos clients ont confiance et Chrome n'affiche plus d'alerte rouge.",
          generic: "En pratique :\n\n- Testez avec des prompts précis et mesurables.\n- Comparez 3 à 5 modèles à l'aveugle pour éliminer le biais de marque.\n- Passez sur un modèle moins cher dès que la qualité est équivalente."
        }
      }
    }
  ]
};
