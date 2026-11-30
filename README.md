# ChatterSpace

ChatterSpace est une application privée de gestion de scripts pour les chatters OFM francophones.

Elle centralise :

- les questions fréquentes ;
- les réponses préécrites ;
- les étapes de conversation ;
- les phrases et questions prêtes à copier ;
- les recherches rapides dans les scripts.

Il n'existe pas d'inscription publique : les comptes sont créés uniquement par un administrateur ou en ligne de commande.

## Sommaire

1. Technologies
2. Structure du projet
3. Prérequis
4. Configuration locale
5. Lancer l'application
6. Créer et gérer les comptes
7. Utiliser l'application
8. Tests et vérifications
9. Sauvegarde de PostgreSQL local
10. Préparer PostgreSQL cloud
11. Déployer le backend sur Vercel
12. Déployer le frontend sur Vercel
13. Finaliser l'environnement de production
14. Dépannage

---

## 1. Technologies

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios
- Lucide React

### Backend

- Node.js
- Express
- TypeScript
- Zod
- bcrypt
- JSON Web Token
- PostgreSQL avec `pg`

### Hébergement prévu

- Frontend : Vercel
- Backend : Vercel Functions
- Base de données : PostgreSQL hébergé, avec possibilité de Neon

---

## 2. Structure du projet

```text
ChatterSpace/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── types/
│   │   └── utils/
│   ├── .env.example
│   └── vercel.json
├── backend/
│   ├── api/
│   │   └── index.ts
│   ├── migrations/
│   ├── scripts/
│   ├── src/
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── vercel.json
├── .gitignore
└── README.md
```

Les données sont isolées par utilisateur dans le backend. Un chatter ne doit pas pouvoir lire ou modifier les données d'un autre compte.

---

## 3. Prérequis

### Logiciels requis

- Windows
- Node.js 20 ou version plus récente
- npm
- PostgreSQL 14 ou version plus récente
- Git
- Compte Vercel pour un futur déploiement

### Vérifier Node.js

```powershell
node --version
npm --version
```

### Vérifier PostgreSQL

```powershell
Get-Service postgresql*
Test-NetConnection localhost -Port 5432
```

Le nom du service peut varier selon la version installée. Pour PostgreSQL 19, la commande habituelle est :

```powershell
Start-Service postgresql-x64-19
Get-Service postgresql-x64-19
```

---

## 4. Configuration locale

### 4.1 Identifiants PostgreSQL locaux

Paramètres actuels utilisés par le projet :

| Élément | Valeur locale |
|---|---|
| Hôte | `localhost` |
| Port | `5432` |
| Utilisateur | `postgres` |
| Mot de passe | `12345678` |
| Base | `chatters_space` |

La chaîne PostgreSQL locale est :

```text
postgresql://postgres:12345678@localhost:5432/chatters_space
```

Il s'agit des identifiants PostgreSQL, pas du mot de passe d'un compte ChatterSpace.

### 4.2 Vérifier ou créer la base locale

Avec `psql` :

```powershell
$env:PGPASSWORD = "12345678"
& "C:\Program Files\PostgreSQL\19\bin\psql.exe" `
  "postgresql://postgres@localhost:5432/postgres" `
  -c "SELECT datname FROM pg_database WHERE datname='chatters_space';"
```

Si la base n'existe pas :

```powershell
& "C:\Program Files\PostgreSQL\19\bin\psql.exe" `
  "postgresql://postgres@localhost:5432/postgres" `
  -c "CREATE DATABASE chatters_space;"
```

### 4.3 Configurer le backend

Le fichier local `backend/.env` doit contenir :

```text
DATABASE_URL=postgresql://postgres:12345678@localhost:5432/chatters_space
JWT_SECRET=remplacer-par-un-secret-aleatoire-long
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:5173
```

Générer un secret JWT aléatoire :

