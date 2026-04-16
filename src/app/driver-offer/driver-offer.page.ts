import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, NavController, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { RequestsService } from './../services/requests-service';
import { addIcons } from 'ionicons';
// 1. IMPORTAMOS LOS ICONOS QUE USA EL DISEÑO HTML
import { arrowBackOutline, locationOutline, cashOutline, personOutline, cubeOutline } from 'ionicons/icons';

@Component({
  selector: 'app-driver-offer',
  templateUrl: './driver-offer.page.html',
  styleUrls: ['./driver-offer.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class DriverOfferPage implements OnInit {

  // INYECCIONES
  private router = inject(Router);
  private navCtrl = inject(NavController);
  private requestsService = inject(RequestsService); // Nombre corregido
  private toastController = inject(ToastController);

  // Datos del viaje
  viaje: any = null;
  
  // Oferta del conductor
  miOferta: number = 0;

  constructor() {
    // 2. REGISTRAMOS TODOS LOS ICONOS
    addIcons({ arrowBackOutline, locationOutline, cashOutline, personOutline, cubeOutline });
  }

  ngOnInit() {
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state) {
      this.viaje = navigation.extras.state['viaje'];
      
      // Iniciamos con el precio sugerido
      if (this.viaje) {
        this.miOferta = parseFloat(this.viaje.precio);
      }
    }
  }

  subirPrecio() {
    this.miOferta = parseFloat((this.miOferta + 0.25).toFixed(2));
  }

  bajarPrecio() {
    if (this.miOferta > 0.25) {
      this.miOferta = parseFloat((this.miOferta - 0.25).toFixed(2));
    }
  }

 enviarOferta() {
  if (!this.viaje) return;

  // 1. SACAMOS AL CONDUCTOR REAL
  const usuarioString = localStorage.getItem('usuario_actual');
  
  if (!usuarioString) {
    this.presentToast('Error: Sesión caducada', 'danger');
    return; // O redirigir al login
  }

  const conductor = JSON.parse(usuarioString);

  const datosOferta = {
    solicitud_id: this.viaje.id,
    
    // ❌ ANTES: conductor_id: 2
    // ✅ AHORA: Usamos el ID real
    conductor_id: conductor.id, 
    
    precio: this.miOferta
  };

  console.log('Enviando oferta real...', datosOferta);

  this.requestsService.crearOferta(datosOferta).subscribe({
    next: (res) => {
      this.presentToast('¡Oferta enviada al pasajero!', 'success');
      this.navCtrl.back(); 
    },
    error: (err) => {
      console.error(err);
      this.presentToast('Error al enviar oferta: ' + err.message, 'danger');
    }
  });
}

  async presentToast(msg: string, color: string) {
    const toast = await this.toastController.create({
      message: msg, duration: 2000, color: color, position: 'bottom'
    });
    toast.present();
  }

  goBack() {
    this.navCtrl.back();
  }
}