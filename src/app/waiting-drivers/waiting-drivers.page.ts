import { Component, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, ToastController, LoadingController, AlertController } from '@ionic/angular';
import { AuthService } from '../services/auth-service';
import { Router } from '@angular/router'; // Quitamos ActivatedRoute que no se usaba
import { RequestsService } from '../services/requests-service';
import { addIcons } from 'ionicons';
import { personCircleOutline, star, carSportOutline, checkmarkCircleOutline } from 'ionicons/icons';

@Component({
  selector: 'app-waiting-drivers',
  templateUrl: './waiting-drivers.page.html',
  styleUrls: ['./waiting-drivers.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class WaitingDriversPage implements OnDestroy {

  private requestsService = inject(RequestsService);
  private router = inject(Router);
  private toastController = inject(ToastController);
  private loadingController = inject(LoadingController);
  private alertController = inject(AlertController);
  private auth = inject(AuthService);

  // ID del viaje actual
  idViaje: number | null = null;

  // Lista de ofertas
  ofertas: any[] = [];
  respuestasPendientes = 0;
  cancelando = false;
  errorConexionOfertas = false;
  errorConexionEstado = false;
  private saliendo = false;
  
  // Intervalo para el polling
  intervalo: any;

  constructor() {
    addIcons({ personCircleOutline, star, carSportOutline, checkmarkCircleOutline });
  }

  ionViewWillEnter() {
    this.saliendo = false;
    if (this.intervalo) clearInterval(this.intervalo);
    const navegacion = this.router.getCurrentNavigation()?.extras.state;
    const estado = navegacion?.['id_viaje'] ? navegacion : history.state;
    this.idViaje = Number(estado?.['id_viaje']) || null;
    if (this.idViaje) {
      console.log('Esperando ofertas para el viaje ID:', this.idViaje);
      
      this.iniciarBusquedaAutomatica();
      this.verificarEstado();
    } else {
      this.router.navigate(['/requests']);
    }
  }

  ngOnDestroy() {
    if (this.intervalo) clearInterval(this.intervalo);
  }

  iniciarBusquedaAutomatica() {
    this.buscarOfertas();
    this.intervalo = setInterval(() => {
      this.buscarOfertas();
      this.verificarEstado();
    }, 5000); 
  }

  ionViewWillLeave() {
    this.saliendo = true;
    if (this.intervalo) clearInterval(this.intervalo);
  }

  volverAlMapa() {
    this.saliendo = true;
    if (this.intervalo) clearInterval(this.intervalo);
    this.router.navigate(['/requests'], { queryParams: { inicio: Date.now() } });
  }

  verificarEstado() {
    if (!this.idViaje) return;
    this.requestsService.obtenerDetalleViaje(this.idViaje).subscribe({
      next: (viaje: any) => {
        if (this.saliendo) return;
        this.errorConexionEstado = false;
        if (['asignado', 'conductor_en_camino', 'conductor_en_punto', 'en_curso', 'finalizado'].includes(viaje.estado_real)) {
          if (this.intervalo) clearInterval(this.intervalo);
          this.router.navigate(['/trip-in-progress'], { state: { rol: 'pasajero', viaje } });
        } else if (['caducado', 'cancelado', 'sin_acuerdo'].includes(viaje.estado_real)) {
          if (this.intervalo) clearInterval(this.intervalo);
          this.presentToast('La solicitud ya no está activa', 'warning');
          this.router.navigate(['/requests']);
        }
      },
      error: (err) => { this.errorConexionEstado = true; console.error('Error consultando el viaje', err); },
    });
  }

  buscarOfertas() {
    if (!this.idViaje) return;

    this.requestsService.obtenerOfertas(this.idViaje).subscribe({
      next: (data: any) => {
        this.errorConexionOfertas = false;
        const ultimas = new Map<number, any>();
        for (const oferta of data) {
          const actual = ultimas.get(oferta.conductor_id);
          if (!actual || oferta.id > actual.id) ultimas.set(oferta.conductor_id, oferta);
        }
        this.ofertas = [...ultimas.values()].filter((oferta) => oferta.estado === 'pendiente' && oferta.usuario_id !== this.auth.usuario?.id);
        this.respuestasPendientes = [...ultimas.values()].filter((oferta) => oferta.estado === 'pendiente' && oferta.usuario_id === this.auth.usuario?.id).length;
        console.log('Ofertas recibidas:', this.ofertas);
      },
      error: (err) => { this.errorConexionOfertas = true; console.error('Error buscando ofertas', err); }
    });
  }

  async cancelarSolicitud() {
    if (!this.idViaje || this.cancelando) return;
    const alerta = await this.alertController.create({
      header: 'Cancelar solicitud',
      message: '¿Quieres cancelar la solicitud? Las ofertas pendientes dejarán de estar disponibles.',
      buttons: [
        { text: 'Volver', role: 'cancel' },
        { text: 'Cancelar solicitud', role: 'destructive', handler: () => {
          this.cancelando = true;
          this.requestsService.cancelarSolicitud(this.idViaje!).subscribe({
            next: () => { if (this.intervalo) clearInterval(this.intervalo); this.presentToast('Solicitud cancelada', 'success'); this.router.navigate(['/requests'], { queryParams: { inicio: Date.now() } }); },
            error: (err) => { this.cancelando = false; this.presentToast(err.error?.message || 'No se pudo cancelar', 'danger'); this.buscarOfertas(); this.verificarEstado(); },
          });
        } },
      ],
    });
    await alerta.present();
  }

  async contraofertar(oferta: any) {
    const alerta = await this.alertController.create({
      header: 'Enviar contraoferta',
      message: 'Mínimo $0,75, en pasos de $0,25.',
      inputs: [{ name: 'precio', type: 'number', value: Number(oferta.precio_oferta), min: 0.75 }],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Enviar', handler: (datos) => {
          const precio = Number(datos.precio);
          if (!Number.isFinite(precio) || precio < 0.75 || Math.round(precio * 100) % 25 !== 0 || Math.abs(precio * 100 - Math.round(precio * 100)) > 1e-7) {
            this.presentToast('Introduce una tarifa válida', 'danger');
            return false;
          }
          this.requestsService.contraofertar(oferta.id, precio).subscribe({
            next: () => { this.presentToast('Contraoferta enviada', 'success'); this.buscarOfertas(); },
            error: (err) => { this.presentToast(err.error?.message || 'No se pudo enviar la contraoferta', 'danger'); this.buscarOfertas(); },
          });
          return true;
        } },
      ],
    });
    await alerta.present();
  }

  rechazar(oferta: any) {
    this.requestsService.rechazarOferta(oferta.id).subscribe({
      next: () => { this.presentToast('Negociación cerrada', 'success'); this.buscarOfertas(); },
      error: (err) => { this.presentToast(err.error?.message || 'No se pudo rechazar', 'danger'); this.buscarOfertas(); },
    });
  }

  // --- AQUÍ ESTÁ EL CAMBIO PRINCIPAL ---
