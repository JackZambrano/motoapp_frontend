import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class RequestsService {

  private apiUrl = 'http://localhost:3000/api'; 
  
  private http = inject(HttpClient);

  constructor() {}

  // 1. PASAJERO: Crear una solicitud
  crearSolicitud(data: any) {
    // Apunta a la ruta que creamos en el backend: router.post('/crear', ...)
    // URL Final: http://localhost:3000/api/solicitudes/crear
    return this.http.post(`${this.apiUrl}/solicitudes/crear`, data);
  }

  // 2. CONDUCTOR: Ver solicitudes pendientes
  obtenerPendientes() {
    return this.http.get(`${this.apiUrl}/solicitudes/pendientes`);
  }

  // 3. PASAJERO: Ver ofertas de un viaje específico
  obtenerOfertas(idSolicitud: number) {
    return this.http.get(`${this.apiUrl}/ofertas/viaje/${idSolicitud}`);
  }

  // 4. PASAJERO: Aceptar una oferta (Cerrar trato)
  aceptarOferta(data: { id_oferta: number }) {
    return this.http.post(`${this.apiUrl}/solicitudes/aceptar-oferta`, data);
  }
  crearOferta(datos: { solicitud_id: number, conductor_id: number, precio: number }) {
    // Apunta a: router.post('/crear', crearOferta) en ofertas.routes.js
    return this.http.post(`${this.apiUrl}/ofertas/crear`, datos);
  }
  // 6. Actualizar estado del viaje (Llegué, Iniciar, Finalizar)
  actualizarEstado(idSolicitud: number, estado: string) {
    return this.http.post(`${this.apiUrl}/solicitudes/actualizar-estado`, {
      id_solicitud: idSolicitud,
      nuevo_estado: estado
    });
  }
  // 7. Verificar si el conductor ganó un viaje
  verificarViajeActivo(conductorId: number) {
    return this.http.get(`${this.apiUrl}/solicitudes/activo/${conductorId}`);
  }
  obtenerDetalleViaje(id: number) {
  return this.http.get(`${this.apiUrl}/solicitudes/${id}`); // Necesitarás crear esta ruta GET en node
}
obtenerHistorial(conductorId: number) {
  return this.http.get(`${this.apiUrl}/solicitudes/historial/${conductorId}`);
}
}

