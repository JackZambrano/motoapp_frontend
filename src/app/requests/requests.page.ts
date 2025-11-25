import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
@Component({
  selector: 'app-requests',
  templateUrl: './requests.page.html',
  styleUrls: ['./requests.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class RequestsPage {


  selectedOption: string = '';

  constructor(private router: Router) {}



  continuar() {
    if (this.selectedOption === 'paquete') {
      this.router.navigate(['/send-package']);
    } else if (this.selectedOption === 'personal') {
      this.router.navigate(['/personal-trip']); // Cambia esta ruta por la que necesites
    } else {
      // Opcional: mostrar un mensaje si no se seleccionó nada
      console.log('Por favor selecciona una opción');
    }
  }
}
