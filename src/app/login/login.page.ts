import { Component } from '@angular/core';
import { IonicModule, AlertController } from '@ionic/angular';
import { RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LoginService } from '../services/login-service';
import { HttpClientModule } from '@angular/common/http';
@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [ IonicModule, CommonModule, FormsModule, RouterLink, HttpClientModule]
})
export class LoginPage {

  email = '';
  password = '';

  constructor(
    private router: Router,
    private loginService: LoginService,
    private alertController: AlertController
  ) {}

  async showAlert(header: string, message: string) {
    const alert = await this.alertController.create({
      header,
      message,
      buttons: ['OK']
    });
    await alert.present();
  }

  async Login() {
    console.log('Email:', this.email);
    console.log('Password:', this.password);

    if (!this.email || !this.password) {
      await this.showAlert('Error', 'Por favor ingresa correo y contraseña');
      return;
    }

    this.loginService.Login(this.email, this.password).subscribe({
      next: async (res) => {
        console.log('Inicio de sesión exitoso ✅', res);
        await this.showAlert('¡Éxito!', 'Has iniciado sesión correctamente');
        this.router.navigate(['/homepage']);
      },
      error: async (err) => {
        console.error('Error en el inicio de sesión ❌', err);
        await this.showAlert('Error', 'Credenciales incorrectas');
      }
    });
}
}
