# TCL Website : Backend
 
API REST du Tennis Club de Lanrivoaré, construite avec **Spring Boot 4**, **Spring Security** et **JPA / Hibernate**, branchée sur une base **PostgreSQL existante**.
 
## Prérequis
 
- JDK 25
- PostgreSQL avec la base `TCL` créée et peuplée
- Maven : non requis, le wrapper `mvnw` est inclus
## Configuration
 
### Connexion à la base de données
 
Les identifiants ne sont **pas versionnés**. Dans `src/main/resources/application.properties` :
 
```properties
spring.profiles.active=local
spring.jpa.hibernate.ddl-auto=none
spring.jpa.open-in-view=false
 
server.servlet.session.cookie.http-only=true
server.servlet.session.cookie.same-site=lax
server.servlet.session.timeout=24h
```
 
Puis créer `src/main/resources/application-local.properties` (ignoré par Git) :
 
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/TCL
spring.datasource.username=VOTRE_UTILISATEUR
spring.datasource.password=VOTRE_MOT_DE_PASSE
```
 
Ajouter `application-local.properties` au `.gitignore` du back.
 
### Points d'attention sur le schéma
 
La base préexiste, donc :
 
- `ddl-auto=none` : Hibernate ne crée ni ne modifie aucune table. Les entités doivent correspondre au schéma réel (`@Table`, `@Column(name = ...)`).
- Si les tables et colonnes sont en `camelCase` (ex. `firstName`, table `User`), ajouter :
```properties
spring.jpa.hibernate.naming.physical-strategy=org.hibernate.boot.model.naming.PhysicalNamingStrategyStandardImpl
spring.jpa.properties.hibernate.globally_quoted_identifiers=true
```
 
- Les colonnes `created_at` / `updated_at` doivent exister dans les tables qui utilisent `@CreationTimestamp` / `@UpdateTimestamp`.
- La colonne `password` doit pouvoir contenir un hash BCrypt (60 caractères).
## Lancement
 
```powershell
./mvnw spring-boot:run
```
 
L'API écoute sur <http://localhost:8080>. En développement, Spring Boot DevTools redémarre l'application à chaque modification de classe (les sessions, stockées en mémoire, sont alors perdues).
 
## Structure
 
```
src/main/java/com/example/backend/
├── BackendApplication.java
├── config/          SecurityConfig (sécurité, CORS, encodeur de mot de passe)
├── controllers/     AuthController, UserController
├── dto/             Objets de requête (LoginRequest, UpdateProfileRequest...)
├── enums/           Role
├── models/          Entités JPA (User...)
├── repositories/    Interfaces Spring Data JPA
└── services/        Logique métier (UserService...)
```
 
Flux d'une requête : `Controller` → `Service` → `Repository` → base de données.
 
## Authentification et sécurité
 
- **Session HTTP** : à la connexion, Spring crée une session et envoie un cookie `JSESSIONID` (`HttpOnly`, `SameSite=Lax`). L'identifiant de l'utilisateur est stocké dans le contexte de sécurité de la session.
- **Mots de passe** : hachés avec `BCryptPasswordEncoder`. Ils ne sont jamais renvoyés dans les réponses JSON (`@JsonIgnore`).
- **CORS** : seule l'origine du front (`http://localhost:4200` en développement) est autorisée, avec les cookies. À mettre à jour pour la production.
- **CSRF** : désactivé, ce qui est acceptable avec `SameSite=Lax` tant que front et back partagent le même site. À réévaluer en production.
- **Routes** : `/auth/login` et `POST /users` (inscription) sont publiques ; toutes les autres exigent une session valide et renvoient `401` sinon.
## Endpoints
 
| Méthode | Route | Accès | Description |
|---|---|---|---|
| `POST` | `/auth/login` | public | Connexion (`email`, `password`), ouvre la session |
| `GET` | `/auth/me` | connecté | Utilisateur de la session courante |
| `POST` | `/auth/logout` | connecté | Ferme la session et supprime le cookie |
| `POST` | `/users` | public | Création de compte |
| `POST` | `/users/save` | connecté | Modification de son propre profil (prénom, nom, e-mail, téléphone) |
 
Seuls les champs du profil sont modifiables via `/users/save` : le rôle, la licence et la cotisation ne peuvent pas être changés par l'utilisateur lui-même.
 
### Codes d'erreur
 
| Code | Signification |
|---|---|
| `400` | Données invalides (validation `@Valid`) |
| `401` | Non connecté ou identifiants incorrects |
| `409` | E-mail déjà utilisé |
 
## Modèle de données
 
Entité principale : `User` (`firstName`, `lastName`, `email`, `password`, `role`, `licence`, `phone`, `cotisationPayed`, `sectionId`, `teamId`, `createdAt`, `updatedAt`). Les rôles sont définis dans l'enum `Role`.
 
## Mise en production
 
- Activer `server.servlet.session.cookie.secure=true` (HTTPS obligatoire).
- Remplacer l'origine CORS `http://localhost:4200` par l'URL réelle du front.
- Placer front et back sous le même domaine parent (ex. `tcl.fr` et `api.tcl.fr`).
- Envisager Spring Session JDBC pour que les sessions survivent à un redémarrage.
- Ne jamais committer d'identifiants de base de données.
 