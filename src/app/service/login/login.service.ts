import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, Inject } from '@angular/core';
import { Observable, tap, catchError, of, BehaviorSubject,throwError  } from 'rxjs';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class LoginService {

  private API_URL = 'http://localhost:8080/api/login';
  private tokenKey = 'authToken';
  
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(
    private httpClient: HttpClient, 
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { 
    this.checkAuthStatus();
  }

  private checkAuthStatus(): void {
    const isAuth = this.isAuthenticated();
    this.isAuthenticatedSubject.next(isAuth);
    
    if (!isAuth && this.getToken()) {
      console.log('Token expirado detectado en inicio');
      this.clearToken();
    }
  }

  // Inicia sesión y guarda el token
  login(correo: string, password: string): Observable<any> {
    return this.httpClient.post<any>(this.API_URL, { correo, password }).pipe(
      tap(response => {
        if (response && response.token) {
          this.saveToken(response.token);
          this.isAuthenticatedSubject.next(true);
          console.log('Login exitoso, token guardado');
        } else {
          console.warn('No se recibió token del servidor');
          this.isAuthenticatedSubject.next(false);
        }
      }),
      catchError(error => {
        console.error('Error de login:', error);
        this.isAuthenticatedSubject.next(false);
        return throwError(() => error);
      })
    );
  }

  public saveToken(token: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.tokenKey, token);
    }
  }

  public getToken(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem(this.tokenKey);
      
      // Verificar si el token está expirado
      if (token && this.isTokenExpired(token)) {
        console.log('Token expirado, limpiando...');
        this.clearToken();
        return null;
      }
      
      return token;
    }
    return null;
  }

  public clearToken(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.tokenKey);
    }
  }

  // Verificar si el token está expirado
  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expiry = payload.exp;
      const now = Math.floor(Date.now() / 1000);
      return expiry < now;
    } catch (e) {
      console.error('Error al decodificar token:', e);
      return true;
    }
  }

  // Obtener fecha de expiración del token
  public getTokenExpirationDate(): Date | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      if (payload.exp) {
        return new Date(payload.exp * 1000);
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    return !!token && !this.isTokenExpired(token);
  }

  logout(): void {
    console.log('Cerrando sesión...');
    this.clearToken();
    this.isAuthenticatedSubject.next(false);
    this.router.navigate(['']);
    
  }

  getUserFromToken(): any {
    const token = this.getToken();
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return {
        username: payload.sub,
        roles: payload.roles || [],
        exp: payload.exp
      };
    } catch (e) {
      console.error('Error al extraer información del token:', e);
      return null;
    }
  }
}