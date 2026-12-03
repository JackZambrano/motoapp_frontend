import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, NavController, AlertController, ToastController } from '@ionic/angular';
import { Destino, DestinosService } from '../services/destinos-service';
import { LocationPickerComponent } from './location-picker.component';

@Component({
  selector: 'app-created-destination',
  templateUrl: './created-destination.page.html',
  styleUrls: ['./created-destination.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, LocationPickerComponent],
})
export class CreatedDestinationPage {
  private service = inject(DestinosService);
  private nav = inject(NavController);
  private alert = inject(AlertController);
  private toast = inject(ToastController);
  destinos: Destino[] = [];
  cargando = false;
  mostrandoEditor = false;
  destinoEditando?: Destino;

  ionViewWillEnter() { this.cargar(); }
  cargar() {
    this.cargando = true;
    this.service.listar().subscribe({
      next: (destinos) => { this.destinos = destinos; this.cargando = false; },
      error: () => { this.cargando = false; this.mensaje('No se pudieron cargar los destinos'); },
    });
  }
  goBack() { this.nav.back(); }
  editar(destino?: Destino) { this.destinoEditando = destino; this.mostrandoEditor = true; }
  guardar(datos: Omit<Destino, 'id'>) {
    const solicitud = this.destinoEditando ? this.service.actualizar(this.destinoEditando.id, datos) : this.service.crear(datos);
    solicitud.subscribe({
      next: () => { this.mostrandoEditor = false; this.cargar(); },
      error: (err) => this.mensaje(err.error?.message || 'No se pudo guardar'),
    });
  }
  async eliminar(destino: Destino) {
    const dialogo = await this.alert.create({
      header: 'Eliminar destino', message: `¿Eliminar ${destino.nombre}?`,
      buttons: [{ text: 'Cancelar', role: 'cancel' }, { text: 'Eliminar', role: 'destructive', handler: () => this.service.eliminar(destino.id).subscribe({ next: () => this.cargar(), error: () => this.mensaje('No se pudo eliminar') }) }],
    });
    await dialogo.present();
  }
  async mensaje(message: string) { const toast = await this.toast.create({ message, duration: 2500, color: 'danger' }); await toast.present(); }
}
