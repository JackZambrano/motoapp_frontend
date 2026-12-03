import { AfterViewInit, Component, ElementRef, EventEmitter, Input, NgZone, OnDestroy, Output, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Destino } from '../services/destinos-service';

declare const google: any;

@Component({
  selector: 'app-location-picker',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  template: `
    <ion-card>
      <ion-card-header><ion-card-title>{{ destino ? 'Editar destino' : 'Nuevo destino' }}</ion-card-title></ion-card-header>
      <ion-card-content>
        <ion-item><ion-input label="Nombre" labelPlacement="stacked" [(ngModel)]="nombre" placeholder="Ej. Casa"></ion-input></ion-item>
        <ion-item><ion-input label="Buscar lugar" labelPlacement="stacked" [(ngModel)]="busqueda" (ionInput)="buscar($event.detail.value || '')" placeholder="Busca una dirección en Tosagua"></ion-input></ion-item>
        <ion-list *ngIf="sugerencias.length">
          <ion-item button *ngFor="let sugerencia of sugerencias" (click)="seleccionar(sugerencia)">{{ sugerencia.text }}</ion-item>
        </ion-list>
        <p *ngIf="aviso" role="status">{{ aviso }}</p>
        <div #mapa style="height: 300px; width: 100%" aria-label="Mapa para seleccionar ubicación"></div>
        <p>Toca el mapa o selecciona una sugerencia para elegir una ubicación.</p>
        <ion-item><ion-input label="Lugar o dirección (puedes corregirlo)" labelPlacement="stacked" [(ngModel)]="direccion"></ion-input></ion-item>
        <p *ngIf="posicion">Coordenadas: {{ posicion.lat | number:'1.4-7' }}, {{ posicion.lng | number:'1.4-7' }}</p>
        <ion-button fill="clear" (click)="manual = !manual">{{ manual ? 'Ocultar coordenadas manuales' : 'Introducir coordenadas manualmente' }}</ion-button>
        <div *ngIf="manual">
          <ion-item><ion-input type="number" label="Latitud" labelPlacement="stacked" [(ngModel)]="latitudManual"></ion-input></ion-item>
          <ion-item><ion-input type="number" label="Longitud" labelPlacement="stacked" [(ngModel)]="longitudManual"></ion-input></ion-item>
          <ion-button fill="outline" (click)="aplicarManual()">Usar coordenadas</ion-button>
        </div>
        <ion-button expand="block" [disabled]="!posicion || !nombre.trim() || !direccion.trim()" (click)="guardar()">Guardar destino</ion-button>
        <ion-button expand="block" fill="clear" (click)="cancelar.emit()">Cancelar</ion-button>
      </ion-card-content>
    </ion-card>
  `,
})
export class LocationPickerComponent implements AfterViewInit, OnDestroy {
  @Input() destino?: Destino;
  @Output() confirmado = new EventEmitter<Omit<Destino, 'id'>>();
  @Output() cancelar = new EventEmitter<void>();
  @ViewChild('mapa', { static: true }) mapaElement!: ElementRef<HTMLElement>;
  nombre = '';
  direccion = '';
  busqueda = '';
  aviso = '';
  posicion: { lat: number; lng: number } | null = null;
  manual = false;
  latitudManual: number | null = null;
  longitudManual: number | null = null;
  sugerencias: Array<{ text: string; prediction: any }> = [];
  private mapa: any;
  private marcador: any;
  private geocoder: any;
  private places: any;
  private listener: any;
  private timer?: ReturnType<typeof setTimeout>;
  private revision = 0;
  private revisionSeleccion = 0;
  private destruido = false;
  private zone = inject(NgZone);
  // Centro aproximado de la ciudad, usado para orientar el mapa y las búsquedas;
  // no representa los límites oficiales del cantón.
  private centroTosagua = { lat: -0.78, lng: -80.26 };

