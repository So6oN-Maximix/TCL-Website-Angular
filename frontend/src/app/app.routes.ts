import { Routes } from "@angular/router";
import { authGuard } from "./guards/auth.gards";
import { adminGuard } from "./guards/admin.guard";

import { Home } from "./pages/home/home";
import { Auth } from "./pages/auth/auth";
import { Profile } from "./pages/profile/profile";
import { Members } from "./pages/members/members";
import { Teams } from "./pages/teams/teams";
import { Indisponibilities } from "./pages/indisponibilities/indisponibilities";

export const routes: Routes = [
    { path: "", component: Home },
    { path: "auth", component: Auth },
    { path: "profile", component: Profile, canActivate: [authGuard]},
    { path: "members", component: Members, canActivate: [adminGuard] },
    { path: "teams", component: Teams, canActivate: [adminGuard] },
    { path: "indisponibilities", component: Indisponibilities, canActivate: [adminGuard] }
];
