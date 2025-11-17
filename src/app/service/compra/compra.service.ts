import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { CompraModel } from '../../model/compra-model';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CompraService {
  constructor(private httpClient:HttpClient) { }
  
  getUsuario():Observable<CompraModel[]>{
    return this.httpClient.get<CompraModel[]>('http://localhost:8080/api/compra'+'/ver').pipe(map(res=>res))
  }
  getUsuarioById(id: number): Observable<CompraModel> {
    return this.httpClient.get<CompraModel>('http://localhost:8080/api/compra'+`/buscarid/${id}`);
  }
  saveUsuario(request:any):Observable<any>{
    return this.httpClient.post<any>('http://localhost:8080/api/compra'+'/agregar',request).pipe(map(res=>res))
  }
}
