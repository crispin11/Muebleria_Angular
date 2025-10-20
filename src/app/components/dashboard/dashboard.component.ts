import { Component, OnInit } from '@angular/core';
import { ResumenModel } from '../../model/dashboard-models';
import { DashboardService } from '../../service/dashboard/dashboard.service';
import { FormsModule } from '@angular/forms';
import { CommonModule, NgFor } from '@angular/common';
import { error } from 'console';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [FormsModule,CommonModule,NgFor],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit{
  list:ResumenModel[]=[];
  constructor(private servi:DashboardService){}
  ngOnInit(): void {
   this.getResumen();
  }
  getResumen(): void {
    this.servi.getResumen().subscribe(resp=>{
      if (resp) {
        this.list = resp;     
      }
    });
  }
  
}
