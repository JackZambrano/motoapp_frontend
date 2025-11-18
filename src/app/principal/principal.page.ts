import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonItem, IonInput, IonButton, IonIcon } from '@ionic/angular/standalone';

@Component({
  selector: 'app-principal',
  templateUrl: './principal.page.html',
  styleUrls: ['./principal.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonItem, IonInput, IonButton, IonIcon]
})
export class PrincipalPage implements OnInit {

  constructor(private router: Router) {}
  ngOnInit(): void {
    throw new Error('Method not implemented.');
  }

  IniciarSesion() {
    this.router.navigate(['/login']);
  }

  RegisterUser() {
    // Navegar a la página de registro
    this.router.navigate(['/register']);
  }
  loginWithGoogle() {
    alert('Función de Google aún no implementada 😅');
    // Aquí luego conectamos Firebase Auth con Google
  }

  loginWithApple() {
    alert('Función de Apple aún no implementada 🍏');
    // Aquí luego conectamos inicio de sesión con Apple
  }

}