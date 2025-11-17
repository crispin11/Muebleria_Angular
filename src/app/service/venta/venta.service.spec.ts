import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { VentaModel, VentaDto } from '../../model/venta-model';
import { timeout } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class VentaService {

  constructor(private httpClient: HttpClient) { }
  
  getAll(): Observable<VentaDto[]> {
    return this.httpClient.get<VentaDto[]>('http://localhost:8080/api/venta/ver')
      .pipe(map(res => res, timeout(1000000)));
  }

  getById(id: number): Observable<VentaDto> {
    return this.httpClient.get<VentaDto>(`http://localhost:8080/api/venta/buscarid/${id}`);
  }

  save(request: any): Observable<any> {
    return this.httpClient.post<any>('http://localhost:8080/api/venta/agregar', request)
      .pipe(map(res => res));
  }

  getKardex(): Observable<any[]> {
    return this.httpClient.get<any[]>('http://localhost:8080/api/venta/kardex')
      .pipe(map(res => res));
  }
}