async aceptarConductor(oferta: any) {
    // 1. Detenemos la búsqueda para que no sigan llegando ofertas
    if (this.intervalo) clearInterval(this.intervalo);

    // 2. CREAMOS EL LOADING (Esta es la parte que te faltaba)
    const loading = await this.loadingController.create({ 
        message: 'Confirmando viaje...' 
    });
    await loading.present();

    // 3. Enviamos la petición al servidor
    this.requestsService.aceptarOferta({ id_oferta: oferta.id }).subscribe({
      next: async (res) => {
        await loading.dismiss(); // Ahora sí funcionará porque 'loading' existe
        
        this.presentToast('¡Viaje confirmado! El conductor viene en camino 🚗', 'success');

        // 4. Navegamos a la pantalla final con el ID CORRECTO
        this.router.navigate(['/trip-in-progress'], {
          state: { 
            rol: 'pasajero',
            viaje: {
              id: oferta.solicitud_id, // ✅ ID del Viaje (Correcto)
              conductor_id: oferta.conductor_id,
              precio: oferta.precio_oferta,
              
              // Ya no ponemos origen/destino aquí para evitar errores rojos.
              // La siguiente pantalla los buscará sola con el ID.
            }
          }
        });
      },
      error: async (err) => {
        await loading.dismiss(); // Cerramos el loading si falla
        console.error(err);
        this.presentToast(err.error?.message || 'Error al confirmar. Intenta de nuevo.', 'danger');
        // Si falla, reiniciamos la búsqueda
        this.iniciarBusquedaAutomatica();
      }
    });
}

  async presentToast(msg: string, color: string) {
    const toast = await this.toastController.create({
      message: msg, duration: 2000, color: color, position: 'bottom'
    });
    toast.present();
  }
}
