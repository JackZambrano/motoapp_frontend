import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';

@Component({
  selector: 'app-created-destination',
  templateUrl: './created-destination.page.html',
  styleUrls: ['./created-destination.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule]
})
export class CreatedDestinationPage implements OnInit {

  constructor() { }

  ngOnInit() {
  }

}
