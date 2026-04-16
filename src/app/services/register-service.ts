import { HttpClient } from '@angular/common/http';
import { Injectable, inject} from '@angular/core';
HttpClient
@Injectable({
  providedIn: 'root',
})
export class RegisterService {
  private apiUrl = 'http://localhost:3000/api';
    private http = inject(HttpClient);

  constructor() {}
Register(data :any){
    return this.http.post('http://localhost:3000/api/usuarios/register',data);
  }
}
