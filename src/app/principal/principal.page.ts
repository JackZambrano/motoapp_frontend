import { AfterViewInit, Component, ElementRef, NgZone, ViewChild, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AlertController } from '@ionic/angular';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from '../services/auth-service';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonItem, IonInput, IonButton, IonIcon } from '@ionic/angular/standalone';

@Component({
  selector: 'app-principal',
  templateUrl: './principal.page.html',
  styleUrls: ['./principal.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, RouterLink, CommonModule, FormsModule, IonItem, IonInput, IonButton, IonIcon]
})
export class PrincipalPage implements AfterViewInit {
  email = '';
  @ViewChild('googleButton') googleButton!: ElementRef<HTMLElement>;
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private alerts = inject(AlertController);
  private zone = inject(NgZone);
  avisoGoogle = '';

  constructor(private router: Router) {}


  IniciarSesion() {
    this.router.navigate(['/login'], { state: { email: this.email.trim() } });
  }

  RegisterUser() {
    // Navegar a la página de registro
    this.router.navigate(['/register']);
  }
  ngAfterViewInit() {
    const iniciar = () => {
      const google = (window as any).google;
      if (!google?.accounts?.id) { this.zone.run(() => this.avisoGoogle = 'No se pudo cargar el acceso de Google.'); return; }
      google.accounts.id.initialize({
        client_id: '207634372334-0n6vnq153m0vcqamni6mru1ohjf8p675.apps.googleusercontent.com',
        callback: (respuesta: { credential?: string }) => this.zone.run(() => {
          if (respuesta.credential) void this.accederGoogle(respuesta.credential);
        }),
        auto_select: false,
      });
      google.accounts.id.renderButton(this.googleButton.nativeElement, { theme: 'outline', size: 'large', text: 'continue_with', locale: 'es' });
    };
    if ((window as any).google?.accounts?.id) { iniciar(); return; }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.onload = iniciar;
    script.onerror = () => this.zone.run(() => this.avisoGoogle = 'No se pudo cargar el acceso de Google.');
    document.head.appendChild(script);
  }

  private async pedirDato(header: string, type: 'tel' | 'password'): Promise<string | null> {
    const alert = await this.alerts.create({
      header,
      inputs: [{ name: 'valor', type, placeholder: type === 'tel' ? 'Número de teléfono' : 'Contraseña actual' }],
      buttons: [{ text: 'Cancelar', role: 'cancel' }, { text: 'Continuar', role: 'confirm' }],
    });
    await alert.present();
    const result = await alert.onDidDismiss();
    return result.role === 'confirm' ? String(result.data?.values?.valor || '').trim() : null;
  }

  private async accederGoogle(credential: string, datos: { telefono?: string; password?: string } = {}) {
    try {
      const respuesta: any = await firstValueFrom(this.http.post(`${environment.apiUrl}/usuarios/google`, { credential, ...datos }));
      this.auth.guardarSesion(respuesta.token, respuesta.usuario);
      await this.router.navigate([this.auth.rutaInicio()]);
    } catch (error: any) {
      const codigo = error?.error?.codigo;
      if (codigo === 'REQUIERE_TELEFONO' || codigo === 'REQUIERE_PASSWORD') {
        const valor = await this.pedirDato(codigo === 'REQUIERE_TELEFONO' ? 'Completa tu teléfono' : 'Confirma tu contraseña actual', codigo === 'REQUIERE_TELEFONO' ? 'tel' : 'password');
        if (valor) await this.accederGoogle(credential, { ...datos, ...(codigo === 'REQUIERE_TELEFONO' ? { telefono: valor } : { password: valor }) });
        return;
      }
      this.avisoGoogle = error?.error?.message || 'No se pudo iniciar sesión con Google.';
    }
  }

}
