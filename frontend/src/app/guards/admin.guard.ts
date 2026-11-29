import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { AuthService } from "../services/auth.service";
import { NOT_ADMIN } from "../app.constants";

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const user = auth.user();

  if (user && !NOT_ADMIN.includes(user.role)) return true;
  return router.createUrlTree(["/"]);
};