```powershell
node -e "process.stdout.write(require('crypto').randomBytes(48).toString('base64'))"
```

Copiez le résultat dans `JWT_SECRET`. Ne partagez jamais cette valeur.

N'utilisez pas `backend/.env` dans Git. Le dépôt doit conserver uniquement `backend/.env.example`.

### 4.4 Configurer le frontend

Pour l'environnement local, aucun fichier `.env.local` n'est obligatoire : l'API utilise par défaut :

```text
http://localhost:5000/api
```

Si nécessaire, créez `frontend/.env.local` :

```text
VITE_API_URL=http://localhost:5000/api
```

Redémarrez Vite après toute modification de cette variable.

---

## 5. Lancer l'application

### 5.1 Installer les dépendances

Ouvrez deux terminaux PowerShell.

Terminal 1 : backend

```powershell
cd "D:\projet ofm\ChatterSpace\backend"
npm install
```

Terminal 2 : frontend

```powershell
cd "D:\projet ofm\ChatterSpace\frontend"
npm install
```

### 5.2 Appliquer les migrations

Dans le terminal backend :

```powershell
npm run migrate
```

Cette commande crée les tables si elles n'existent pas et conserve les migrations déjà appliquées.

### 5.3 Démarrer le backend

```powershell
npm run dev
```

Le backend doit être accessible sur :

```text
http://localhost:5000
```

Tests HTTP rapides :

```powershell
curl.exe http://localhost:5000/api/health
curl.exe http://localhost:5000/api/health/database
```

Réponse attendue pour `/api/health` :

```json
{"status":"ok"}
```

### 5.4 Démarrer le frontend

Dans le terminal frontend :

```powershell
npm run dev
```

Ouvrez :

```text
http://localhost:5173
```

### 5.5 Arrêter les serveurs

Dans chaque terminal, appuyez sur `Ctrl+C`.

---

## 6. Créer et gérer les comptes

### 6.1 Création sécurisée d'un compte

L'inscription publique est désactivée.

Depuis le backend :

```powershell
cd "D:\projet ofm\ChatterSpace\backend"
npm run create-user
```

Le script demande :

1. le nom d'utilisateur ;
2. l'adresse email ;
3. un mot de passe d'au moins 8 caractères ;
4. le rôle : `chatter` ou `admin`.

Le mot de passe est haché avec bcrypt avant insertion dans PostgreSQL.

Exemple d'utilisation :

```text
Nom d’utilisateur : Camille Dupont
Email : camille@example.com
Mot de passe : ********
Rôle (chatter/admin) [chatter] : chatter
```

Après création, connectez-vous sur l'interface avec l'email et le mot de passe saisis.

### 6.2 Rôles

`chatter`

- accède à ses propres FAQ ;
- accède à ses propres étapes ;
- peut modifier uniquement ses données.

`admin`

- possède les mêmes fonctions ;
- dispose en plus de la capacité backend réservée aux opérations administratives.

### 6.3 Désactiver un compte

Depuis `psql`, remplacez l'email concerné :

```sql
UPDATE users
SET is_active = FALSE,
    updated_at = NOW()
WHERE email = 'camille@example.com';
```

Le compte ne pourra plus utiliser l'application.

### 6.4 Réactiver un compte

```sql
UPDATE users
SET is_active = TRUE,
    updated_at = NOW()
WHERE email = 'camille@example.com';
```

---

## 7. Utiliser l'application

### 7.1 Page de connexion

Sur http://localhost:5173 :

1. saisissez votre email ;
2. saisissez votre mot de passe ;
3. utilisez l'icône œil pour afficher ou masquer le mot de passe ;
4. cliquez sur **Se connecter**.

Les erreurs de connexion ne révèlent pas si l'utilisateur existe.

### 7.2 Menu Questions fréquentes

Dans ce module, vous pouvez :

