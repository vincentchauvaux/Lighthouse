# Lighthouse Watch

Web app de suivi des scores Lighthouse (PageSpeed Insights) pour une liste d'URLs.

## Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4 + composants style shadcn/ui
- Recharts (camemberts donut par catégorie)
- localStorage (v1, sans authentification)

## Fonctionnalités

- Ajout/suppression d'URLs (max 100 — limite app, voir quota ci-dessous)
- Audits manuels : tout auditer, sélection, ou par site
- Résultats sauvegardés en localStorage avec date du dernier audit
- Switch mobile/desktop par ligne
- Scores par catégorie : Performance, Accessibilité, Bonnes pratiques, SEO
- Score moyen (moyenne des 4 catégories)
- Accordéon avec Core Web Vitals, audits échoués et opportunités
- Tri par score ou ordre alphabétique

## Prérequis

1. Node.js 20+
2. Clé API Google Cloud — [PageSpeed Insights API](https://developers.google.com/speed/docs/insights/v5/get-started)

### Obtenir la clé API

1. Créer un projet sur [Google Cloud Console](https://console.cloud.google.com/)
2. Activer **PageSpeed Insights API**
3. Créer une clé API (Credentials → API Key)
4. Restreindre la clé à PageSpeed Insights API uniquement

## Installation

```bash
npm install
cp .env.local.example .env.local
# Éditer .env.local et ajouter PAGESPEED_API_KEY
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

## Scripts

| Commande | Description |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build production |
| `npm run start` | Serveur production |
| `npm run lint` | ESLint |

## Structure

```
src/
  app/api/lighthouse/   # Proxy PageSpeed Insights
  components/           # UI (Dashboard, SiteRow, charts…)
  hooks/                # useSites, useLighthouseResults
  lib/                  # pagespeed, storage, queue
  types/                # Types TypeScript
```

## Phase 2 (prévue)

- Authentification multi-utilisateurs (NextAuth)
- Base de données pour listes personnelles
- Cache serveur avec TTL

## Variables d'environnement

| Variable | Description |
|---|---|
| `PAGESPEED_API_KEY` | Clé API Google PageSpeed Insights |

## Quota API

Google autorise environ **25 000 appels/jour** par projet. Chaque audit consomme **2 appels** (mobile + desktop).

| URLs | Coût « Tout auditer » |
|---|---|
| 15 | 30 appels |
| 100 | 200 appels |
| 500 | 1 000 appels |

La limite de 100 URLs dans l'app est une précaution pour éviter les abus accidentels, pas une restriction Google. Modifiable dans `src/lib/pagespeed.ts` (`MAX_SITES`).
