import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, Inject } from '@angular/core';
import { Observable, tap, catchError, of, BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class LoginService {

  private API_URL = 'http://localhost:8080/api/login';
  private tokenKey = 'authToken';
  
  // BehaviorSubject para manejar el estado de autenticación
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(
    private httpClient: HttpClient, 
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { 
    // Inicializar el estado de autenticación
    this.checkAuthStatus();
  }

  // Verificar estado inicial de autenticación
  private checkAuthStatus(): void {
    const isAuth = this.isAuthenticated();
    this.isAuthenticatedSubject.next(isAuth);
  }

  // Inicia sesión y guarda el token si es recibido correctamente
  login(correo: string, password: string): Observable<any> {
    return this.httpClient.post<any>(this.API_URL, { correo, password }).pipe(
      tap(response => {
        if (response && response.token) {
          console.log('Token recibido:', response.token);
          this.setToken(response.token);
          // Actualizar el estado de autenticación
          this.isAuthenticatedSubject.next(true);
        } else {
          console.error('Token no recibido del servidor');
          this.isAuthenticatedSubject.next(false);
        }
      }),
      catchError(error => {
        console.error('Error de login:', error);
        this.isAuthenticatedSubject.next(false);
        return of(null);
      })
    );
  }

  // Guarda el token en localStorage
  setToken(token: string): void {
    if (isPlatformBrowser(this.platformId)) {
      const existingToken = localStorage.getItem(this.tokenKey);
      if (existingToken) {
        console.log('Token anterior eliminado y reemplazado');
      }
      localStorage.setItem(this.tokenKey, token);
      console.log('Nuevo token guardado exitosamente');
    }
  }

  // Obtiene el token almacenado
  getToken(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem(this.tokenKey);
    }
    return null;
  }

  // Verifica si el usuario está autenticado
  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const exp = payload.exp * 1000;
      const isValid = Date.now() < exp;
      
      if (!isValid) {
        console.log('Token expirado, eliminando...');
        this.clearToken();
        this.isAuthenticatedSubject.next(false);
      }
      
      return isValid;
    } catch (e) {
      console.error('Token inválido o corrupto:', e);
      this.clearToken();
      this.isAuthenticatedSubject.next(false);
      return false;
    }
  }

  // Método privado para limpiar el token
  private clearToken(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.tokenKey);
    }
  }

  // Cierra sesión
  logout(): void {
    this.clearToken();
    this.isAuthenticatedSubject.next(false);
    this.router.navigate(['/login']);
  }

  // Método para limpiar manualmente el token
  clearStoredToken(): void {
    this.clearToken();
    this.isAuthenticatedSubject.next(false);
    console.log('Token eliminado manualmente');
  }

  // Método para verificar si hay un token guardado
  hasToken(): boolean {
    return !!this.getToken();
  }

  // Método para obtener información del usuario desde el token
  getUserInfo(): any {
    const token = this.getToken();
    if (!token) {
      return null;
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return {
        username: payload.sub || payload.username,
        email: payload.email,
        roles: payload.roles || [],
        exp: payload.exp,
        iat: payload.iat
      };
    } catch (e) {
      console.error('Error al decodificar token:', e);
      return null;
    }
  }
}