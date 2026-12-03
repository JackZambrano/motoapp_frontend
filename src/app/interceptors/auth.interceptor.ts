import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth-service';
import { environment } from '../../environments/environment';

/**
 * Añade el token a las peticiones dirigidas a nuestra API y cierra la sesión
 * cuando el backend responde 401.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const esApi = req.url.startsWith(environment.apiUrl);
  const token = auth.token;

  const peticion = esApi && token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(peticion).pipe(
    catchError((error: HttpErrorResponse) => {
      if (esApi && error.status === 401) {
        auth.cerrarSesion();
        if (!router.url.startsWith('/login')) {
          router.navigate(['/login']);
        }
      }

      return throwError(() => error);
    }),
  );
};
