import { RequestsService } from './../services/requests-service';
import { Router } from '@angular/router';
import { Component, inject } from '@angular/core'; 
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular'; 
import { addIcons } from 'ionicons';
import { arrowBackOutline } from 'ionicons/icons';

@Component({
  selector: 'app-personal-trip',
  templateUrl: './personal-trip.page.html',
  styleUrls: ['./personal-trip.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class PersonalTripPage  {

  // 1. INYECCIÓN DE DEPENDENCIAS
  private router = inject(Router);
  private solicitudesService = inject(RequestsService);
  private toastController = inject(ToastController);

  // 2. VARIABLES DEL FORMULARIO
  origin: string = '';      
  destination: string = ''; 
  offerValue: number = 0.5;

  constructor() {
    addIcons({ 'arrow-back-outline': arrowBackOutline });
  }

  // Lógica del Precio
  increaseValue() {
    this.offerValue = parseFloat((this.offerValue + 0.25).toFixed(2));
  }

  decreaseValue() {
    const next = parseFloat((this.offerValue - 0.25).toFixed(2));
    this.offerValue = Math.max(0.5, next);
  }

  // 3. FUNCIÓN PARA ENVIAR AL BACKEND
  createRequest() {
    
    // Validación simple
   const usuarioString = localStorage.getItem('usuario_actual');
const usuario = usuarioString ? JSON.parse(usuarioString) : null;

if (!usuario) {
  this.presentToast('Error: No has iniciado sesión', 'danger');
  this.router.navigate(['/login']);
  return;
}

    const requestData = {
      cliente_id: usuario.id, 
      origen: this.origin,
      destino: this.destination,
      precio: this.offerValue,
      tipo: 'viaje' 
    };

    console.log('Enviando datos:', requestData);

    this.solicitudesService.crearSolicitud(requestData).subscribe({
      next: (res: any) => {
        console.log('Éxito:', res);
        this.presentToast('¡Solicitud creada! Esperando conductores...', 'success');
        
        // --- CAMBIO IMPORTANTE AQUÍ (Igual que en encomienda) ---
        
        // 1. Obtenemos el ID del viaje recién creado
        // (Ajustamos según cómo venga del backend, usualmente res.data.id)
        const idNuevo = res.data ? res.data.id : res.id_solicitud;

        // 2. Navegamos a la pantalla de espera pasándole el ID
        this.router.navigate(['/waiting-drivers'], {
          state: { id_viaje: idNuevo }
        });
      },
      error: (err) => {
        console.error('Error:', err);
        this.presentToast('Error al conectar con el servidor', 'danger');
      }
    });
  }

  // Función auxiliar para mostrar mensajes
  async presentToast(msg: string, color: string) {
    const toast = await this.toastController.create({
      message: msg,
      duration: 2000,
      color: color,
      position: 'bottom'
    });
    toast.present();
  }

  // Navegación
  godestination() {
    this.router.navigate(['/created-destination']);
  }

  goBack() {
    this.router.navigate(['/requests']);
  }
}