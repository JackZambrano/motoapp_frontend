import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { IonicModule } from '@ionic/angular';
import { RouterLink } from '@angular/router';
import { environment } from '../../environments/environment';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, RouterLink],
  template: `
    <ion-header><ion-toolbar><ion-title>Nueva contraseña</ion-title></ion-toolbar></ion-header>
    <ion-content class="ion-padding">
      <ion-card><ion-card-content>
        <p *ngIf="mensaje" role="status">{{ mensaje }}</p>
        <ng-container *ngIf="token && !terminado">
          <ion-item><ion-input label="Nueva contraseña" labelPlacement="stacked" type="password" autocomplete="new-password" [(ngModel)]="password"></ion-input></ion-item>
          <ion-item><ion-input label="Repite la contraseña" labelPlacement="stacked" type="password" autocomplete="new-password" [(ngModel)]="confirmacion"></ion-input></ion-item>
          <ion-button expand="block" [disabled]="enviando" (click)="guardar()">Cambiar contraseña</ion-button>
        </ng-container>
        <ion-button expand="block" fill="clear" routerLink="/login">Volver al inicio de sesión</ion-button>
      </ion-card-content></ion-card>
    </ion-content>`,
})
export class RestablecerContrasenaPage {
  token = location.hash.slice(1);
  password = '';
  confirmacion = '';
  enviando = false;
  terminado = false;
  mensaje = '';
  constructor(private http: HttpClient) {
    history.replaceState(history.state, '', location.pathname + location.search);
    if (!/^[a-f0-9]{64}$/.test(this.token)) { this.token = ''; this.mensaje = 'El enlace no es válido. Solicita uno nuevo.'; }
  }
  guardar() {
    if (this.password !== this.confirmacion || this.password.length < 8 || new TextEncoder().encode(this.password).length > 72) {
      this.mensaje = 'Las contraseñas deben coincidir y tener al menos 8 caracteres y como máximo 72 bytes.';
      return;
    }
    this.enviando = true;
    this.http.post<{ message: string }>(`${environment.apiUrl}/usuarios/restablecer-contrasena`, { token: this.token, password: this.password }).subscribe({
      next: (respuesta) => { this.enviando = false; this.terminado = true; this.token = ''; this.password = ''; this.confirmacion = ''; this.mensaje = respuesta.message; },
      error: (error) => { this.enviando = false; this.mensaje = error?.error?.message || 'No se pudo cambiar la contraseña.'; },
    });
  }
}
