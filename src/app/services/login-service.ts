import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  // RECUERDA: Si usas celular, cambia localhost por tu IP (ej: 192.168.1.15)
  private apiUrl = 'http://localhost:3000/api'; 
  private http = inject(HttpClient);

  constructor() {}

  Login(email: string, password: string) {
    // CORRECCIÓN AQUÍ: Agregamos '/usuarios'
    return this.http.post(`${this.apiUrl}/usuarios/login`, { 
        Email: email, 
        Password: password 
    });
  }
}