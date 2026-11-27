# TCL Website

Site web du **Tennis Club de Lanrivoaré (TCL)** : présentation du club, actualités, école de tennis, espace membres avec connexion, profil et (à terme) réservation des courts.

Le projet est découpé en deux applications indépendantes dans le même dépôt :

| Dossier | Rôle | Stack |
|---|---|---|
| [`frontend/`](./frontend) | Interface web | Angular 21 (SSR) |
| [`backend/`](./backend) | API REST | Java 25, Spring Boot 4, Spring Security, JPA / Hibernate |

La base de données est une instance **PostgreSQL** (`TCL`) qui existait avant le back : le schéma n'est donc jamais créé ni modifié par l'application (`ddl-auto=none`).

## Architecture

```
Navigateur ──► Angular (localhost:4200) ──► API Spring Boot (localhost:8080) ──► PostgreSQL (localhost:5432)
```

- L'authentification repose sur une **session** (cookie `JSESSIONID`, `HttpOnly`) et non sur un JWT stocké côté navigateur.
- Les mots de passe sont hachés avec **BCrypt**.
- Le front appelle l'API avec `withCredentials` ; le back autorise l'origine du front via CORS.

## Structure du dépôt

```
.
├── backend/     API Spring Boot (Maven)
├── frontend/    Application Angular
└── README.md
```

## Prérequis

- **Node.js** 22 LTS ou plus récent (compatible Angular 21) et npm
- **JDK 25** (Maven est fourni via le wrapper `mvnw`)
- **PostgreSQL** avec la base `TCL` déjà créée et peuplée

## Démarrage rapide

1. **Back** (terminal 1) :

   ```powershell
   cd backend
   ./mvnw spring-boot:run
   ```

   Voir [`backend/README.md`](./backend/README.md) pour configurer la connexion à la base avant le premier lancement.

2. **Front** (terminal 2) :

   ```powershell
   cd frontend
   npm install
   npm start
   ```

   L'application est disponible sur <http://localhost:4200>.

## Fonctionnalités

**Disponible**

- Page d'accueil
- Connexion / création de compte
- Profil (consultation et modification des informations personnelles)
- Gestion de session, déconnexion, header qui s'adapte à l'état de connexion
- Notifications (toasts)

**Prévu**

- Actualités, école de tennis, équipes, contact
- Réservation des courts
- Espace d'administration (membres, équipes, indisponibilités de courts)
- Tournois

## Documentation

- [Frontend](./frontend/README.md)
- [Backend](./backend/README.md)

## Auteur

[So6oN-Maximix](https://github.com/So6oN-Maximix)