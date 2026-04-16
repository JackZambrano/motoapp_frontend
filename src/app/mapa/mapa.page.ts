import { Component, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonButton, IonContent, IonHeader, IonInput, IonItem, IonTitle, IonToolbar } from '@ionic/angular/standalone';

declare const google: any;

@Component({
  selector: 'app-mapa',
  templateUrl: './mapa.page.html',
  styleUrls: ['./mapa.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, IonItem, IonInput, IonButton, CommonModule, FormsModule]
})
export class MapaPage implements AfterViewInit {

  map: any;
  destination = '';
  currentLocation: { lat: number; lng: number } | null = null;

  async ngAfterViewInit() {
    try {
      await this.waitGoogleMaps();
      await this.setCurrentLocation();
      this.loadMap(this.currentLocation || { lat: -2.170998, lng: -79.922359 });
    } catch (error) {
      console.error('Error inicializando el mapa:', error);
      this.loadMap({ lat: -2.170998, lng: -79.922359 });
    }
  }

  waitGoogleMaps(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (typeof google !== 'undefined' && google.maps) {
        resolve();
        return;
      }

      const interval = window.setInterval(() => {
        if (typeof google !== 'undefined' && google.maps) {
          window.clearInterval(interval);
          resolve();
        }
      }, 100);

      window.setTimeout(() => {
        window.clearInterval(interval);
        reject(new Error('Google Maps API no se cargó en el tiempo esperado'));
      }, 5000);
    });
  }

  setCurrentLocation(): Promise<void> {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        console.warn('Geolocalización no disponible en este navegador');
        resolve();
        return;
      }

      navigator.geolocation.getCurrentPosition(
        position => {
          this.currentLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          resolve();
        },
        error => {
          console.warn('No se pudo obtener la ubicación actual:', error);
          resolve();
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    });
  }

  loadMap(coords: { lat: number; lng: number }) {
    this.map = new google.maps.Map(document.getElementById('map') as HTMLElement, {
      center: coords,
      zoom: 14,
    });

    new google.maps.Marker({
      position: coords,
      map: this.map,
      title: 'Mi ubicación actual'
    });
  }

  drawRoute() {
    if (!this.map) {
      console.warn('El mapa aún no está listo');
      return;
    }

    if (!this.destination) {
      console.warn('Por favor ingresa un destino');
      return;
    }

    const origin = this.currentLocation || { lat: -2.170998, lng: -79.922359 };
    const directionsService = new google.maps.DirectionsService();
    const directionsRenderer = new google.maps.DirectionsRenderer({
      map: this.map,
    });

    directionsService.route(
      {
        origin,
        destination: this.destination,
        travelMode: google.maps.TravelMode.DRIVING,
      },
      (result: any, status: any) => {
        if (status === 'OK') {
          directionsRenderer.setDirections(result);
        } else {
          console.error('Error calculando ruta:', status);
        }
      }
    );
  }
}