- rechercher une question ;
- créer une question ;
- modifier une question ;
- supprimer une question ;
- créer une catégorie ;
- modifier une catégorie ;
- supprimer une catégorie ;
- ajouter plusieurs réponses ;
- modifier une réponse ;
- supprimer une réponse ;
- copier une réponse en un clic.

Lors de la copie, le bouton change momentanément en coche et une notification **Copié !** apparaît.

### 7.3 Menu Conversation par étapes

Dans ce module, vous pouvez :

- ajouter une étape ;
- modifier son titre ;
- modifier sa description ;
- activer ou désactiver l'étape ;
- supprimer l'étape ;
- ajouter une phrase ;
- modifier une phrase ;
- supprimer une phrase ;
- copier une phrase ;
- glisser-déposer les étapes ;
- glisser-déposer les phrases.

Les données restent privées à l'utilisateur connecté.

### 7.4 Étapes initiales

Les neuf modèles proposés sont :

1. Premier contact et accueil
2. Création du rapport et mise en confiance
3. Découverte des intérêts et préférences
4. Personnalisation de la conversation
5. Transition vers une proposition
6. Présentation d'une offre
7. Gestion des objections
8. Suivi et fidélisation
9. Réactivation des conversations

Pour initialiser ces étapes pour un utilisateur existant :

```powershell
cd "D:\projet ofm\ChatterSpace\backend"
npm run seed-stages -- camille@example.com
```

La commande ne crée pas les étapes si l'utilisateur en possède déjà.

---

## 8. Tests et vérifications

### Backend

```powershell
cd "D:\projet ofm\ChatterSpace\backend"
npm test
npm run check
npm run build
```

### Frontend

```powershell
cd "D:\projet ofm\ChatterSpace\frontend"
npm test
npm run lint
npm run build
```

### Vérification manuelle

1. démarrez PostgreSQL ;
2. lancez le backend ;
3. lancez le frontend ;
4. créez un compte ;
5. connectez-vous ;
6. vérifiez les opérations FAQ ;
7. vérifiez les opérations par étapes ;
8. vérifiez la copie ;
9. déconnectez-vous ;
10. confirmez qu'une route privée n'est plus accessible.

---

## 9. Sauvegarde de PostgreSQL local

### 9.1 Avant toute migration

Avant toute opération importante, faites une sauvegarde :

```powershell
$env:PGPASSWORD = "12345678"
& "C:\Program Files\PostgreSQL\19\bin\pg_dump.exe" `
  --host=localhost `
  --port=5432 `
  --username=postgres `
  --format=custom `
  --file="chatters_space_before_migration.dump" `
  chatters_space
Remove-Item Env:PGPASSWORD
```

Gardez cette sauvegarde hors du dépôt Git.

### 9.2 Script d'export fourni

Depuis le backend :

```powershell
cd "D:\projet ofm\ChatterSpace\backend"
.\scripts\export-local.ps1
```

Le fichier créé par défaut est :

```text
chatterspace-local.dump
```

Pour choisir un autre nom :

```powershell
.\scripts\export-local.ps1 -Output "chatters-space-2026-11-30.dump"
```

Ne déposez jamais ce fichier dans un dépôt Git public : il contient les données des chatters.

---

## 10. Préparer PostgreSQL cloud

### 10.1 Choisir une base PostgreSQL

Choisissez un fournisseur PostgreSQL accessible depuis Vercel, par exemple Neon.

Un accès depuis Internet est nécessaire : une PostgreSQL locale sur `localhost` ne peut pas être utilisée directement par Vercel.

### 10.2 Obtenir l'URL PostgreSQL

La chaîne ressemblera à :

```text
postgresql://utilisateur:mot_de_passe@hote:5432/base?sslmode=require
```

Conservez-la comme secret. Ne la placez pas dans le frontend ni dans Git.

### 10.3 Restaurer les données exportées

Dans un environnement autorisé :

