import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController } from '@ionic/angular';
import { RegisterService } from '../services/register-service';
import { AuthService } from '../services/auth-service';
@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [CommonModule,
    FormsModule,
    IonicModule,
    RouterLink]
})

export class RegisterPage {
  Email: string = '';
  Name: string = '';
  Phone: string ='';
  Password: string = '';
  ConfirmPassword: string = '';

  constructor(
    private router: Router,
    private alertController: AlertController,
    private registerService: RegisterService,
    private auth: AuthService
  ) {}

  onContinue() {
    if (this.validateEmail(this.Email)) {
      console.log('Continuar con email:', this.Email);
      // Redirigir a la siguiente página (cambia '/home' por tu ruta)
      this.router.navigate(['/login']);
    } else {
      this.showAlert('Error', 'Por favor ingresa un correo electrónico válido');
    }
  }

  async Register() {
  // Validación de campos
  if (!this.Email || !this.Name || !this.Phone || !this.Password || !this.ConfirmPassword) {
    await this.showAlert('Error', 'Por favor completa todos los campos');
    return;
  }

  // Validar email
  if (!this.validateEmail(this.Email)) {
    await this.showAlert('Error', 'Por favor ingresa un correo electrónico válido');
    return;
  }

  // Validar contraseñas
  if (this.Password !== this.ConfirmPassword) {
    await this.showAlert('Error', 'Las contraseñas no coinciden');
    return;
  }

  // Crear objeto con datos del usuario
  const userData = {
  Usuario: this.Name,
  Email: this.Email,
  Phone: this.Phone,
  Password: this.Password,
  ConfirmPassword: this.ConfirmPassword
};

  // Llamar al servicio de registro
  this.registerService.Register(userData).subscribe({
    next: async (response: any) => {
      // El registro devuelve token: se guarda la sesión para no obligar
      // al usuario a iniciar sesión otra vez.
      if (response?.token && response?.data) {
        this.auth.guardarSesion(response.token, response.data);
      }

      await this.showAlert('¡Éxito!', 'Usuario registrado correctamente');
      this.router.navigate(['/requests']);
    },
    error: async (error) => {
      console.error('Error al registrar:', error);
      let errorMessage = 'No se pudo completar el registro';

      if (error.error?.message) {
        errorMessage = error.error.message;
      }

      await this.showAlert('Error', errorMessage);
    }
  });
}

  onCreate() {
    if (this.validateEmail(this.Email)) {
      if (this.Password !== this.ConfirmPassword) {
        this.showAlert('Error', 'Las contraseñas no coinciden');
        return;
      }
      console.log('Crear cuenta con email:', this.Email);
      // Aquí implementas la lógica de crear cuenta
      // this.authService.createAccount(this.email, this.password, this.name);
    } else {
      this.showAlert('Error', 'Por favor ingresa un correo electrónico válido');
    }
  }

  loginWithGoogle() {
    console.log('Autenticación con Google');
    // Aquí implementas la lógica de autenticación con Google
    // this.authService.signInWithGoogle();
  }

  loginWithApple() {
    console.log('Autenticación con Apple');
    // Aquí implementas la lógica de autenticación con Apple
    // this.authService.signInWithApple();
  }

  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  async showAlert(header: string, message: string) {
    const alert = await this.alertController.create({
      header,
      message,
      buttons: ['OK']
    });
    await alert.present();
  }
}
