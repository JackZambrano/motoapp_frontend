import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth-service';

/** Exige una sesión iniciada. */
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.estaAutenticado()) return true;

  router.navigate(['/login']);
  return false;
};

/** Exige una sesión iniciada con uno de los roles indicados. */
export const roleGuard = (roles: string[]): CanActivateFn => () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.estaAutenticado()) {
    router.navigate(['/login']);
    return false;
  }

  const rol = auth.rol;
  if (rol && roles.includes(rol)) return true;

  // Sin permiso: se le devuelve a su propia zona.
  router.navigate([auth.rutaInicio()]);
  return false;
};
