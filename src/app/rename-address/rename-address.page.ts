import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { arrowBackOutline } from 'ionicons/icons';
import { addIcons } from 'ionicons';
@Component({
  selector: 'app-rename-address',
  templateUrl: './rename-address.page.html',
  styleUrls: ['./rename-address.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class RenameAddressPage  {

direccion: string = '';
  destinoPersonal: string = '';

  constructor(private router: Router) {
    addIcons({
          'arrow-back-outline': arrowBackOutline
        });
      
  }

  cambiarDireccion() {
    this.router.navigate(['/select-direcction']);
  }

  continuar() {
    // Validar que los campos no estén vacíos
    if (this.direccion.trim() && this.destinoPersonal.trim()) {
      console.log('Dirección:', this.direccion);
      console.log('Destino Personal:', this.destinoPersonal);
      // Aquí puedes navegar a otra página o guardar los datos
    }
  }
  

  goBack() {
    this.router.navigate(['/createddestinations']);
  }
}