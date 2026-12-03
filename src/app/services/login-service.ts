import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  private apiUrl = environment.apiUrl;
  private http = inject(HttpClient);

  constructor() {}

  Login(email: string, password: string) {
    return this.http.post(`${this.apiUrl}/usuarios/login`, {
      Email: email,
      Password: password,
    });
  }
}
