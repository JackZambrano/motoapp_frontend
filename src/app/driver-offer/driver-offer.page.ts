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
  enviando = false;

  get respuestaPendiente(): boolean {
    const oferta = this.viaje?.oferta_propia;
    return !!oferta && oferta.estado === 'pendiente' && oferta.respuesta_del_pasajero;
  }

  get puedeOfertar(): boolean {
    return !this.viaje?.oferta_propia || this.respuestaPendiente;
  }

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
        this.miOferta = parseFloat(this.respuestaPendiente ? this.viaje.oferta_propia.precio : this.viaje.precio);
      }
    }
  }

  subirPrecio() {
    this.miOferta = parseFloat((this.miOferta + 0.25).toFixed(2));
  }

  bajarPrecio() {
    if (this.miOferta > 0.75) {
      this.miOferta = parseFloat((this.miOferta - 0.25).toFixed(2));
    }
  }

  aceptarPrecioInicial() {
    if (!this.viaje || this.viaje.oferta_propia) return;
    this.enviarOferta(Number(this.viaje.precio));
  }

  enviarOferta(precio: number = this.miOferta) {
    if (!this.viaje || !this.puedeOfertar || this.enviando) return;

    // El backend identifica al conductor por el token de sesión,
    // así que no se envía el id del conductor desde aquí.
    const datosOferta = {
      solicitud_id: this.viaje.id,
      precio
    };

    console.log('Enviando oferta...', datosOferta);

    this.enviando = true;
    this.requestsService.crearOferta(datosOferta).subscribe({
      next: () => {
        this.enviando = false;
        this.presentToast(Number(precio) === Number(this.viaje.precio) ? 'Aceptaste la tarifa. Espera que el pasajero confirme.' : '¡Oferta enviada al pasajero!', 'success');
        this.navCtrl.back();
      },
      error: (err) => {
        this.enviando = false;
        console.error(err);
        const mensaje = err?.error?.message ?? 'No se pudo enviar la oferta';
        this.presentToast('Error: ' + mensaje, 'danger');
      }
    });
  }

  aceptarRespuesta() {
    if (!this.respuestaPendiente) return;
    this.requestsService.aceptarContraoferta(this.viaje.oferta_propia.id).subscribe({
      next: () => {
        this.presentToast('Contraoferta aceptada', 'success');
        this.router.navigate(['/driver/feed']);
      },
      error: (err) => this.presentToast(err.error?.message || 'No se pudo aceptar', 'danger'),
    });
  }

  rechazarRespuesta() {
    if (!this.respuestaPendiente) return;
    this.requestsService.rechazarOferta(this.viaje.oferta_propia.id).subscribe({
      next: () => { this.presentToast('Negociación cerrada', 'success'); this.navCtrl.back(); },
      error: (err) => this.presentToast(err.error?.message || 'No se pudo rechazar', 'danger'),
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
