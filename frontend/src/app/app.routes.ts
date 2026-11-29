import { Routes } from "@angular/router";
import { Home } from "./pages/home/home";
import { Auth } from "./pages/auth/auth";
import { Profile } from "./pages/profile/profile";
import { authGuard } from "./guards/auth.gards";
import { Members } from "./pages/members/members";
import { Teams } from "./pages/teams/teams";
import { adminGuard } from "./guards/admin.guard";

export const routes: Routes = [
    { path: "", component: Home },
    { path: "auth", component: Auth },
    { path: "profile", component: Profile, canActivate: [authGuard]},
    { path: "members", component: Members, canActivate: [adminGuard] },
    { path: "teams", component: Teams, canActivate: [adminGuard] }
];
