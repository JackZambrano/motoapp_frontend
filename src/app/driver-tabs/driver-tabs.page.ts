import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { radioOutline, listOutline, personOutline } from 'ionicons/icons';

@Component({
  selector: 'app-driver-tabs',
  templateUrl: './driver-tabs.page.html',
  styleUrls: ['./driver-tabs.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class DriverTabsPage {

  constructor() {
    // Registramos los iconos que se ven en tu imagen
    addIcons({ radioOutline, listOutline, personOutline });
  }

}