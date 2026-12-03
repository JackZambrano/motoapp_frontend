import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { carSportOutline, listOutline, personOutline } from 'ionicons/icons';

@Component({
  selector: 'app-passenger-tabs',
  standalone: true,
  imports: [IonicModule, CommonModule],
  templateUrl: './passenger-tabs.page.html',
  styleUrls: ['./passenger-tabs.page.scss'],
})
export class PassengerTabsPage {
  constructor() { addIcons({ carSportOutline, listOutline, personOutline }); }
}
