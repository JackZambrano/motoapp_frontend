import { Router } from '@angular/router';
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowBackOutline } from 'ionicons/icons';
import { RequestsService } from './../services/requests-service';

@Component({
  selector: 'app-send-package',
  templateUrl: './send-package.page.html',
  styleUrls: ['./send-package.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class SendPackagePage  {

  private router = inject(Router);
  private solicitudesService = inject(RequestsService);
  private toastController = inject(ToastController);

  // VARIABLES
  origin: string = '';
  destination: string = '';
  receiverName: string = ''; 
  offerValue: number = 0.5;

  constructor() {
    addIcons({ 'arrow-back-outline': arrowBackOutline });
  }

  increaseValue() {
    this.offerValue = parseFloat((this.offerValue + 0.25).toFixed(2));
  }

  decreaseValue() {
    const next = parseFloat((this.offerValue - 0.25).toFixed(2));
    this.offerValue = Math.max(0.5, next);
  }

  createRequest() {
    // Validamos que haya puesto el nombre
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
      tipo: 'encomienda',
      
      // Guardamos el nombre en la descripción
      descripcion: `Recibe: ${this.receiverName}`, 
      telefono_receptor: '' 
    };

    console.log('Enviando:', requestData);

    this.solicitudesService.crearSolicitud(requestData).subscribe({
      next: (res: any) => {
        console.log('Respuesta del servidor:', res);
        this.presentToast('¡Encomienda solicitada!', 'success');
        
        // --- CAMBIO IMPORTANTE AQUÍ ---
        // 1. Obtenemos el ID del viaje creado (está en res.data.id según tu backend)
        const idNuevo = res.data ? res.data.id : res.id_solicitud;

        // 2. Navegamos a la pantalla de espera pasándole ese ID
        this.router.navigate(['/waiting-drivers'], {
          state: { id_viaje: idNuevo }
        });
      },
      error: (err) => {
        console.error(err);
        this.presentToast('Error al conectar', 'danger');
      }
    });
  }

  async presentToast(msg: string, color: string) {
    const toast = await this.toastController.create({
      message: msg,
      duration: 2000,
      color: color,
      position: 'bottom'
    });
    toast.present();
  }

  godestination() { this.router.navigate(['/created-destination']); }
  goBack() { this.router.navigate(['/requests']); }
}