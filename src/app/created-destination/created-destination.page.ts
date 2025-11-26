import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, NavController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowBackOutline, personAddOutline } from 'ionicons/icons';

@Component({
  selector: 'app-created-destination',
  templateUrl: './created-destination.page.html',
  styleUrls: ['./created-destination.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CreatedDestinationPage {

 constructor(private navCtrl: NavController) {
    // Registrar los íconos explícitamente
    addIcons({
      'arrow-back-outline': arrowBackOutline,
      'person-add-outline': personAddOutline
    });
  }

  goBack() {
    this.navCtrl.navigateBack('/send-package');
  }
  addDestination() {
    this.navCtrl.navigateForward('/rename-address');
  }

  continuar() {
    // Aquí puedes navegar a otra página o ejecutar alguna acción
    console.log('Continuar clicked');
    // Ejemplo: this.navCtrl.navigateForward('/crear-destino');
  }
}