  async ngAfterViewInit() {
    this.nombre = this.destino?.nombre || '';
    this.direccion = this.destino?.direccion || '';
    try {
      // El script de Maps se carga en index.html; esperamos su inicialización.
      for (let i = 0; i < 50 && !(globalThis as any).google?.maps?.importLibrary; i++) {
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
      if (!(globalThis as any).google?.maps?.importLibrary) throw new Error('No se pudo cargar Google Maps');
      const [{ Map }, { Geocoder }, places] = await Promise.all([
        google.maps.importLibrary('maps'), google.maps.importLibrary('geocoding'),
        google.maps.importLibrary('places').catch(() => null),
      ]);
      if (this.destruido) return;
      this.places = places;
      this.geocoder = new Geocoder();
      const centro = this.destino ? { lat: Number(this.destino.latitud), lng: Number(this.destino.longitud) } : this.centroTosagua;
      if (this.destruido) return;
      this.mapa = new Map(this.mapaElement.nativeElement, { center: centro, zoom: 14 });
      if (this.destino && centro) this.marcar(centro);
      this.listener = this.mapa.addListener('click', (evento: any) => {
        if (evento.latLng) {
          if (evento.placeId) evento.stop();
          this.zone.run(() => void this.elegirPunto({ lat: evento.latLng.lat(), lng: evento.latLng.lng() }, evento.placeId));
        }
      });
      if (!this.places?.AutocompleteSuggestion) this.aviso = 'La búsqueda de lugares no está disponible. Puedes seleccionar un punto en el mapa.';
      else if (this.busqueda.trim().length >= 3) this.buscar(this.busqueda);
    } catch {
      this.aviso = 'No se pudo cargar Google Maps. Revisa la conexión y la configuración de la clave.';
    }
  }

  buscar(valor: string) {
    if (this.timer) clearTimeout(this.timer);
    const revision = ++this.revision;
    const texto = valor.trim();
    this.sugerencias = [];
    if (texto.length < 3 || !this.places?.AutocompleteSuggestion) return;
    this.timer = setTimeout(async () => {
      try {
        const respuesta = await this.places.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: texto, includedRegionCodes: ['ec'], language: 'es',
          locationBias: { center: this.centroTosagua, radius: 30000 },
        });
        if (this.destruido || revision !== this.revision) return;
        this.sugerencias = respuesta.suggestions.filter((item: any) => item.placePrediction).map((item: any) => ({ text: item.placePrediction.text.toString(), prediction: item.placePrediction }));
        this.aviso = this.sugerencias.length ? '' : 'No encontramos sugerencias. Prueba con otra búsqueda o selecciona un punto en el mapa.';
      } catch (error) {
        console.warn('Error de sugerencias de Google Places:', error);
        if (revision === this.revision) this.aviso = 'No se pudieron obtener sugerencias. Comprueba que Places API (New) y la facturación estén habilitadas para la clave de Google Maps.';
      }
    }, 350);
  }

  async seleccionar(sugerencia: { text: string; prediction: any }) {
    ++this.revision;
    const revision = ++this.revisionSeleccion;
    this.sugerencias = [];
    try {
      const lugar = sugerencia.prediction.toPlace();
      await lugar.fetchFields({ fields: ['location', 'formattedAddress', 'displayName'] });
      if (this.destruido || revision !== this.revisionSeleccion) return;
      if (!lugar.location) throw new Error('Sin coordenadas');
      this.zone.run(() => {
        this.busqueda = sugerencia.text;
        this.direccion = lugar.displayName || lugar.formattedAddress || sugerencia.text;
        if (!this.nombre.trim() && lugar.displayName) this.nombre = lugar.displayName;
        this.aviso = '';
        this.marcar({ lat: lugar.location.lat(), lng: lugar.location.lng() });
      });
    } catch { this.aviso = 'No se pudo seleccionar el lugar. Prueba con otro o toca el mapa.'; }
  }

  private marcar(posicion: { lat: number; lng: number }) {
    this.posicion = posicion;
    if (!this.mapa) return;
    if (this.marcador) this.marcador.setMap(null);
    this.marcador = new google.maps.Marker({ map: this.mapa, position: posicion });
    this.mapa.panTo(posicion);
  }

  aplicarManual() {
    const lat = this.latitudManual;
    const lng = this.longitudManual;
    if (lat === null || lng === null || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng)) || Math.abs(Number(lat)) > 90 || Math.abs(Number(lng)) > 180) {
      this.aviso = 'Introduce coordenadas válidas.';
      return;
    }
    ++this.revisionSeleccion;
    this.marcar({ lat: Number(lat), lng: Number(lng) });
    this.direccion = '';
    this.aviso = 'Escribe la dirección correspondiente a estas coordenadas.';
  }

  private async elegirPunto(posicion: { lat: number; lng: number }, placeId?: string) {
    ++this.revision;
    if (this.timer) clearTimeout(this.timer);
    const revision = ++this.revisionSeleccion;
    this.marcar(posicion);
    this.direccion = '';
    this.sugerencias = [];
    if (placeId && this.places?.Place) {
      try {
        const lugar = new this.places.Place({ id: placeId });
        await lugar.fetchFields({ fields: ['displayName', 'formattedAddress', 'location'] });
        if (this.destruido || revision !== this.revisionSeleccion) return;
        if (lugar.displayName || lugar.formattedAddress) {
          this.zone.run(() => {
            this.direccion = lugar.displayName || lugar.formattedAddress;
            if (!this.nombre.trim() && lugar.displayName) this.nombre = lugar.displayName;
            this.aviso = '';
          });
          return;
        }
      } catch (error) {
        console.warn('No se pudieron cargar los datos del lugar; se intentará obtener la dirección:', error);
      }
    }
    if (this.destruido || revision !== this.revisionSeleccion) return;
    try {
      const resultado = await this.geocoder.geocode({ location: posicion });
      if (this.destruido || revision !== this.revisionSeleccion) return;
      this.zone.run(() => {
        this.direccion = resultado.results[0]?.formatted_address || '';
        this.aviso = this.direccion ? '' : 'No se encontró una dirección. Escríbela manualmente.';
      });
    } catch {
      if (revision === this.revisionSeleccion && !this.destruido) this.zone.run(() => this.aviso = 'No se pudo obtener la dirección. Comprueba Geocoding API o escríbela manualmente.');
    }
  }

  guardar() {
    if (this.posicion && this.nombre.trim() && this.direccion.trim()) {
      this.confirmado.emit({ nombre: this.nombre.trim(), direccion: this.direccion.trim(), latitud: this.posicion.lat, longitud: this.posicion.lng });
    }
  }
  ngOnDestroy() {
    this.destruido = true;
    if (this.timer) clearTimeout(this.timer);
    this.listener?.remove();
    this.marcador?.setMap(null);
  }
}
