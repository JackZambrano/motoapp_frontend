import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, NavController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { personCircleOutline, logOutOutline, carSportOutline, mailOutline, callOutline } from 'ionicons/icons';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class ProfilePage implements OnInit {

  private navCtrl = inject(NavController);
  usuario: any = {};

  constructor() {
    addIcons({ personCircleOutline, logOutOutline, carSportOutline, mailOutline, callOutline });
  }

  ngOnInit() {
    // 1. Sacamos los datos de la mochila
    const data = localStorage.getItem('usuario_actual');
    if (data) {
      this.usuario = JSON.parse(data);
    }
  }

  logout() {
    // 2. Borramos la mochila y volvemos al login
    localStorage.removeItem('usuario_actual');
    this.navCtrl.navigateRoot('/login');
  }
  
  goBack() {
    this.navCtrl.back();
  }
}