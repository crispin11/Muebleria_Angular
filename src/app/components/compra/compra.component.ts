import { Component, OnInit } from '@angular/core';
import { CompraModel } from '../../model/compra-model';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CompraService } from '../../service/compra/compra.service';
import { NgFor } from '@angular/common';

@Component({
  selector: 'app-compra',
  standalone: true,
  imports: [ReactiveFormsModule,NgFor,FormsModule],
  templateUrl: './compra.component.html',
  styleUrl: './compra.component.css'
})
export class CompraComponent implements OnInit {
  listCompra:CompraModel[]=[];
  formCompra:FormGroup=new FormGroup({});
  isUpdate:boolean=false;
  //compra: CompraModel | null = null;
  compraId: number = 0;
  constructor(private servi:CompraService){}
  ngOnInit(): void {
    this.list();
    this.formCompra=new FormGroup({
      id: new FormControl(''),
      proveedor: new FormControl(''),
      fecha: new FormControl(''),
      total: new FormControl(''),
      estado: new FormControl(true)
    })
  }
  
  list(){
   
    this.servi.getUsuario().subscribe(resp=>{
        if(resp){
          this.listCompra=resp;
        }
    });
  }
  save(){
    this.formCompra.controls['estado'].setValue(true);
 
    this.servi.saveUsuario(this.formCompra.value).subscribe(resp=>{
      this.list();
      this.formCompra.reset();
    });
  }
  buscarUsuarioPorId() {
    const id = this.compraId; 
    if (!id) {
      alert('Por favor, ingresa un ID válido.');
      return;
    }
    this.servi.getUsuarioById(id).subscribe({
      next: (compra: CompraModel) => {
        this.listCompra = [compra];
      },
      error: (err) => {
        console.error('Error al buscar :', err);
        alert('No se encontró un  con el ID ingresado.');
        this.listCompra = []; 
      }
    });
  }
 

}
