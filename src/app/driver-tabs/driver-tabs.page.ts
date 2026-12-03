import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { radioOutline, listOutline, personOutline } from 'ionicons/icons';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth-service';
import { RequestsService } from '../services/requests-service';

@Component({
  selector: 'app-driver-tabs',
  templateUrl: './driver-tabs.page.html',
  styleUrls: ['./driver-tabs.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class DriverTabsPage implements OnInit, OnDestroy {
  private router = inject(Router);
  private auth = inject(AuthService);
  private solicitudes = inject(RequestsService);
  private intervalo?: ReturnType<typeof setInterval>;
  private consultando = false;

  constructor() {
    // Registramos los iconos que se ven en tu imagen
    addIcons({ radioOutline, listOutline, personOutline });
  }

  ngOnInit() {
    this.intervalo = setInterval(() => this.revisarServicio(), 3000);
    this.revisarServicio();
  }

  ngOnDestroy() { if (this.intervalo) clearInterval(this.intervalo); }

  private revisarServicio() {
    const usuario = this.auth.usuario;
    if (this.consultando || usuario?.rol !== 'conductor' || !this.router.url.startsWith('/driver/feed')) return;
    this.consultando = true;
    this.solicitudes.verificarViajeActivo(usuario.id).subscribe({
      next: (res: any) => {
        if (res.activo && this.router.url.startsWith('/driver/feed')) {
          this.router.navigate(['/trip-in-progress'], { state: { rol: 'conductor', viaje: res.viaje } }).finally(() => this.consultando = false);
        } else this.consultando = false;
      },
      error: () => { this.consultando = false; },
    });
  }

}
