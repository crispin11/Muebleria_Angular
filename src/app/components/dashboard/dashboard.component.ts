import { Component, OnInit } from '@angular/core';
import { ResumenModel } from '../../model/dashboard-models';
import { DashboardService } from '../../service/dashboard/dashboard.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { LoginService } from '../../service/login/login.service';
import { filter, Subscription } from 'rxjs';
import { LoginComponent } from "../login/login.component";

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [FormsModule, CommonModule, LoginComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  isAuthenticated = false;
  private authSubscription?: Subscription;
  resumen: ResumenModel = new ResumenModel(); 
  
  constructor(private servi: DashboardService,private loginService: LoginService) {}
  
  ngOnInit(): void {
    this.authSubscription = this.loginService.isAuthenticated$.subscribe(
      isAuth => {
        this.isAuthenticated = isAuth;
      }
    );
    this.getResumen();

    
  }
  
  getResumen(): void {
    this.servi.getResumen().subscribe({
      next: (resp) => {
        if (resp) {
          this.resumen = resp;     
        }
      },
      error: (err) => {
        console.error('Error al obtener resumen:', err);
      }
    });
  }
}