```powershell
cd "D:\projet ofm\ChatterSpace\backend"
.\scripts\restore-cloud.ps1 `
  -DatabaseUrl "postgresql://utilisateur:mot-de-passe@hote:5432/base" `
  -DumpFile "chatters_space_before_migration.dump"
```

Le script utilise `pg_restore` sans supprimer les tables et objets de la base existante.

Avant toute restauration importante :

- sauvegardez la base cloud ;
- vérifiez l'hôte ;
- vérifiez la base ;
- vérifiez les droits du compte PostgreSQL ;
- confirmez qu'aucune donnée existante ne doit être écrasée.

Ne supprimez jamais une base existante sans autorisation explicite.

### 10.4 Vérifier la restauration

Utilisez temporairement la base cloud dans un terminal ou via une copie locale de `.env`, puis exécutez :

```powershell
npm run migrate
```

Ne remplacez pas `backend/.env` avec les identifiants cloud sur une machine partagée sans protection.

---

## 11. Déployer le backend sur Vercel

Le backend doit être déployé comme projet Vercel indépendant.

### 11.1 Fichiers prêts

Le backend contient :

- `api/index.ts` : point d'entrée serverless ;
- `vercel.json` : routage Express ;
- `.env.example` : modèle des variables ;
- scripts PostgreSQL.

### 11.2 Importer le backend dans Vercel

1. connectez-vous à Vercel ;
2. créez un nouveau projet ;
3. sélectionnez le dépôt Git ;
4. définissez **Root Directory** sur `backend` ;
5. Framework Preset : `Other`;
6. Build Command : `npm run build`;
7. Output Directory : `dist`;
8. déployez.

### 11.3 Variables d'environnement du backend

Dans Vercel, ajoutez :

| Variable | Valeur |
|---|---|
| `DATABASE_URL` | URL PostgreSQL cloud |
| `JWT_SECRET` | secret aléatoire de production |
| `NODE_ENV` | `production` |
| `FRONTEND_URL` | URL exacte du frontend |
| `PORT` | peut être omis sur Vercel |

Le secret de production doit être différent du secret local.

Ne mettez jamais `DATABASE_URL` contenant `localhost` sur Vercel.

### 11.4 Route API

Après déploiement, notez l'adresse reçue, par exemple :

```text
https://chatterspace-api.vercel.app
```

Les routes seront sous :

```text
https://chatterspace-api.vercel.app/api
```

Testez :

```text
https://chatterspace-api.vercel.app/api/health
```

---

## 12. Déployer le frontend sur Vercel

### 12.1 Importer le frontend

1. créez un second projet Vercel ;
2. sélectionnez le même dépôt ;
3. définissez **Root Directory** sur `frontend` ;
4. Framework Preset : `Vite`;
5. Build Command : `npm run build`;
6. Output Directory : `dist`;
7. déployez.

### 12.2 Variable frontend

Ajoutez dans Vercel :

| Variable | Valeur |
|---|---|
| `VITE_API_URL` | `https://chatterspace-api.vercel.app/api` |

Cette URL doit correspondre à votre domaine backend réel.

Ne modifiez pas `FRONTEND_URL` avant d'avoir obtenu l'adresse finale du frontend.

### 12.3 Routage React

Le fichier `frontend/vercel.json` redirige les routes React vers `index.html`.

Après déploiement, les routes suivantes doivent fonctionner :

```text
/login
/faq
/stages
```

---

## 13. Finaliser l'environnement de production

### 13.1 Configurer les domaines

Dans les variables du backend Vercel :

```text
FRONTEND_URL=https://votre-frontend.vercel.app
```

Si le domaine personnalisé est déjà configuré :

```text
FRONTEND_URL=https://app.votredomaine.com
```

Redéployez le backend après modification.

### 13.2 Domaines personnalisés

Dans Vercel, vous pouvez associer :

```text
app.votredomaine.com
api.votredomaine.com
```

Puis mettez à jour :

