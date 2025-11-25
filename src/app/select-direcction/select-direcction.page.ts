import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';

@Component({
  selector: 'app-select-direcction',
  templateUrl: './select-direcction.page.html',
  styleUrls: ['./select-direcction.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule]
})
export class SelectDirecctionPage implements OnInit {

  constructor() { }

  ngOnInit() {
  }

}
