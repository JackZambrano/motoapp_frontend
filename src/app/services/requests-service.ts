import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class RequestsService {

  private apiUrl = environment.apiUrl;
  private http = inject(HttpClient);

  constructor() {}

  // 1. PASAJERO: Crear una solicitud
  crearSolicitud(data: any) {
    const usuario = JSON.parse(localStorage.getItem('usuario_actual') || 'null');
    const almacenamiento = `solicitud_pendiente_envio_${usuario?.id}_${data.tipo}`;
    const contenido = JSON.stringify(data);
    let registro: { contenido: string; clave: string } | null = null;
    try { registro = JSON.parse(localStorage.getItem(almacenamiento) || 'null'); } catch { registro = null; }
    if (!registro || registro.contenido !== contenido) {
      registro = { contenido, clave: crypto.randomUUID() };
      localStorage.setItem(almacenamiento, JSON.stringify(registro));
    }
    const clave = registro.clave;
    return this.http.post(`${this.apiUrl}/solicitudes/crear`, data, { headers: { 'Idempotency-Key': clave } }).pipe(
      tap(() => {
        try {
          if (JSON.parse(localStorage.getItem(almacenamiento) || 'null')?.clave === clave) localStorage.removeItem(almacenamiento);
        } catch { /* El servidor ya confirmó la solicitud. */ }
      }),
    );
  }

  // 2. CONDUCTOR: Ver solicitudes pendientes
  obtenerPendientes() {
    return this.http.get(`${this.apiUrl}/solicitudes/pendientes`);
  }

  // 3. PASAJERO: Ver ofertas de un viaje específico
  obtenerOfertas(idSolicitud: number) {
    return this.http.get(`${this.apiUrl}/ofertas/viaje/${idSolicitud}`);
  }

  // 4. PASAJERO: Aceptar una oferta (cerrar trato)
  aceptarOferta(data: { id_oferta: number }) {
    return this.http.post(`${this.apiUrl}/solicitudes/aceptar-oferta`, data);
  }

  // 5. CONDUCTOR: Enviar una oferta o contraoferta
  // El backend identifica al conductor por el token.
  crearOferta(datos: { solicitud_id: number; precio: number }) {
    return this.http.post(`${this.apiUrl}/ofertas/crear`, datos);
  }

  contraofertar(idOferta: number, precio: number) {
    return this.http.post(`${this.apiUrl}/ofertas/contraofertar`, { id_oferta: idOferta, precio });
  }

  aceptarContraoferta(idOferta: number) {
    return this.http.post(`${this.apiUrl}/ofertas/aceptar-contraoferta`, { id_oferta: idOferta });
  }

  rechazarOferta(idOferta: number) {
    return this.http.post(`${this.apiUrl}/ofertas/rechazar`, { id_oferta: idOferta });
  }

  // 6. Actualizar estado del viaje (llegué, iniciar, finalizar)
  actualizarEstado(idSolicitud: number, estado: string) {
    return this.http.post(`${this.apiUrl}/solicitudes/actualizar-estado`, {
      id_solicitud: idSolicitud,
      nuevo_estado: estado,
    });
  }

  registrarRecogida(id: number) {
    return this.http.post(`${this.apiUrl}/solicitudes/${id}/recogida`, {});
  }

  registrarEntrega(id: number) {
    return this.http.post(`${this.apiUrl}/solicitudes/${id}/entrega`, {});
  }

  // 7. Verificar si el conductor ganó un viaje
  verificarViajeActivo(conductorId: number) {
    return this.http.get(`${this.apiUrl}/solicitudes/activo/${conductorId}`);
  }

  servicioActivoPasajero() {
    return this.http.get<{ activo: boolean; viaje: any }>(`${this.apiUrl}/solicitudes/activo-pasajero`);
  }

  solicitudPendientePasajero() {
    return this.http.get<{ pendiente: boolean; viaje: any; viajes?: any[] }>(`${this.apiUrl}/solicitudes/pendiente-pasajero`);
  }

  // 8. Detalle de un viaje
  obtenerDetalleViaje(id: number) {
    return this.http.get(`${this.apiUrl}/solicitudes/${id}`);
  }

  actualizarUbicacion(id: number, latitud: number, longitud: number) {
    return this.http.put(`${this.apiUrl}/solicitudes/${id}/ubicacion`, { latitud, longitud });
  }

  obtenerUbicacion(id: number) {
    return this.http.get<{ latitud: number; longitud: number; fecha_registro: string } | null>(`${this.apiUrl}/solicitudes/${id}/ubicacion`);
  }

  cancelarSolicitud(id: number) {
    return this.http.post(`${this.apiUrl}/solicitudes/${id}/cancelar`, {});
  }

  // 9. Historial del conductor
  obtenerHistorial(conductorId: number) {
    return this.http.get(`${this.apiUrl}/solicitudes/historial/${conductorId}`);
  }

  historialPasajero() {
    return this.http.get<any[]>(`${this.apiUrl}/solicitudes/historial-pasajero`);
  }

  calificar(id: number, puntuacion: number, comentario: string) {
    return this.http.post(`${this.apiUrl}/solicitudes/${id}/calificacion`, { puntuacion, comentario });
  }
}
