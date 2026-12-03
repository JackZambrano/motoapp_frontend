import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface Destino {
  id: number;
  nombre: string;
  direccion: string;
  latitud: number | string;
  longitud: number | string;
}

@Injectable({ providedIn: 'root' })
export class DestinosService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/destinos`;
  listar() { return this.http.get<Destino[]>(this.url); }
  crear(datos: Omit<Destino, 'id'>) { return this.http.post<Destino>(this.url, datos); }
  actualizar(id: number, datos: Omit<Destino, 'id'>) { return this.http.put<Destino>(`${this.url}/${id}`, datos); }
  eliminar(id: number) { return this.http.delete<void>(`${this.url}/${id}`); }
}
