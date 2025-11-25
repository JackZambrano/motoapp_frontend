import { Router } from '@angular/router';
import { Component, OnInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowBackOutline } from 'ionicons/icons';
@Component({
  selector: 'app-personal-trip',
  templateUrl: './personal-trip.page.html',
  styleUrls: ['./personal-trip.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class PersonalTripPage  {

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
    this.router.navigate(['/createddestinations']);
  }

  goBack() {
    this.router.navigate(['/homepage']);
  }

}
