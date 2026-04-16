import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { RequestsService } from './../services/requests-service';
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
  
  viajesDisponibles: any[] = [];
  intervaloValidacion: any; 

  constructor() {
    addIcons({ personOutline, cubeOutline, locationOutline, cashOutline });
  }

  ngOnInit() {
    this.cargarViajes();
  }

  ionViewWillEnter() {
    this.cargarViajes();
    this.iniciarVigilancia(); 
  }

  ionViewWillLeave() {
    this.detenerVigilancia();
  }

  ngOnDestroy() {
    this.detenerVigilancia();
  }

  iniciarVigilancia() {
    this.detenerVigilancia(); 
    
    this.intervaloValidacion = setInterval(() => {
      this.verificarSiGane();
    }, 3000);
  }

  detenerVigilancia() {
    if (this.intervaloValidacion) clearInterval(this.intervaloValidacion);
  }

  verificarSiGane() {
    // 1. OBTENER ID REAL DEL CONDUCTOR
    const usuarioString = localStorage.getItem('usuario_actual');
    if (!usuarioString) return; 

    const conductor = JSON.parse(usuarioString);

    // 2. USAR EL NOMBRE CORRECTO AQUÍ (requestsService)
    this.requestsService.verificarViajeActivo(conductor.id).subscribe({
      next: (res: any) => {
        if (res.activo) {
          console.log('¡GANASTE UN VIAJE!', res.viaje);
          this.detenerVigilancia(); 
          
          this.router.navigate(['/trip-in-progress'], {
            state: { 
              rol: 'conductor', 
              viaje: res.viaje 
            }
          });
        }
      },
      error: (err) => console.log('Esperando resultados...', err.status)
    });
  }

  cargarViajes(event?: any) {
    // USAR EL NOMBRE CORRECTO AQUÍ TAMBIÉN
    this.requestsService.obtenerPendientes().subscribe({
      next: (data: any) => {
        this.viajesDisponibles = data;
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