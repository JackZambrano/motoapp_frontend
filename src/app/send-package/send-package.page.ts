import { Router } from '@angular/router';
import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowBackOutline } from 'ionicons/icons';
import { RequestsService } from './../services/requests-service';
import { Destino, DestinosService } from '../services/destinos-service';
import { KeyboardCardDirective } from '../services/keyboard-card.directive';
import { BuscadorLugarComponent, LugarSeleccionado } from '../created-destination/buscador-lugar.component';

@Component({
  selector: 'app-send-package',
  templateUrl: './send-package.page.html',
  styleUrls: ['./send-package.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, KeyboardCardDirective, BuscadorLugarComponent]
})
export class SendPackagePage implements OnInit {
  @Input() integrado = false;
  @Output() volver = new EventEmitter<void>();

  private router = inject(Router);
  private solicitudesService = inject(RequestsService);
  private toastController = inject(ToastController);
  private destinosService = inject(DestinosService);
  destinos: Destino[] = [];
  origenGuardado?: Destino;
  destinoGuardado?: Destino;
  origenSugerido?: LugarSeleccionado;
  destinoSugerido?: LugarSeleccionado;

  cambiarLugar(valor: string, campo: 'origen' | 'destino') {
    if (campo === 'origen') { this.origin = valor; this.origenGuardado = undefined; this.origenSugerido = undefined; }
    else { this.destination = valor; this.destinoGuardado = undefined; this.destinoSugerido = undefined; }
  }
  elegirLugar(lugar: LugarSeleccionado, campo: 'origen' | 'destino') {
    if (campo === 'origen') { this.origin = lugar.direccion; this.origenGuardado = undefined; this.origenSugerido = lugar; }
    else { this.destination = lugar.direccion; this.destinoGuardado = undefined; this.destinoSugerido = lugar; }
  }

  ionViewWillEnter() { this.destinosService.listar().subscribe({ next: (datos) => this.destinos = datos, error: () => this.presentToast('No se pudieron cargar los destinos', 'danger') }); }
  ngOnInit() { if (this.integrado) this.ionViewWillEnter(); }
  seleccionarDestino(id: number, campo: 'origen' | 'destino') {
    const elegido = this.destinos.find((item) => item.id === id);
    if (!elegido) return;
    if (campo === 'origen') { this.origenSugerido = undefined; this.origenGuardado = elegido; this.origin = elegido.direccion; }
    else { this.destinoSugerido = undefined; this.destinoGuardado = elegido; this.destination = elegido.direccion; }
  }

  // VARIABLES
  origin: string = '';
  destination: string = '';
  referenciaOrigen = '';
  referenciaDestino = '';
  receiverName: string = ''; 
  receiverContact = '';
  description = '';
  objectType = '';
  size = '';
  enviando = false;
  offerValue: number = 0.75;

  constructor() {
    addIcons({ 'arrow-back-outline': arrowBackOutline });
  }

  increaseValue() {
    this.offerValue = parseFloat((this.offerValue + 0.25).toFixed(2));
  }

  decreaseValue() {
    const next = parseFloat((this.offerValue - 0.25).toFixed(2));
    this.offerValue = Math.max(0.75, next);
  }

  createRequest() {
    if (this.enviando) return;
    if (![this.origin, this.destination, this.receiverName, this.receiverContact, this.description, this.objectType, this.size].every((valor) => valor.trim())) {
      this.presentToast('Completa los datos del paquete y del destinatario', 'danger');
      return;
    }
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
      referencia_origen: this.referenciaOrigen.trim() || null,
      referencia_destino: this.referenciaDestino.trim() || null,
      precio: this.offerValue,
      tipo: 'encomienda',
      latitud_origen: this.origenGuardado?.latitud ?? this.origenSugerido?.latitud ?? null,
      longitud_origen: this.origenGuardado?.longitud ?? this.origenSugerido?.longitud ?? null,
      latitud_destino: this.destinoGuardado?.latitud ?? this.destinoSugerido?.latitud ?? null,
      longitud_destino: this.destinoGuardado?.longitud ?? this.destinoSugerido?.longitud ?? null,
      
      descripcion: this.description.trim(),
      tipo_objeto: this.objectType.trim(),
      tamano: this.size.trim(),
      destinatario: this.receiverName.trim(),
      contacto_destinatario: this.receiverContact.trim(),
    };

    if (requestData.origen.length > 255 || requestData.destino.length > 255) {
      this.presentToast('El nombre y la dirección juntos son demasiado largos', 'danger');
      return;
    }

    console.log('Enviando:', requestData);

    this.enviando = true;
    this.solicitudesService.crearSolicitud(requestData).subscribe({
      next: (res: any) => {
        this.enviando = false;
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
        this.enviando = false;
        console.error(err);
        this.presentToast(err.error?.message || 'No se pudo confirmar la solicitud. Comprueba si aparece al volver al inicio antes de intentar otra vez.', 'danger');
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
  goBack() { if (this.integrado) this.volver.emit(); else this.router.navigate(['/requests']); }
}