- `VITE_API_URL=https://api.votredomaine.com/api` sur le frontend ;
- `FRONTEND_URL=https://app.votredomaine.com` sur le backend.

### 13.3 Cookies de production

Le backend utilise automatiquement :

- `HttpOnly` ;
- `Secure` ;
- `SameSite=None` en production ;
- une durée de 8 heures.

Ces paramètres permettent l'authentification entre domaines Vercel distincts.

Le frontend et le backend doivent utiliser des URL HTTPS en production.

### 13.4 Créer le premier compte en production

Le script CLI créé sur une machine locale utilise la `DATABASE_URL` configurée localement.

Avant utilisation en production :

1. connectez-vous à l'hébergeur PostgreSQL ;
2. vérifiez la restauration ;
3. utilisez un environnement d'administration autorisé ;
4. insérez le mot de passe haché par bcrypt ;
5. ne créez pas le mot de passe en texte brut dans PostgreSQL.

Ne publiez jamais le mot de passe de test ou de production dans Git.

### 13.5 Vérification après déploiement

Contrôlez :

1. `/api/health` répond ;
2. `/api/health/database` répond avec la base cloud ;
3. `/login` s'affiche ;
4. un compte peut se connecter ;
5. le cookie est envoyé ;
6. `/faq` charge les données privées ;
7. `/stages` charge les données privées ;
8. la déconnexion ferme la session ;
9. les données d'un utilisateur ne sont pas accessibles à un autre compte.

---

## 14. Dépannage

### PostgreSQL ne démarre pas

```powershell
Get-Service postgresql*
Start-Service postgresql-x64-19
Get-Service postgresql-x64-19
```

Si le nom du service diffère, adaptez uniquement le nom exact trouvé par `Get-Service postgresql*`.

### Le port 5432 est fermé

```powershell
Test-NetConnection localhost -Port 5432
```

Si `TcpTestSucceeded` est `False` :

- vérifiez que PostgreSQL tourne ;
- vérifiez que PostgreSQL écoute sur `5432` ;
- vérifiez les règles locales du pare-feu ;
- vérifiez que PostgreSQL n'utilise pas un autre port.

### Erreur de mot de passe PostgreSQL

Vérifiez :

```powershell
$env:PGPASSWORD = "12345678"
& "C:\Program Files\PostgreSQL\19\bin\psql.exe" `
  "postgresql://postgres@localhost:5432/postgres" `
  -c "SELECT current_user;"
```

Si le mot de passe réel est différent, mettez à jour uniquement `backend/.env` avec ce mot de passe réel.

Ne publiez pas ce mot de passe dans Git.

### Backend inaccessible

Vérifiez :

```powershell
cd "D:\projet ofm\ChatterSpace\backend"
npm run dev
```

Puis testez :

```powershell
curl.exe http://localhost:5000/api/health
```

### Frontend inaccessible

Vérifiez :

```powershell
cd "D:\projet ofm\ChatterSpace\frontend"
npm run dev
```

Puis ouvrez :

```text
http://localhost:5173
```

### Erreur CORS

En développement, `FRONTEND_URL` doit être exactement :

```text
http://localhost:5173
```

En production, utilisez l'URL HTTPS exacte du frontend.

### Erreur d'authentification en production

Vérifiez :

- `JWT_SECRET` défini dans Vercel ;
- l'URL du frontend dans `FRONTEND_URL` ;
- `VITE_API_URL` pointe vers le backend ;
- les deux domaines utilisent HTTPS ;
- les cookies tiers ne sont pas bloqués ;
- la session n'a pas dépassé 8 heures.

### Erreur `DATABASE_URL`

Ne laissez pas `localhost` dans une base Vercel.

Une URL locale est réservée au développement :

```text
postgresql://postgres:12345678@localhost:5432/chatters_space
```

Une URL cloud doit être accessible depuis Internet et contenir les paramètres SSL requis.
"# exg" 
