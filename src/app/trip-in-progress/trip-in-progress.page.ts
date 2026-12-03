import { AfterViewInit, Component, ElementRef, ViewChild, inject, OnInit, OnDestroy, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController, NavController } from '@ionic/angular';
import { Router } from '@angular/router';
import { RequestsService } from '../services/requests-service';
import { AuthService } from '../services/auth-service';
import { addIcons } from 'ionicons';
import { callOutline, mapOutline, shieldCheckmarkOutline, paperPlaneOutline, carSportOutline } from 'ionicons/icons';

declare const google: any;

@Component({
  selector: 'app-trip-in-progress',
  templateUrl: './trip-in-progress.page.html',
  styleUrls: ['./trip-in-progress.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class TripInProgressPage implements OnInit, AfterViewInit, OnDestroy {

  private router = inject(Router);
  private requestsService = inject(RequestsService);
  private toastController = inject(ToastController);
  private navCtrl = inject(NavController);
  private cdr = inject(ChangeDetectorRef);
  private zone = inject(NgZone);
  private auth = inject(AuthService);
  @ViewChild('mapa', { static: true }) mapaElement!: ElementRef<HTMLElement>;
  private mapa: any;
  private marcadorConductor: any;
  private ultimaPosicion?: { lat: number; lng: number };
  private marcadoresRuta: any[] = [];
  private dibujadorRuta: any;
  private calculandoRuta = false;
  private ultimoCalculoRuta = 0;
  private versionRuta = 0;
  private faseRuta = '';
  avisoRuta = '';
  private geoWatch?: number;
  private intervaloGps?: ReturnType<typeof setInterval>;
  private ultimoEnvio = 0;
  private enviandoUbicacion = false;
  private activo = true;
  avisoMapa = '';
  avisoUbicacion = '';
  errorEstadoViaje = false;
  errorRecuperacion = '';
  cargandoViaje = false;
  private idViaje?: number;

  viaje: any;
  soyConductor: boolean = false; 

  get telefonoContacto(): string | null {
    const numero = this.soyConductor ? this.viaje?.cliente?.Phone : this.viaje?.conductor_info?.Phone;
    if (typeof numero !== 'string' || !/^[+\d\s().-]+$/.test(numero)) return null;
    const limpio = numero.replace(/[\s().-]/g, '');
    return /^\+?\d{6,15}$/.test(limpio) ? limpio : null;
  }

  estadoTexto: string = 'Conductor en camino...';
  botonTexto: string = 'YA LLEGUÉ';
  botonColor: string = 'warning';

  intervaloMonitor: any;
  procesando = false;
  finalizado = false;
  puntuacion = 0;
  comentario = '';
  calificando = false;

  constructor() {
    addIcons({ callOutline, mapOutline, shieldCheckmarkOutline, paperPlaneOutline, carSportOutline });
  }

  ngOnInit() {
    const navegacion = this.router.getCurrentNavigation()?.extras.state;
    const estado = navegacion?.['viaje'] ? navegacion : history.state;
    this.idViaje = Number(estado?.['viaje']?.id) || undefined;
    this.soyConductor = this.auth.rol === 'conductor';
    if (!this.idViaje) { this.errorRecuperacion = 'No se encontró el servicio. Vuelve al inicio.'; return; }
    this.recuperarViaje();
  }

  recuperarViaje() {
    if (!this.idViaje || this.cargandoViaje) return;
    this.cargandoViaje = true;
    this.errorRecuperacion = '';
    this.requestsService.obtenerDetalleViaje(this.idViaje).subscribe({
      next: (viaje: any) => {
        this.cargandoViaje = false;
        if (!this.activo) return;
        this.viaje = viaje;
        this.mostrarRuta();
        if (viaje.estado_real === 'finalizado') {
          if (this.soyConductor) this.navCtrl.navigateRoot('/driver/feed');
          else this.finalizado = true;
          return;
        }
        if (!['asignado', 'conductor_en_camino', 'conductor_en_punto', 'en_curso'].includes(viaje.estado_real)) {
          this.errorRecuperacion = 'Este servicio ya no está activo. Vuelve al inicio.';
          return;
        }
        this.actualizarBoton();
        if (this.soyConductor) this.iniciarUbicacion();
        else this.iniciarMonitoreoPasajero();
      },
      error: () => { this.cargandoViaje = false; this.errorRecuperacion = 'No se pudo recuperar el servicio. Comprueba tu conexión y vuelve a intentarlo.'; },
    });
  }

  volverSegunRol() { this.navCtrl.navigateRoot(this.soyConductor ? '/driver/feed' : '/pasajero/viajes'); }

  ngOnDestroy() {
    this.detenerSeguimiento();
  }

  ionViewWillLeave() { this.detenerSeguimiento(); }

  ionViewWillEnter() {
    if (!this.activo && this.viaje?.id && !this.finalizado) {
      this.activo = true;
      if (this.soyConductor) this.iniciarUbicacion();
      else this.iniciarMonitoreoPasajero();
    }
  }

  private detenerSeguimiento() {
    this.activo = false;
    this.versionRuta++;
    this.dibujadorRuta?.setMap(null);
    this.ultimoCalculoRuta = 0;
    if (this.intervaloMonitor) clearInterval(this.intervaloMonitor);
    if (this.geoWatch !== undefined) navigator.geolocation.clearWatch(this.geoWatch);
    if (this.intervaloGps) clearInterval(this.intervaloGps);
    this.intervaloGps = undefined;
    this.geoWatch = undefined;
  }

  async ngAfterViewInit() {
    try {
      for (let i = 0; i < 50 && !(globalThis as any).google?.maps?.importLibrary; i++) await new Promise((resolve) => setTimeout(resolve, 100));
      if (!(globalThis as any).google?.maps?.importLibrary) throw new Error('Google Maps no disponible');
      const { Map } = await google.maps.importLibrary('maps');
      if (!this.activo) return;
      this.mapa = new Map(this.mapaElement.nativeElement, { center: { lat: -0.78, lng: -80.26 }, zoom: 14, mapTypeControl: false, streetViewControl: false, fullscreenControl: false });
      this.mostrarRuta();
      if (this.ultimaPosicion) this.mostrarConductor(this.ultimaPosicion.lat, this.ultimaPosicion.lng);
    } catch { this.avisoMapa = 'No se pudo cargar el mapa. Comprueba tu conexión.'; }
  }

  private mostrarRuta() {
    if (!this.mapa || !this.viaje) return;
    this.marcadoresRuta.forEach((marcador) => marcador.setMap(null));
    this.marcadoresRuta = [];
    const puntos = [
      { lat: this.viaje.latitud_origen, lng: this.viaje.longitud_origen, titulo: 'Origen' },
      { lat: this.viaje.latitud_destino, lng: this.viaje.longitud_destino, titulo: 'Destino' },
    ];
    for (const punto of puntos) {
      if (punto.lat == null || punto.lng == null) continue;
      const posicion = { lat: Number(punto.lat), lng: Number(punto.lng) };
      if (!Number.isFinite(posicion.lat) || !Number.isFinite(posicion.lng)) continue;
      this.marcadoresRuta.push(new google.maps.Marker({ map: this.mapa, position: posicion, title: punto.titulo, label: punto.titulo === 'Origen' ? 'O' : 'D' }));
    }
    if (this.marcadoresRuta.length && !this.marcadorConductor) this.mapa.setCenter(this.marcadoresRuta[0].getPosition());
    this.actualizarRuta();
  }

  private async actualizarRuta() {
    const estado = this.viaje?.estado_real || this.viaje?.estado;
    const fase = estado === 'en_curso' ? 'destino'
      : this.soyConductor && ['asignado', 'aceptado', 'conductor_en_camino', 'conductor_en_punto', 'llegado'].includes(estado) ? 'origen' : '';
    if (fase !== this.faseRuta) {
      this.faseRuta = fase;
      this.versionRuta++;
      this.ultimoCalculoRuta = 0;
      this.dibujadorRuta?.setMap(null);
    }
    if (!fase || !this.ultimaPosicion) {
      this.versionRuta++;
      this.dibujadorRuta?.setMap(null);
      this.avisoRuta = '';
      return;
    }
    if (!this.activo || !this.mapa || this.calculandoRuta || Date.now() - this.ultimoCalculoRuta < 60000) return;
    const lat = fase === 'origen' ? this.viaje.latitud_origen : this.viaje.latitud_destino;
    const lng = fase === 'origen' ? this.viaje.longitud_origen : this.viaje.longitud_destino;
    if (lat == null || lng == null || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng))) {
      this.avisoRuta = `No se puede trazar la ruta: faltan las coordenadas ${fase === 'origen' ? 'de recogida' : 'del destino'}.`;
      return;
    }
    this.calculandoRuta = true;
    this.ultimoCalculoRuta = Date.now();
    const version = ++this.versionRuta;
    try {
      const { DirectionsService, DirectionsRenderer } = await google.maps.importLibrary('routes');
      const resultado = await new DirectionsService().route({
        origin: this.ultimaPosicion,
        destination: { lat: Number(lat), lng: Number(lng) },
        travelMode: 'DRIVING',
      });
      if (!this.activo || version !== this.versionRuta || fase !== this.faseRuta) return;
      this.dibujadorRuta ??= new DirectionsRenderer({ suppressMarkers: true, preserveViewport: true });
      this.dibujadorRuta.setMap(this.mapa);
      this.dibujadorRuta.setDirections(resultado);
      this.zone.run(() => { this.avisoRuta = ''; });
    } catch (error) {
      console.error('No se pudo calcular la ruta:', error);
      if (this.activo && version === this.versionRuta) this.zone.run(() => { this.avisoRuta = 'No se pudo trazar la ruta. Se intentará nuevamente.'; });
    } finally {
      this.calculandoRuta = false;
      if (this.activo && version !== this.versionRuta) this.actualizarRuta();
    }
  }

  private mostrarConductor(lat: number, lng: number) {
    this.ultimaPosicion = { lat, lng };
    if (!this.mapa) return;
    const posicion = { lat, lng };
    if (!this.marcadorConductor) {
      this.marcadorConductor = new google.maps.Marker({ map: this.mapa, position: posicion, title: 'Ubicación del conductor', label: 'C' });
      this.mapa.setCenter(posicion);
    } else this.marcadorConductor.setPosition(posicion);
    this.actualizarRuta();
  }

  private iniciarUbicacion() {
    if (!navigator.geolocation) { this.avisoUbicacion = 'La ubicación no está disponible en este dispositivo.'; return; }
    this.avisoUbicacion = 'Permite el acceso a tu ubicación para compartirla durante el servicio.';
    const recibirPosicion = (posicion: GeolocationPosition) => this.zone.run(() => {
      if (!this.activo || this.finalizado) return;
      const { latitude, longitude } = posicion.coords;
      this.mostrarConductor(latitude, longitude);
      if (this.enviandoUbicacion || Date.now() - this.ultimoEnvio < 10000) return;
      this.enviandoUbicacion = true;
      this.ultimoEnvio = Date.now();
      this.requestsService.actualizarUbicacion(this.viaje.id, latitude, longitude).subscribe({
        next: () => { this.enviandoUbicacion = false; this.avisoUbicacion = 'Ubicación compartida durante el servicio.'; },
        error: () => { this.enviandoUbicacion = false; if (this.activo) this.avisoUbicacion = 'No se pudo compartir tu ubicación. Comprueba tu conexión.'; },
      });
    });
    const errorGps = (error: GeolocationPositionError) => this.zone.run(() => {
      if (!this.activo) return;
      this.avisoUbicacion = error.code === 1 ? 'Permite el acceso a la ubicación en el navegador para compartirla.' : 'No se pudo obtener tu ubicación. Comprueba el GPS.';
    });
    const opciones = { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 };
    this.geoWatch = navigator.geolocation.watchPosition(recibirPosicion, errorGps, opciones);
    this.intervaloGps = setInterval(() => {
      if (this.activo) navigator.geolocation.getCurrentPosition(recibirPosicion, errorGps, opciones);
    }, 15000);
  }

  private consultarUbicacion() {
    this.requestsService.obtenerUbicacion(this.viaje.id).subscribe({
      next: (ubicacion) => {
        if (!this.activo || this.finalizado) return;
        if (!ubicacion || Date.now() - new Date(ubicacion.fecha_registro).getTime() > 60000) {
          this.marcadorConductor?.setMap(null);
          this.marcadorConductor = null;
          this.ultimaPosicion = undefined;
          this.actualizarRuta();
          this.avisoUbicacion = 'Ubicación del conductor no disponible o desactualizada.';
          return;
        }
        this.avisoUbicacion = '';
        this.mostrarConductor(ubicacion.latitud, ubicacion.longitud);
      },
      error: () => { if (this.activo && !this.finalizado) { this.marcadorConductor?.setMap(null); this.marcadorConductor = null; this.ultimaPosicion = undefined; this.actualizarRuta(); this.avisoUbicacion = 'No se pudo actualizar la ubicación del conductor.'; } },
    });
  }

  // --- LÓGICA DEL PASAJERO ---
iniciarMonitoreoPasajero() {
  console.log('Iniciando vigilancia del viaje ID:', this.viaje?.id);

  this.intervaloMonitor = setInterval(() => {
    if (!this.viaje?.id) return;

    this.requestsService.obtenerDetalleViaje(this.viaje.id).subscribe({
      next: (res: any) => {
        this.errorEstadoViaje = false;
        console.log('Estado actual en BD:', res.estado); 
        
        // ✨ AGREGA ESTA LÍNEA MÁGICA AQUÍ:
        // Esto toma toda la info que viene del servidor (incluyendo destino y origen)
        // y rellena los huecos vacíos en tu pantalla.
        this.viaje = res; 
        this.mostrarRuta();

        // --- El resto de tu lógica sigue igual ---
        if (res.estado === 'llegado') {
           this.estadoTexto = '¡El conductor ha llegado por ti! 🚕';
        } else if (res.estado === 'en_curso') {
           this.estadoTexto = 'Viaje iniciado. Rumbo al destino... 🏁';
        } else if (res.estado === 'finalizado') {
           clearInterval(this.intervaloMonitor);
           this.finalizado = true;
           this.actualizarRuta();
           this.marcadorConductor?.setMap(null);
        }
        if (res.estado !== 'finalizado') this.consultarUbicacion();
        
        this.cdr.detectChanges(); 
      },
      error: (err) => {
         this.errorEstadoViaje = true;
      }
    });

  }, 3000); 
}

  // --- LÓGICA DEL CONDUCTOR ---
  actualizarBoton() {
    const estado = this.viaje?.estado_real || this.viaje?.estado;
    const encomienda = this.viaje?.tipo === 'encomienda';
    if (estado === 'en_curso') {
      this.botonTexto = encomienda ? 'MARCAR ENTREGA' : 'FINALIZAR VIAJE';
      this.botonColor = 'danger';
    } else if (estado === 'conductor_en_punto' || estado === 'llegado') {
      this.botonTexto = encomienda ? 'REGISTRAR RECOGIDA' : 'INICIAR VIAJE';
      this.botonColor = 'success';
    } else {
      this.botonTexto = 'YA LLEGUÉ';
      this.botonColor = 'warning';
    }
  }

  calificar() {
    if (!this.viaje?.id || this.calificando || !Number.isInteger(Number(this.puntuacion)) || this.puntuacion < 1 || this.puntuacion > 5) return;
    this.calificando = true;
    this.requestsService.calificar(this.viaje.id, Number(this.puntuacion), this.comentario).subscribe({
      next: () => { this.calificando = false; this.presentToast('Calificación guardada', 'success'); this.irAlInicio(); },
      error: (err) => { this.calificando = false; this.presentToast(err.error?.message || 'No se pudo guardar la calificación', 'danger'); },
    });
  }

  irAlInicio() { this.navCtrl.navigateRoot('/pasajero/viajes', { queryParams: { inicio: Date.now() } }); }

  avanzarEstado() {
    if (!this.soyConductor || !this.viaje?.id || this.procesando) return;
    const estado = this.viaje.estado_real || this.viaje.estado;
    const encomienda = this.viaje.tipo === 'encomienda';
    const finalizando = estado === 'en_curso';
    const peticion = encomienda && finalizando
      ? this.requestsService.registrarEntrega(this.viaje.id)
      : encomienda && (estado === 'conductor_en_punto' || estado === 'llegado')
        ? this.requestsService.registrarRecogida(this.viaje.id)
        : this.requestsService.actualizarEstado(this.viaje.id, finalizando ? 'finalizado' : estado === 'conductor_en_punto' || estado === 'llegado' ? 'en_curso' : 'llegado');
    this.procesando = true;
    peticion.subscribe({
      next: () => {
        if (finalizando) {
          this.detenerSeguimiento();
          this.procesando = false;
          this.presentToast('Servicio completado. Cobrar: $' + this.viaje.precio, 'success');
          this.navCtrl.navigateRoot('/driver/feed');
          return;
        }
        this.requestsService.obtenerDetalleViaje(this.viaje.id).subscribe({
          next: (viaje) => { this.viaje = viaje; this.actualizarBoton(); this.actualizarRuta(); this.procesando = false; },
          error: () => { this.procesando = false; this.presentToast('No se pudo actualizar el servicio', 'danger'); },
        });
      },
      error: (err) => { this.procesando = false; this.presentToast(err.error?.message || 'No se pudo actualizar el servicio', 'danger'); },
    });
  }

  // ✅ AQUÍ ESTÁ EL ARREGLO IMPORTANTE:
  // Agregamos " = 'dark' " para que el color sea opcional
async presentToast(msg: string, color: string = 'dark') {
  const toast = await this.toastController.create({
    message: msg, 
    duration: 2000, 
    color: color, 
    position: 'top'
  });
  toast.present();
}
}
