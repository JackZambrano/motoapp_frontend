import { Component } from '@angular/core';
import { IonicModule, AlertController } from '@ionic/angular';
import { RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LoginService } from '../services/login-service';
import { AuthService } from '../services/auth-service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, RouterLink],
})
export class LoginPage {

  email = '';
  password = '';
  mostrarPassword = false;

  constructor(
    private router: Router,
    private loginService: LoginService,
    private auth: AuthService,
    private alertController: AlertController,
    private http: HttpClient,
  ) {
    const email = this.router.getCurrentNavigation()?.extras.state?.['email'] ?? history.state?.email;
    if (typeof email === 'string') this.email = email;
  }

  async showAlert(header: string, message: string) {
    const alert = await this.alertController.create({
      header,
      message,
      buttons: ['OK'],
    });
    await alert.present();
  }

  async recuperarContrasena() {
    const alert = await this.alertController.create({
      header: 'Recuperar contraseña',
      message: 'Te enviaremos un enlace si existe una cuenta con este correo.',
      inputs: [{ name: 'email', type: 'email', value: this.email, placeholder: 'Correo electrónico' }],
      buttons: [{ text: 'Cancelar', role: 'cancel' }, { text: 'Enviar enlace', role: 'confirm' }],
    });
    await alert.present();
    const resultado = await alert.onDidDismiss();
    if (resultado.role !== 'confirm') return;
    try {
      const respuesta: any = await firstValueFrom(this.http.post(`${environment.apiUrl}/usuarios/recuperar-contrasena`, { email: resultado.data?.values?.email }));
      await this.showAlert('Revisa tu correo', respuesta.message);
    } catch (error: any) {
      await this.showAlert('No se pudo enviar', error?.error?.message || 'Comprueba tu conexión e inténtalo nuevamente.');
    }
  }

  async Login() {
    if (!this.email || !this.password) {
      await this.showAlert('Error', 'Por favor ingresa correo y contraseña');
      return;
    }

    this.loginService.Login(this.email, this.password).subscribe({
      next: async (res: any) => {
        const usuario = res.usuario;
        const token = res.token;

        if (!token || !usuario) {
          await this.showAlert('Error', 'La respuesta del servidor no es válida');
          return;
        }

        this.auth.guardarSesion(token, usuario);

        await this.showAlert('¡Éxito!', 'Has iniciado sesión correctamente');

        // El panel administrativo web aún no existe: los roles de gestión
        // no tienen una zona en la aplicación móvil.
        if (usuario.rol === 'administrador' || usuario.rol === 'superadministrador') {
          await this.showAlert(
            'Panel administrativo',
            'La gestión de empresas y conductores se realizará desde el panel web, que está pendiente de desarrollo.',
          );
          this.router.navigate(['/principal']);
          return;
        }

        this.router.navigate([this.auth.rutaInicio()]);
      },
      error: async (err) => {
        console.error('Error en el inicio de sesión', err);

        const mensaje = err?.error?.message ?? 'No se pudo iniciar sesión';
        await this.showAlert('Error', mensaje);
      },
    });
  }
}
