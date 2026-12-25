# CVForge — Générateur de CV à fort impact

Application **full-stack** pour créer, personnaliser et gérer des CV au design soigné, avec **comptes utilisateurs** et **sauvegarde en base de données**.

## Stack
- **Next.js 14** (App Router) + **TypeScript** — frontend + API dans un seul projet
- **Tailwind CSS** — interface de l'application
- **PostgreSQL** + **Prisma** — base de données et ORM typé
- **Auth.js (NextAuth)** + **bcrypt** — inscription/connexion sécurisées (mots de passe hachés)
- **React Hook Form / Zod** — validation
- **Puppeteer** — export PDF côté serveur (rendu fidèle)
- Polices locales : Manrope, Fraunces, Sora (aucune dépendance réseau)

## Fonctionnalités
- Inscription / connexion par email + mot de passe
- Tableau de bord : liste des CV, création, suppression, export PDF
- Éditeur : formulaire complet, **aperçu en direct**, **sauvegarde automatique**
- **8 modèles** distincts (4 avec photo, 4 sans — la photo n'est affichée que si le modèle s'y prête) :
  `aurora`, `horizon`, `onyx`, `slate`, `editorial`, `chronicle`, `spectrum`, `vertex`
- **12 palettes** de couleurs
- Choix du **domaine d'expertise** (ajuste automatiquement couleur, modèle et intitulé conseillés)
- Export **PDF** propre en A4

## Démarrage rapide

### 1. Pré-requis
- Node.js 20+
- Docker Desktop (pour le démarrage conteneurisé) — ou un PostgreSQL déjà installé

### 2. Installation
```bash
npm install
cp .env.example .env        # puis renseigne NEXTAUTH_SECRET (openssl rand -base64 32)
```

### 3. Base de données
```bash
docker compose up -d db     # lance PostgreSQL sur le port 5434
npx prisma db push          # crée les tables
npm run db:seed             # crée/réinitialise le compte démo : demo@cvforge.app / demo1234
```

### 4. Lancer en développement
```bash
npm run dev                 # http://localhost:3001
```

### 5. Production
```bash
npm run build && npm run start
```

### Démarrage complet avec Docker
Après avoir copié `.env.example` vers `.env` et remplacé `NEXTAUTH_SECRET` par une valeur générée, démarre l'application et PostgreSQL avec :
```bash
docker compose up --build
```
L'application est disponible sur <http://localhost:3001>. Compose attend que PostgreSQL soit prêt, puis l'application crée/met à jour le schéma Prisma au démarrage. Pour arrêter les conteneurs, utilise `docker compose down` ; les données PostgreSQL restent conservées dans le volume `cvforge_db`.

Pour créer ou réinitialiser le compte démo dans cette base, exécute `docker compose exec app npm run db:seed`.

## Variables d'environnement (`.env`)
| Clé | Description |
|-----|-------------|
| `DATABASE_URL` | Chaîne de connexion PostgreSQL |
| `NEXTAUTH_SECRET` | Secret de signature des sessions (obligatoire) |
| `NEXTAUTH_URL` | URL publique de l'app (ex. `http://localhost:3001`) |

## Structure
```
prisma/schema.prisma         Modèles : User, CV, + tables Auth.js
src/lib/                     types, palettes, domaines, helpers, prisma, auth
src/components/cv/           CVRenderer + cv.css (les 8 modèles)
src/components/editor/       Editor (éditeur) + DashboardClient
src/app/                     pages (accueil, auth, dashboard, editor, print) + API
src/app/api/                 auth, register, cvs (CRUD), cvs/[id]/pdf
```

## Notes techniques
- L'**export PDF** rend la page interne `/print/[id]` avec Puppeteer (Chromium headless). En production conteneurisée, le `Dockerfile` installe les bibliothèques nécessaires à Chromium.
- Les **données du CV** sont stockées en JSON (colonne `data`) — flexible et facile à faire évoluer.
- La **photo** est stockée en data-URL dans les données du CV (simple). Pour de gros volumes, prévoir un stockage objet (S3 / R2) et ne garder que l'URL.

## Pistes d'évolution
- Connexion Google/GitHub (Auth.js providers OAuth)
- Stockage des photos sur S3/R2
- Duplication de CV, versions, partage par lien public
- Modèles supplémentaires et import LinkedIn

## Token Sonaqube
sqa_1c2cce72ffa0327ed6d5b82b8bca854b79947e04