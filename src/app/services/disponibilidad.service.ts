import { Injectable, NgZone, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { AuthService } from './auth-service';

@Injectable({ providedIn: 'root' })
export class DisponibilidadService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private zone = inject(NgZone);
  private intervalo?: ReturnType<typeof setInterval>;
  disponible = false;
  ocupado = false;
  aviso = '';

  cargar() {
    if (this.auth.rol !== 'conductor') return;
    this.http.get<{ disponible: boolean }>(`${environment.apiUrl}/usuarios/mi-disponibilidad`).subscribe({
      next: (estado) => { this.disponible = estado.disponible; if (this.disponible) this.iniciarUbicacion(); },
      error: () => this.aviso = 'No se pudo consultar tu disponibilidad.',
    });
  }

  cambiar(disponible: boolean) {
    if (this.ocupado) return;
    if (disponible && !navigator.geolocation) { this.aviso = 'La ubicación no está disponible en este dispositivo.'; return; }
    this.ocupado = true;
    const actualizar = () => this.http.put<{ disponible: boolean }>(`${environment.apiUrl}/usuarios/mi-disponibilidad`, { disponible }).subscribe({
      next: () => {
        this.ocupado = false;
        this.disponible = disponible;
        this.aviso = '';
        if (disponible) this.iniciarUbicacion(); else this.detenerUbicacion();
      },
      error: () => { this.ocupado = false; this.aviso = 'No se pudo cambiar la disponibilidad. Comprueba tu conexión.'; },
    });
    if (!disponible) { actualizar(); return; }
    navigator.geolocation.getCurrentPosition(() => this.zone.run(actualizar), () => this.zone.run(() => { this.ocupado = false; this.aviso = 'Permite el acceso a la ubicación para estar disponible.'; }), { enableHighAccuracy: true, timeout: 20000 });
  }

  private iniciarUbicacion() {
    if (this.intervalo) return;
    this.enviarUbicacion();
    this.intervalo = setInterval(() => this.enviarUbicacion(), 15000);
  }

  private enviarUbicacion() {
    if (!this.disponible || this.auth.rol !== 'conductor') { this.detenerUbicacion(); return; }
    if (document.hidden || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => this.zone.run(() => {
      if (!this.disponible || this.auth.rol !== 'conductor') return;
      this.http.put(`${environment.apiUrl}/usuarios/mi-ubicacion-disponible`, { latitud: pos.coords.latitude, longitud: pos.coords.longitude }).subscribe({
        next: () => this.aviso = '',
        error: () => this.aviso = 'No se pudo compartir tu ubicación. Revisa tu conexión.',
      });
    }), () => this.zone.run(() => this.aviso = 'No se pudo obtener tu ubicación. Revisa el permiso y el GPS.'), { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 });
  }

  detenerUbicacion() { if (this.intervalo) clearInterval(this.intervalo); this.intervalo = undefined; }
}
