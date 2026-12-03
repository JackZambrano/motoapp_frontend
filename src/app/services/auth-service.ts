import { Injectable } from '@angular/core';

const CLAVE_TOKEN = 'auth_token';
const CLAVE_USUARIO = 'usuario_actual';

export type Rol = 'pasajero' | 'conductor' | 'administrador' | 'superadministrador';

export interface UsuarioSesion {
  id: number;
  nombre?: string;
  nombres?: string;
  apellidos?: string;
  email?: string;
  telefono?: string;
  rol: Rol;
  estado?: string;
  placa?: string | null;
  color?: string | null;
}

/**
 * Guarda y expone la sesión del usuario.
 *
 * El token se envía automáticamente en cada petición a la API mediante
 * authInterceptor, por lo que ningún servicio debe añadirlo a mano.
 */
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  guardarSesion(token: string, usuario: UsuarioSesion): void {
    localStorage.setItem(CLAVE_TOKEN, token);
    localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
  }

  get token(): string | null {
    return localStorage.getItem(CLAVE_TOKEN);
  }

  get usuario(): UsuarioSesion | null {
    const data = localStorage.getItem(CLAVE_USUARIO);
    if (!data) return null;

    try {
      return JSON.parse(data) as UsuarioSesion;
    } catch {
      return null;
    }
  }

  get rol(): Rol | null {
    return this.usuario?.rol ?? null;
  }

  estaAutenticado(): boolean {
    return Boolean(this.token && this.usuario);
  }

  cerrarSesion(): void {
    localStorage.removeItem(CLAVE_TOKEN);
    localStorage.removeItem(CLAVE_USUARIO);
  }

  /** Ruta inicial según el rol del usuario. */
  rutaInicio(): string {
    switch (this.rol) {
      case 'conductor':
        return '/driver/feed';
      case 'pasajero':
        return '/requests';
      default:
        return '/principal';
    }
  }
}
