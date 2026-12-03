import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

export interface LugarSeleccionado { direccion: string; latitud: number; longitud: number; }
declare const google: any;

@Component({
  selector: 'app-buscador-lugar', standalone: true, imports: [CommonModule, IonicModule],
  template: `
    <ion-item class="buscador"><ion-input [value]="valor" [placeholder]="placeholder" [attr.aria-label]="placeholder" (ionInput)="buscar($event.detail.value || '')"></ion-input><ion-button *ngIf="permitirUbicacion" slot="end" fill="clear" [disabled]="ubicando" (click)="usarUbicacion()" aria-label="Usar mi ubicación actual">{{ ubicando ? 'Buscando...' : 'Mi ubicación' }}</ion-button></ion-item>
    <ion-list *ngIf="sugerencias.length" aria-label="Sugerencias de lugares">
      <ion-item button *ngFor="let sugerencia of sugerencias" (click)="seleccionar(sugerencia)"><ion-label class="ion-text-wrap">{{ sugerencia.texto }}</ion-label></ion-item>
    </ion-list>
    <p *ngIf="aviso" role="status">{{ aviso }}</p>
  `,
  styles: [`
    .buscador { --background: #fff; --border-radius: 12px; --padding-start: 15px; --min-height: 45px; --border-color: transparent; border-radius: 12px; margin-bottom: 8px; }
    ion-input { --color: #666; --placeholder-color: #999; --placeholder-opacity: 1; font-size: .95rem; }
    ion-list { max-height: 200px; overflow-y: auto; margin-bottom: 8px; }
    p { font-size: .85rem; }
  `],
})
export class BuscadorLugarComponent implements OnChanges, OnDestroy {
  @Input() valor = '';
  @Input() placeholder = '';
  @Input() permitirUbicacion = false;
  @Output() cambio = new EventEmitter<string>();
  @Output() elegido = new EventEmitter<LugarSeleccionado>();
  sugerencias: Array<{ texto: string; prediction: any }> = [];
  aviso = '';
  ubicando = false;
  private timer?: ReturnType<typeof setTimeout>;
  private revision = 0;
  private destruido = false;
  private ultimoValor = '';

  ngOnChanges() {
    if (this.valor !== this.ultimoValor) {
      this.ultimoValor = this.valor;
      ++this.revision;
      if (this.timer) clearTimeout(this.timer);
      this.sugerencias = [];
      this.aviso = '';
    }
  }

  buscar(valor: string) {
    this.ultimoValor = valor;
    this.cambio.emit(valor);
    this.sugerencias = [];
    this.aviso = '';
    if (this.timer) clearTimeout(this.timer);
    const revision = ++this.revision;
    const texto = valor.trim();
    if (texto.length < 3) return;
    this.timer = setTimeout(async () => {
      try {
        if (!(globalThis as any).google?.maps?.importLibrary) throw new Error('Google Maps no disponible');
        const { AutocompleteSuggestion } = await google.maps.importLibrary('places');
        const respuesta = await AutocompleteSuggestion.fetchAutocompleteSuggestions({ input: texto, includedRegionCodes: ['ec'], language: 'es', locationBias: { center: { lat: -0.78, lng: -80.26 }, radius: 30000 } });
        if (this.destruido || revision !== this.revision) return;
        this.sugerencias = respuesta.suggestions.filter((item: any) => item.placePrediction).map((item: any) => ({ texto: item.placePrediction.text.toString(), prediction: item.placePrediction }));
        if (!this.sugerencias.length) this.aviso = 'No se encontraron sugerencias. Puedes escribir la dirección manualmente.';
      } catch {
        if (!this.destruido && revision === this.revision) this.aviso = 'No se pudieron cargar sugerencias. Puedes escribir la dirección manualmente.';
      }
    }, 350);
  }

  async seleccionar(sugerencia: { texto: string; prediction: any }) {
    if (this.timer) clearTimeout(this.timer);
    const revision = ++this.revision;
    this.sugerencias = [];
    try {
      const lugar = sugerencia.prediction.toPlace();
      await lugar.fetchFields({ fields: ['location', 'displayName', 'formattedAddress'] });
      if (this.destruido || revision !== this.revision) return;
      if (!lugar.location) throw new Error('Sin coordenadas');
      this.aviso = '';
      const direccion = lugar.displayName || lugar.formattedAddress || sugerencia.texto;
      this.ultimoValor = direccion;
      this.elegido.emit({ direccion, latitud: lugar.location.lat(), longitud: lugar.location.lng() });
    } catch {
      if (!this.destruido && revision === this.revision) this.aviso = 'No se pudo seleccionar el lugar. Intenta de nuevo.';
    }
  }

  usarUbicacion() {
    if (!navigator.geolocation) { this.aviso = 'La ubicación no está disponible en este dispositivo.'; return; }
    if (this.timer) clearTimeout(this.timer);
    const revision = ++this.revision;
    this.sugerencias = [];
    this.aviso = '';
    this.ubicando = true;
    navigator.geolocation.getCurrentPosition(async (posicion) => {
      if (this.destruido || revision !== this.revision) { this.ubicando = false; return; }
      const latitud = posicion.coords.latitude;
      const longitud = posicion.coords.longitude;
      let direccion = 'Mi ubicación actual';
      try {
        if ((globalThis as any).google?.maps?.importLibrary) {
          const { Geocoder } = await google.maps.importLibrary('geocoding');
          const resultado = await new Geocoder().geocode({ location: { lat: latitud, lng: longitud } });
          direccion = resultado.results?.[0]?.formatted_address || direccion;
        }
      } catch { /* Las coordenadas siguen disponibles aunque falle la dirección. */ }
      if (this.destruido || revision !== this.revision) { this.ubicando = false; return; }
      this.ubicando = false;
      this.ultimoValor = direccion;
      this.elegido.emit({ direccion, latitud, longitud });
      if (direccion === 'Mi ubicación actual') this.aviso = 'Se obtuvo tu ubicación, pero no su dirección. Puedes añadir una referencia.';
    }, (error) => {
      this.ubicando = false;
      if (!this.destruido && revision === this.revision) this.aviso = error.code === 1 ? 'Permite el acceso a la ubicación para usar este botón.' : 'No se pudo obtener tu ubicación. Revisa el GPS e inténtalo de nuevo.';
    }, { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 });
  }
  ngOnDestroy() { this.destruido = true; ++this.revision; if (this.timer) clearTimeout(this.timer); }
}
