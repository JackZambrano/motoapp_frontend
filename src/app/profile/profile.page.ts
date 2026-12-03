import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { IonicModule, NavController, ToastController, AlertController } from '@ionic/angular';
import { environment } from '../../environments/environment';
import { DisponibilidadService } from '../services/disponibilidad.service';
import { addIcons } from 'ionicons';
import { AuthService } from '../services/auth-service';
import { personCircleOutline, logOutOutline, carSportOutline, mailOutline, callOutline } from 'ionicons/icons';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class ProfilePage implements OnInit, OnDestroy {

  private navCtrl = inject(NavController);
  private auth = inject(AuthService);
  private http = inject(HttpClient);
  private toast = inject(ToastController);
  private alert = inject(AlertController);
  private disponibilidad = inject(DisponibilidadService);
  usuario: any = {};
  fotoUrl = '';
  guardandoFoto = false;
  private revisionFoto = 0;

  constructor() {
    addIcons({ personCircleOutline, logOutOutline, carSportOutline, mailOutline, callOutline });
  }

  ngOnInit() {
    // 1. Sacamos los datos de la mochila
    const data = localStorage.getItem('usuario_actual');
    if (data) {
      this.usuario = JSON.parse(data);
    }
    if (this.usuario.rol === 'pasajero') this.cargarFoto();
  }

  ionViewWillEnter() {
    this.usuario = this.auth.usuario || {};
    if (this.usuario.rol === 'pasajero') this.cargarFoto();
  }

  ngOnDestroy() { this.revisionFoto++; this.liberarFoto(); }

  private liberarFoto() { if (this.fotoUrl) URL.revokeObjectURL(this.fotoUrl); this.fotoUrl = ''; }

  cargarFoto() {
    const revision = ++this.revisionFoto;
    this.http.get(`${environment.apiUrl}/usuarios/mi-foto`, { responseType: 'blob' }).subscribe({
      next: (foto) => {
        if (revision !== this.revisionFoto) return;
        this.liberarFoto();
        this.fotoUrl = URL.createObjectURL(foto);
      },
      error: (err) => { if (revision === this.revisionFoto && err.status !== 404) this.mensaje('No se pudo cargar la foto', 'danger'); },
    });
  }

  async advertirCambioFoto(input: HTMLInputElement) {
    if (this.guardandoFoto) return;
    const aviso = await this.alert.create({
      header: 'Cambiar foto de perfil',
      message: 'Solo puedes cambiar tu foto una vez cada 30 días. ¿Quieres continuar?',
      buttons: [{ text: 'Cancelar', role: 'cancel' }, { text: 'Continuar', handler: () => input.click() }],
    });
    await aviso.present();
  }

  seleccionarFoto(evento: Event) {
    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0];
    input.value = '';
    if (!archivo || this.guardandoFoto) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(archivo.type) || archivo.size > 2 * 1024 * 1024 || archivo.size === 0) {
      this.mensaje('Elige una imagen JPG, PNG o WebP de hasta 2 MB', 'danger');
      return;
    }
    this.guardandoFoto = true;
    this.http.put(`${environment.apiUrl}/usuarios/mi-foto`, archivo, { headers: { 'Content-Type': archivo.type } }).subscribe({
      next: () => { this.guardandoFoto = false; this.cargarFoto(); this.mensaje('Foto actualizada', 'success'); },
      error: (err) => {
        this.guardandoFoto = false;
        const fecha = err.error?.proximo_cambio ? new Date(err.error.proximo_cambio).toLocaleString('es-EC') : '';
        this.mensaje(fecha ? `${err.error.message}. Próximo cambio: ${fecha}` : err.error?.message || 'No se pudo guardar la foto', 'danger');
      },
    });
  }

  private async mensaje(message: string, color: string) { const aviso = await this.toast.create({ message, color, duration: 3000 }); await aviso.present(); }

  logout() {
    this.disponibilidad.detenerUbicacion();
    this.revisionFoto++;
    this.liberarFoto();
    // Borra el token y los datos de la sesión
    this.auth.cerrarSesion();
    this.navCtrl.navigateRoot('/login');
  }
  
  goBack() {
    this.navCtrl.back();
  }
}
