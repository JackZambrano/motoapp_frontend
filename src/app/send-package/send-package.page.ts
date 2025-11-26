import { Router } from '@angular/router';
import { Component, OnInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowBackOutline } from 'ionicons/icons';

@Component({
  selector: 'app-send-package',
  templateUrl: './send-package.page.html',
  styleUrls: ['./send-package.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class SendPackagePage  {

  offerValue: number = 0.5;

  increaseValue() {
    this.offerValue = parseFloat((this.offerValue + 0.25).toFixed(2));
  }

  decreaseValue() {
    const next = parseFloat((this.offerValue - 0.25).toFixed(2));
    this.offerValue = Math.max(0.5, next);
  }


  constructor(private router: Router) {
    // Registrar el ícono
    addIcons({
      'arrow-back-outline': arrowBackOutline
    });
  }

  godestination() {
    this.router.navigate(['/created-destination']);
  }

  goBack() {
    this.router.navigate(['/requests']);
  }

}
