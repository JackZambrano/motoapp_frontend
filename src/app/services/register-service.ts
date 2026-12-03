import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class RegisterService {
  private apiUrl = environment.apiUrl;
  private http = inject(HttpClient);

  constructor() {}

  Register(data: any) {
    return this.http.post(`${this.apiUrl}/usuarios/Register`, data);
  }
}
