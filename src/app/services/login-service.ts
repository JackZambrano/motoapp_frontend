import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
@Injectable({
  providedIn: 'root',
})

export class LoginService {
  private apiUrl = 'http://localhost:3000/api';
    private http = inject(HttpClient);

  constructor() {}
Login(Email: string, Password: string) {
  return this.http.post('http://localhost:3000/api/login', { Email, Password });
}
}
