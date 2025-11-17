import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { VentaModel, VentaDto } from '../../model/venta-model';
import { timeout } from 'rxjs/operators';
import { map, Observable, tap } from 'rxjs';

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
    console.log('📤 REQUEST enviado:', request);
    return this.httpClient.post<any>('http://localhost:8080/api/venta/agregar', request)
      .pipe(
        tap({
          next: (response) => {
            console.log('✅ RESPUESTA RECIBIDA DEL BACKEND:', response);
            console.log('✅ Tipo de respuesta:', typeof response);
            console.log('✅ Es null?:', response === null);
            console.log('✅ Es undefined?:', response === undefined);
            console.log('✅ Keys del objeto:', response ? Object.keys(response) : 'No hay keys');
            console.log('✅ ID en respuesta:', response?.id);
          },
          error: (error) => {
            console.error('❌ ERROR en la petición:', error);
            console.error('❌ Status:', error.status);
            console.error('❌ Error completo:', error);
          }
        }),
        map(res => res)
      );
  }

  getKardex(): Observable<any[]> {
    return this.httpClient.get<any[]>('http://localhost:8080/api/venta/kardex')
      .pipe(map(res => res));
  }

}