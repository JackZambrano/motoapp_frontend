import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, NavController, ToastController } from '@ionic/angular';
import { RequestsService } from '../services/requests-service';

@Component({
  selector: 'app-historial-pasajero',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  templateUrl: './historial-pasajero.page.html',
})
export class HistorialPasajeroPage {
  private service = inject(RequestsService);
  private nav = inject(NavController);
  private toast = inject(ToastController);
  viajes: any[] = [];
  cargando = false;
  guardando: number | null = null;
  puntuaciones: Record<number, number> = {};
  comentarios: Record<number, string> = {};
  ionViewWillEnter() { this.cargar(); }
  volver() { this.nav.navigateBack('/requests'); }
  cargar() {
    this.cargando = true;
    this.service.historialPasajero().subscribe({
      next: (viajes) => { this.viajes = viajes; this.cargando = false; },
      error: () => { this.cargando = false; this.mensaje('No se pudo cargar el historial', 'danger'); },
    });
  }
  calificar(viaje: any) {
    const puntos = Number(this.puntuaciones[viaje.id]);
    if (!Number.isInteger(puntos) || puntos < 1 || puntos > 5 || this.guardando !== null) return;
    this.guardando = viaje.id;
    this.service.calificar(viaje.id, puntos, this.comentarios[viaje.id] || '').subscribe({
      next: () => { this.guardando = null; this.mensaje('Calificación guardada', 'success'); this.cargar(); },
      error: (err) => { this.guardando = null; this.mensaje(err.error?.message || 'No se pudo guardar la calificación', 'danger'); },
    });
  }
  private async mensaje(message: string, color: string) { const t = await this.toast.create({ message, color, duration: 2500 }); await t.present(); }
}
