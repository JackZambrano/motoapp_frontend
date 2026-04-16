import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController, NavController } from '@ionic/angular';
import { Router } from '@angular/router';
import { RequestsService } from '../services/requests-service';
import { addIcons } from 'ionicons';
import { callOutline, mapOutline, shieldCheckmarkOutline, paperPlaneOutline, carSportOutline } from 'ionicons/icons';

@Component({
  selector: 'app-trip-in-progress',
  templateUrl: './trip-in-progress.page.html',
  styleUrls: ['./trip-in-progress.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class TripInProgressPage implements OnInit, OnDestroy {

  private router = inject(Router);
  private requestsService = inject(RequestsService);
  private toastController = inject(ToastController);
  private navCtrl = inject(NavController);
  private cdr = inject(ChangeDetectorRef);

  viaje: any;
  soyConductor: boolean = false; 

  estadoTexto: string = 'Conductor en camino...';
  botonTexto: string = 'YA LLEGUÉ';
  botonColor: string = 'warning';

  intervaloMonitor: any;

  constructor() {
    addIcons({ callOutline, mapOutline, shieldCheckmarkOutline, paperPlaneOutline, carSportOutline });
  }

  ngOnInit() {
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state) {
      this.viaje = navigation.extras.state['viaje'];
      this.soyConductor = navigation.extras.state['rol'] === 'conductor';

      console.log('Modo:', this.soyConductor ? 'CONDUCTOR' : 'PASAJERO');

      if (!this.soyConductor) {
        this.iniciarMonitoreoPasajero();
      }
    }
  }

  ngOnDestroy() {
    if (this.intervaloMonitor) clearInterval(this.intervaloMonitor);
  }

  // --- LÓGICA DEL PASAJERO ---
iniciarMonitoreoPasajero() {
  console.log('Iniciando vigilancia del viaje ID:', this.viaje?.id);

  this.intervaloMonitor = setInterval(() => {
    if (!this.viaje?.id) return;

    this.requestsService.obtenerDetalleViaje(this.viaje.id).subscribe({
      next: (res: any) => {
        console.log('Estado actual en BD:', res.estado); 
        
        // ✨ AGREGA ESTA LÍNEA MÁGICA AQUÍ:
        // Esto toma toda la info que viene del servidor (incluyendo destino y origen)
        // y rellena los huecos vacíos en tu pantalla.
        this.viaje = res; 

        // --- El resto de tu lógica sigue igual ---
        if (res.estado === 'llegado') {
           this.estadoTexto = '¡El conductor ha llegado por ti! 🚕';
        } else if (res.estado === 'en_curso') {
           this.estadoTexto = 'Viaje iniciado. Rumbo al destino... 🏁';
        } else if (res.estado === 'finalizado') {
           this.presentToast('Viaje finalizado. ¡Gracias!', 'success');
           this.navCtrl.navigateRoot('/home');
        }
        
        this.cdr.detectChanges(); 
      },
      error: (err) => {
         // ... tu manejo de error 404 ...
      }
    });

  }, 3000); 
}

  // --- LÓGICA DEL CONDUCTOR ---
  avanzarEstado() {
    if (!this.soyConductor) return;

    let nuevoEstado = '';

    if (this.botonTexto === 'YA LLEGUÉ') {
      nuevoEstado = 'llegado';
      this.botonTexto = 'INICIAR VIAJE';
      this.botonColor = 'success';
      // ALERTA: Esta línea causaba el error. Ahora funcionará.
      this.presentToast('Notificando al pasajero...'); 
    
    } else if (this.botonTexto === 'INICIAR VIAJE') {
      nuevoEstado = 'en_curso';
      this.botonTexto = 'FINALIZAR VIAJE';
      this.botonColor = 'danger';
      // ALERTA: Esta línea causaba el error. Ahora funcionará.
      this.presentToast('Viaje iniciado.'); 

    } else {
      this.finalizarViaje();
      return;
    }

    // COMO YA NO HAY ERROR ARRIBA, EL CÓDIGO AHORA LLEGARÁ AQUÍ
    console.log('Enviando estado a BD:', nuevoEstado); 
    this.requestsService.actualizarEstado(this.viaje.id, nuevoEstado).subscribe();
  }

  finalizarViaje() {
    this.requestsService.actualizarEstado(this.viaje.id, 'finalizado').subscribe({
      next: () => {
        this.presentToast('Viaje completado. Cobrar: $' + this.viaje.precio, 'success');
        this.navCtrl.navigateRoot('/driver-feed');
      }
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