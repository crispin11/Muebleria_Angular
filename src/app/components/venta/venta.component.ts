import { NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { VentaService } from '../../service/venta/venta.service';
import { VentaModel } from '../../model/venta-model';

@Component({
  selector: 'app-venta',
  standalone: true,
  imports: [ReactiveFormsModule,NgFor,FormsModule],
  templateUrl: './venta.component.html',
  styleUrl: './venta.component.css'
})
export class VentaComponent implements OnInit{
  listVenta:VentaModel[]=[];
  formVenta:FormGroup=new FormGroup({});
  isUpdate:boolean=false;
  Venta: VentaModel | null = null;
  ventaId: number = 0;
  constructor(private servi:VentaService){}
  ngOnInit(): void {
    this.list();
    this.formVenta=new FormGroup({
      id: new FormControl(''),
      cliente: new FormControl(''),
      usuario: new FormControl(''),
      metodoPago: new FormControl(''),
      fecha: new FormControl(''),
      total: new FormControl(''),
      estado: new FormControl(true)
    })
  }
  
  list(){
   
    this.servi.getUsuario().subscribe(resp=>{
        if(resp){
          this.listVenta=resp;
        }
    });
  }
  save(){
    this.formVenta.controls['estado'].setValue(true);
 
    this.servi.saveUsuario(this.formVenta.value).subscribe(resp=>{
      this.list();
      this.formVenta.reset();
    });
  }
  buscarUsuarioPorId() {
    const id = this.ventaId; 
    if (!id) {
      alert('Por favor, ingresa un ID válido.');
      return;
    }
    this.servi.getUsuarioById(id).subscribe({
      next: (venta: VentaModel) => {
        this.listVenta = [venta];
      },
      error: (err) => {
        console.error('Error al buscar :', err);
        alert('No se encontró un  con el ID ingresado.');
        this.listVenta = []; 
      }
    });
  }
 

}
