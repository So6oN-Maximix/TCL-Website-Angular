import { Routes } from "@angular/router";
import { Home } from "./pages/home/home";
import { Auth } from "./pages/auth/auth";
import { Profile } from "./pages/profile/profile";
import { authGuard } from "./guards/auth.gards";
import { Members } from "./pages/members/members";

export const routes: Routes = [
    { path: "", component: Home },
    { path: "auth", component: Auth },
    { path: "profile", component: Profile, canActivate: [authGuard]},
    { path: "members", component: Members }
];
