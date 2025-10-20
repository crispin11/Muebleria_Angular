import { Component } from '@angular/core';
import { LoginService } from '../../service/login/login.service';
import { Router } from '@angular/router';
import { error } from 'console';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule,CommonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
    correo:string='';
    password:string='';
    constructor(private loginService:LoginService, private router:Router){}

    login():void{
      this.loginService.login(this.correo,this.password).subscribe({
        next:()=> this.router.navigate(['/Producto']),
        error:(err)=>console.error('login failed',err)
      })
    }
}
