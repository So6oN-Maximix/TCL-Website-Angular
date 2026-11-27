# TCL Website : Frontend

Application web du Tennis Club de Lanrivoaré, construite avec **Angular 21** (composants standalone, signals, rendu côté serveur).

## Prérequis

- Node.js 22 LTS ou plus récent
- npm
- L'[API Spring Boot](../backend/README.md) démarrée sur `http://localhost:8080`

## Installation et lancement

```powershell
npm install
npm start          # équivalent de : ng serve
```

L'application est servie sur <http://localhost:4200> avec rechargement automatique.

Autres commandes :

| Commande | Description |
|---|---|
| `ng generate component pages/ma-page` | Crée un composant (utiliser un 2e terminal pendant `ng serve`) |
| `ng build` | Build de production (sortie dans `dist/`) |
| `ng test` | Tests unitaires |

## Structure

```
src/
├── index.html              Polices (Google Fonts) et <app-root>
├── styles.css              CSS global (variables, composants visuels)
└── app/
    ├── app.ts / app.html   Composant racine : header, <router-outlet>, toasts, footer
    ├── app.config.ts       Providers (routeur, HttpClient, initialisation de la session)
    ├── app.routes.ts       Routes de l'application
    ├── app.constants.ts    Constantes partagées (rôles)
    ├── components/         Header, Footer, Toast
    ├── pages/              Home, Connexion, Profil
    ├── services/           AuthService, ToastService
    ├── interceptors/       credentials.interceptor.ts
    └── guards/             auth.guard.ts
```

## Concepts clés

### Authentification

- `AuthService` expose un signal `user()` : `null` si personne n'est connecté, l'utilisateur sinon. Le header et les pages le lisent directement.
- La session est portée par un cookie `HttpOnly` posé par le back. Aucun token n'est stocké dans `localStorage`.
- `credentials.interceptor.ts` ajoute `withCredentials: true` aux requêtes, ce qui est indispensable pour que le cookie soit envoyé entre `localhost:4200` et `localhost:8080`.
- `auth.guard.ts` protège les routes réservées aux utilisateurs connectés :

  ```ts
  { path: 'profil', component: Profile, canActivate: [authGuard] }
  ```

### Notifications

`ToastService` affiche des notifications depuis n'importe quel composant :

```ts
private toast = inject(ToastService);

this.toast.send('Informations sauvegardées');                  // succès
this.toast.send('Identifiants incorrects', 'error');           // erreur
this.toast.send('Information', 'info', 5000);                  // durée en ms
```

Le composant `<app-toast />` est monté une seule fois dans `app.html`.

### Style

Tout le CSS est global dans `src/styles.css` (identité visuelle : vert court, terre battue, balle jaune ; polices Oswald et Source Sans 3). Les classes (`.btn-primary`, `.card`, `.auth-card`, `.modal`...) sont donc utilisables dans tous les templates sans import. Les boutons en chargement utilisent la classe `.btn-loading`.

## Rendu côté serveur (SSR)

Le projet est configuré avec `@angular/ssr`. Points d'attention :

- Le code qui utilise `window`, `document` ou `localStorage` doit être protégé (`isPlatformBrowser`, `afterNextRender`).
- Le mode de rendu de chaque route se règle dans `src/app/app.routes.server.ts`. Les pages dépendant de l'utilisateur connecté (header, profil) doivent être rendues par le serveur ou le client, pas prérendues au build.

## Configuration de l'API

L'URL de l'API est actuellement écrite en dur (`http://localhost:8080`) dans les services. Pour un déploiement, la remplacer par une variable d'environnement Angular.