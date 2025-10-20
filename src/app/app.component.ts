
import { RouterOutlet } from '@angular/router';
import { MenuComponent } from "./components/menu/menu.component";
import { LoginService } from './service/login/login.service';
import { NgIf,AsyncPipe} from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, MenuComponent, NgIf, AsyncPipe],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'Muebleria';
  isAuthenticated = false;
  private authSubscription!: Subscription;

  constructor(private loginService: LoginService) {}

  ngOnInit() {
    // Suscribirse al observable de autenticación
    this.authSubscription = this.loginService.isAuthenticated$.subscribe(
      isAuth => {
        this.isAuthenticated = isAuth;
        console.log('Estado de autenticación actualizado:', isAuth);
      }
    );
  }

  ngOnDestroy() {
    // Limpiar la suscripción para evitar memory leaks
    if (this.authSubscription) {
      this.authSubscription.unsubscribe();
    }
  }
}