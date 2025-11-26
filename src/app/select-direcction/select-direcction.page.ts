import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { arrowBackOutline } from 'ionicons/icons';

@Component({
  selector: 'app-select-direcction',
  templateUrl: './select-direcction.page.html',
  styleUrls: ['./select-direcction.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class SelectDirecctionPage implements OnInit {

  constructor(private router: Router) {
    addIcons({ arrowBackOutline });
  }

  ngOnInit() {
  }

  listo() {
    // Navegar a la siguiente página o guardar la ubicación seleccionada

    // this.router.navigate(['/siguiente-pagina']);
  }

  goBack() {
    this.router.navigate(['/rename-address']);
  }
}
