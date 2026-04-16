import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, ToastController, LoadingController } from '@ionic/angular';
import { Router } from '@angular/router'; // Quitamos ActivatedRoute que no se usaba
import { RequestsService } from '../services/requests-service';
import { addIcons } from 'ionicons';
import { personCircleOutline, star, carSportOutline, checkmarkCircleOutline } from 'ionicons/icons';

@Component({
  selector: 'app-waiting-drivers',
  templateUrl: './waiting-drivers.page.html',
  styleUrls: ['./waiting-drivers.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class WaitingDriversPage implements OnInit, OnDestroy {

  private requestsService = inject(RequestsService);
  private router = inject(Router);
  private toastController = inject(ToastController);
  private loadingController = inject(LoadingController);

  // ID del viaje actual
  idViaje: number | null = null;

  // Lista de ofertas
  ofertas: any[] = [];
  
  // Intervalo para el polling
  intervalo: any;

  constructor() {
    addIcons({ personCircleOutline, star, carSportOutline, checkmarkCircleOutline });
  }

  ngOnInit() {
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state) {
      this.idViaje = navigation.extras.state['id_viaje'];
      console.log('Esperando ofertas para el viaje ID:', this.idViaje);
      
      this.iniciarBusquedaAutomatica();
    } else {
      this.router.navigate(['/home']); 
    }
  }

  ngOnDestroy() {
    if (this.intervalo) clearInterval(this.intervalo);
  }

  iniciarBusquedaAutomatica() {
    this.buscarOfertas();
    this.intervalo = setInterval(() => {
      this.buscarOfertas();
    }, 5000); 
  }

  buscarOfertas() {
    if (!this.idViaje) return;

    this.requestsService.obtenerOfertas(this.idViaje).subscribe({
      next: (data: any) => {
        this.ofertas = data; 
        console.log('Ofertas recibidas:', this.ofertas);
      },
      error: (err) => console.error('Error buscando ofertas', err)
    });
  }

  // --- AQUÍ ESTÁ EL CAMBIO PRINCIPAL ---
async aceptarConductor(oferta: any) {
    // 1. Detenemos la búsqueda para que no sigan llegando ofertas
    if (this.intervalo) clearInterval(this.intervalo);

    // 2. CREAMOS EL LOADING (Esta es la parte que te faltaba)
    const loading = await this.loadingController.create({ 
        message: 'Confirmando viaje...' 
    });
    await loading.present();

    // 3. Enviamos la petición al servidor
    this.requestsService.aceptarOferta({ id_oferta: oferta.id }).subscribe({
      next: async (res) => {
        await loading.dismiss(); // Ahora sí funcionará porque 'loading' existe
        
        this.presentToast('¡Viaje confirmado! El conductor viene en camino 🚗', 'success');

        // 4. Navegamos a la pantalla final con el ID CORRECTO
        this.router.navigate(['/trip-in-progress'], {
          state: { 
            rol: 'pasajero',
            viaje: {
              id: oferta.solicitud_id, // ✅ ID del Viaje (Correcto)
              conductor_id: oferta.conductor_id,
              precio: oferta.precio_oferta,
              
              // Ya no ponemos origen/destino aquí para evitar errores rojos.
              // La siguiente pantalla los buscará sola con el ID.
            }
          }
        });
      },
      error: async (err) => {
        await loading.dismiss(); // Cerramos el loading si falla
        console.error(err);
        this.presentToast('Error al confirmar. Intenta de nuevo.', 'danger');
        // Si falla, reiniciamos la búsqueda
        this.iniciarBusquedaAutomatica();
      }
    });
}

  async presentToast(msg: string, color: string) {
    const toast = await this.toastController.create({
      message: msg, duration: 2000, color: color, position: 'bottom'
    });
    toast.present();
  }
}