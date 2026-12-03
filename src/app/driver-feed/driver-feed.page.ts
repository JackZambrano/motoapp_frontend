import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { RequestsService } from './../services/requests-service';
import { DisponibilidadService } from '../services/disponibilidad.service';
import { addIcons } from 'ionicons';
import { personOutline, cubeOutline, locationOutline, cashOutline } from 'ionicons/icons';

@Component({
  selector: 'app-driver-feed',
  templateUrl: './driver-feed.page.html',
  styleUrls: ['./driver-feed.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class DriverFeedPage implements OnInit, OnDestroy {

  // 1. AQUÍ DEFINIMOS EL NOMBRE (requestsService)
  private requestsService = inject(RequestsService);
  private router = inject(Router);
  disponibilidad = inject(DisponibilidadService);
  
  viajesDisponibles: any[] = [];
  intervaloValidacion: any; 
  private consultandoActivo = false;
  private navegandoAlServicio = false;

  constructor() {
    addIcons({ personOutline, cubeOutline, locationOutline, cashOutline });
  }

  ngOnInit() {
    this.disponibilidad.cargar();
    this.cargarViajes();
    this.iniciarVigilancia();
  }

  ionViewWillEnter() {
    this.cargarViajes();
    this.navegandoAlServicio = false;
    this.iniciarVigilancia();
  }

  ionViewWillLeave() {
    // La pestaña puede conservarse en memoria; el intervalo comprueba la ruta visible.
  }

  ngOnDestroy() {
    this.detenerVigilancia();
  }

  iniciarVigilancia() {
    this.detenerVigilancia(); 
    this.intervaloValidacion = setInterval(() => {
      if (!this.enSolicitudes()) return;
      this.cargarViajes();
    }, 3000);
  }

  detenerVigilancia() {
    if (this.intervaloValidacion) clearInterval(this.intervaloValidacion);
  }

  verificarSiGane() {
    if (!this.enSolicitudes() || this.consultandoActivo || this.navegandoAlServicio) return;
    // 1. OBTENER ID REAL DEL CONDUCTOR
    const usuarioString = localStorage.getItem('usuario_actual');
    if (!usuarioString) return; 

    const conductor = JSON.parse(usuarioString);

    // 2. USAR EL NOMBRE CORRECTO AQUÍ (requestsService)
    this.consultandoActivo = true;
    this.requestsService.verificarViajeActivo(conductor.id).subscribe({
      next: (res: any) => {
        this.consultandoActivo = false;
        if (res.activo && this.enSolicitudes() && !this.navegandoAlServicio) {
          this.navegandoAlServicio = true;
          console.log('¡GANASTE UN VIAJE!', res.viaje);
          
          this.router.navigate(['/trip-in-progress'], {
            state: { 
              rol: 'conductor', 
              viaje: res.viaje 
            }
          });
        }
      },
      error: (err) => { this.consultandoActivo = false; console.log('Esperando resultados...', err.status); }
    });
  }

  private enSolicitudes() {
    return this.router.url.split('?')[0].replace(/\/$/, '') === '/driver/feed';
  }

  cargarViajes(event?: any) {
    if (!this.disponibilidad.disponible) {
      this.viajesDisponibles = [];
      if (event) event.target.complete();
      return;
    }
    // USAR EL NOMBRE CORRECTO AQUÍ TAMBIÉN
    this.requestsService.obtenerPendientes().subscribe({
      next: (data: any) => {
        this.viajesDisponibles = this.disponibilidad.disponible ? data : [];
        if (event) event.target.complete();
      },
      error: (err) => {
        console.error(err);
        if (event) event.target.complete();
      }
    });
  }

  handleRefresh(event: any) {
    this.cargarViajes(event);
  }

  verDetalle(viaje: any) {
    this.router.navigate(['/driver-offer'], { 
      state: { viaje: viaje } 
    });
  }
}
