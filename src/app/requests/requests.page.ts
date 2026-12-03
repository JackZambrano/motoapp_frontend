import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, Subscription } from 'rxjs';
import { RequestsService } from '../services/requests-service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { PersonalTripPage } from '../personal-trip/personal-trip.page';
import { SendPackagePage } from '../send-package/send-package.page';
import { AuthService } from '../services/auth-service';

declare const google: any;

@Component({
  selector: 'app-requests',
  templateUrl: './requests.page.html',
  styleUrls: ['./requests.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, PersonalTripPage, SendPackagePage],
})
export class RequestsPage implements AfterViewInit, OnDestroy {
  @ViewChild('mapa', { static: true }) mapaElement!: ElementRef<HTMLElement>;
  selectedOption = '';
  mostrandoOpciones = false;
  servicioActivo = '';
  errorMapa = '';
  viajeActivo: any = null;
  solicitudPendiente: any = null;
  solicitudesPendientes: any[] = [];
  mostrandoSolicitudes = false;
  ofertasPendientes = 0;
  private ofertasVistas = new Set<number>();
  private revisionOfertas = 0;
  errorServicioActivo = '';
  private destruido = false;
  private revisionServicio = 0;
  private regresoAlInicio: Subscription;
  private mapa: any;
  private marcadoresConductores = new Map<number, any>();
  private intervaloConductores?: ReturnType<typeof setInterval>;
  private intervaloServicios?: ReturnType<typeof setInterval>;

  constructor(route: ActivatedRoute, private router: Router, private solicitudes: RequestsService, private http: HttpClient, private auth: AuthService, private toast: ToastController) {
    this.regresoAlInicio = route.queryParams.subscribe((params) => {
      if (params['inicio']) {
        this.restablecerPantalla();
        this.viajeActivo = null;
        this.solicitudPendiente = null;
        this.solicitudesPendientes = [];
        this.consultarServicioActivo();
      }
    });
  }

  ionViewWillEnter() {
    this.restablecerPantalla();
    this.consultarServicioActivo();
    if (this.intervaloServicios) clearInterval(this.intervaloServicios);
    this.intervaloServicios = setInterval(() => this.consultarServicioActivo(), 5000);
  }

  ionViewWillLeave() { if (this.intervaloServicios) clearInterval(this.intervaloServicios); this.intervaloServicios = undefined; ++this.revisionServicio; ++this.revisionOfertas; }

  consultarServicioActivo() {
    const revision = ++this.revisionServicio;
    this.errorServicioActivo = '';
    forkJoin({ activo: this.solicitudes.servicioActivoPasajero(), pendiente: this.solicitudes.solicitudPendientePasajero() }).subscribe({
      next: (respuesta) => {
        if (this.destruido || revision !== this.revisionServicio) return;
        this.viajeActivo = respuesta.activo.activo ? respuesta.activo.viaje : null;
        this.solicitudPendiente = respuesta.pendiente.pendiente ? respuesta.pendiente.viaje : null;
        this.solicitudesPendientes = respuesta.pendiente.viajes ?? (this.solicitudPendiente ? [this.solicitudPendiente] : []);
        this.consultarOfertasEnMapa(this.solicitudesPendientes);
      },
      error: () => { if (!this.destruido && revision === this.revisionServicio) this.errorServicioActivo = 'No se pudo comprobar si tienes un servicio activo.'; },
    });
  }

  private consultarOfertasEnMapa(solicitudes: any[]) {
    const revision = ++this.revisionOfertas;
    if (!solicitudes.length) { this.ofertasPendientes = 0; return; }
    forkJoin(solicitudes.map((solicitud) => this.solicitudes.obtenerOfertas(solicitud.id))).subscribe({
      next: (resultados: any[]) => {
        if (this.destruido || revision !== this.revisionOfertas) return;
        const pendientes: any[] = [];
        for (const ofertas of resultados) {
          const ultimas = new Map<number, any>();
          for (const oferta of ofertas) {
            const anterior = ultimas.get(oferta.conductor_id);
            if (!anterior || oferta.id > anterior.id) ultimas.set(oferta.conductor_id, oferta);
          }
          pendientes.push(...[...ultimas.values()].filter((oferta) => oferta.estado === 'pendiente' && Number(oferta.usuario_id) !== Number(this.auth.usuario?.id)));
        }
        this.ofertasPendientes = pendientes.length;
        const nuevas = pendientes.filter((oferta) => !this.ofertasVistas.has(oferta.id));
        pendientes.forEach((oferta) => this.ofertasVistas.add(oferta.id));
        if (nuevas.length) void this.mostrarAvisoOferta(nuevas.length);
      },
      error: () => { /* El siguiente sondeo vuelve a intentarlo. */ },
    });
  }

  private async mostrarAvisoOferta(cantidad: number) {
    const aviso = await this.toast.create({
      message: cantidad === 1 ? 'Un conductor ha enviado una oferta. Revisa tus solicitudes vigentes.' : `Tienes ${cantidad} nuevas ofertas. Revisa tus solicitudes vigentes.`,
      duration: 5000,
      position: 'top',
      color: 'primary',
    });
    if (!this.destruido && this.intervaloServicios) await aviso.present();
  }

  retomarServicio() {
    if (this.viajeActivo) this.router.navigate(['/trip-in-progress'], { state: { rol: 'pasajero', viaje: this.viajeActivo } });
  }

  retomarSolicitud(solicitud: any) {
    if (solicitud) this.router.navigate(['/waiting-drivers'], { state: { id_viaje: solicitud.id } });
  }

  private restablecerPantalla() {
    this.servicioActivo = '';
    this.mostrandoOpciones = false;
    this.selectedOption = '';
    this.mostrandoSolicitudes = false;
  }

  async ngAfterViewInit() {
    this.consultarServicioActivo();
    try {
      for (let i = 0; i < 50 && !(globalThis as any).google?.maps?.importLibrary; i++) {
        await new Promise((resolve) => setTimeout(resolve, 100));
        if (this.destruido) return;
      }
      if (!(globalThis as any).google?.maps?.importLibrary) throw new Error('Google Maps no disponible');
      const { Map } = await google.maps.importLibrary('maps');
      if (this.destruido) return;
      this.mapa = new Map(this.mapaElement.nativeElement, {
        center: { lat: -0.78, lng: -80.26 },
        zoom: 14,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
      });
      this.actualizarConductores();
      this.intervaloConductores = setInterval(() => this.actualizarConductores(), 15000);
    } catch (error) {
      console.error('No se pudo cargar el mapa principal:', error);
      this.errorMapa = 'No se pudo cargar el mapa. Comprueba tu conexión.';
    }
  }

  private actualizarConductores() {
    if (!this.mapa || this.destruido || !this.router.url.startsWith('/pasajero/viajes')) return;
    this.http.get<Array<{ id: number; latitud: number; longitud: number }>>(`${environment.apiUrl}/usuarios/conductores-disponibles`).subscribe({
      next: (conductores) => {
        if (this.destruido) return;
        const ids = new Set(conductores.map((c) => c.id));
        this.marcadoresConductores.forEach((marcador, id) => { if (!ids.has(id)) { marcador.setMap(null); this.marcadoresConductores.delete(id); } });
        for (const conductor of conductores) {
          const position = { lat: conductor.latitud, lng: conductor.longitud };
          const marcador = this.marcadoresConductores.get(conductor.id);
          if (marcador) marcador.setPosition(position);
          else this.marcadoresConductores.set(conductor.id, new google.maps.Marker({ map: this.mapa, position, title: 'Conductor disponible', label: 'C' }));
        }
      },
      error: () => { this.marcadoresConductores.forEach((marcador) => marcador.setMap(null)); this.marcadoresConductores.clear(); },
    });
  }

  continuar() {
    this.servicioActivo = this.selectedOption;
    this.mostrandoOpciones = false;
  }

  ngOnDestroy() { this.destruido = true; this.regresoAlInicio.unsubscribe(); if (this.intervaloConductores) clearInterval(this.intervaloConductores); if (this.intervaloServicios) clearInterval(this.intervaloServicios); this.marcadoresConductores.forEach((marcador) => marcador.setMap(null)); }
}
