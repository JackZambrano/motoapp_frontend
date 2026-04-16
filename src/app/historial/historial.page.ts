import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, NavController } from '@ionic/angular';
import { RequestsService } from '../services/requests-service';
import { addIcons } from 'ionicons';
import { arrowBackOutline, walletOutline, calendarOutline, locationOutline, personOutline, timeOutline } from 'ionicons/icons';

@Component({
  selector: 'app-historial', // <--- CAMBIADO
  templateUrl: './historial.page.html', // <--- CAMBIADO
  styleUrls: ['./historial.page.scss'], // <--- CAMBIADO
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class HistorialPage implements OnInit { // <--- CAMBIADO A HistorialPage

  private requestsService = inject(RequestsService);
  private navCtrl = inject(NavController);

  viajes: any[] = [];
  totalGanado: number = 0;
  cargando: boolean = true;
  usuario: any = null;

  constructor() {
    addIcons({ arrowBackOutline, walletOutline, calendarOutline, locationOutline, personOutline, timeOutline });
  }

  ngOnInit() {
    this.cargarHistorial();
  }

  cargarHistorial() {
    const usuarioString = localStorage.getItem('usuario_actual');
    
    if (!usuarioString) {
      console.log('No hay usuario logueado');
      this.cargando = false;
      return;
    }

    this.usuario = JSON.parse(usuarioString);

    // Llamamos al servicio
    this.requestsService.obtenerHistorial(this.usuario.id).subscribe({
      next: (res: any) => {
        console.log('Historial recibido:', res);
        this.viajes = res;
        this.calcularTotalGanancias();
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error al cargar historial:', err);
        this.cargando = false;
      }
    });
  }

  calcularTotalGanancias() {
    this.totalGanado = this.viajes.reduce((acumulado, viaje) => {
      return acumulado + parseFloat(viaje.precio || 0);
    }, 0);
  }

  goBack() {
    this.navCtrl.back();
  }
}