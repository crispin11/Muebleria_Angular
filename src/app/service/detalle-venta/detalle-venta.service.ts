import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { DetalleVentaDto } from '../../model/detalle-venta-model';

@Injectable({
  providedIn: 'root'
})
export class DetalleVentaService {

  private url = 'http://localhost:8080/api/detalleventa';

  constructor(private httpClient: HttpClient) { }
  
  getAll(): Observable<DetalleVentaDto[]> {
    return this.httpClient.get<DetalleVentaDto[]>('http://localhost:8080/api/detalleventa/ver')
      .pipe(map(res => res, timeout(1000000)));
  }

  getById(id: number): Observable<DetalleVentaDto> {
    return this.httpClient.get<DetalleVentaDto>(`http://localhost:8080/api/detalleventa/buscarid/${id}`);
  }

  save(request: any): Observable<any> {
    return this.httpClient.post<any>('http://localhost:8080/api/detalleventa/agregar', request)
      .pipe(map(res => res));
  }



  getByVentaIdAlternativo(ventaId: number): Observable<any[]> {
    return this.getAll().pipe(
      map((detalles: any[]) => detalles.filter(d => d.venta?.id === ventaId))
    );
  }
}