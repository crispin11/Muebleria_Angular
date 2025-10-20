import { Component, OnInit } from '@angular/core';
import { ProveedorModel } from '../../model/proveedor-model';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ProveedorService } from '../../service/proveedor/proveedor.service';
import { NgFor, NgIf } from '@angular/common';

@Component({
  selector: 'app-proveedor',
  standalone: true,
  imports: [ReactiveFormsModule,NgIf,NgFor,FormsModule],
  templateUrl: './proveedor.component.html',
  styleUrl: './proveedor.component.css'
})
export class ProveedorComponent implements OnInit{
  listProveedor:ProveedorModel[]=[];
  formProveedor:FormGroup=new FormGroup({});
  isUpdate:boolean=false;
  proveedor: ProveedorModel | null = null;
  proId: number = 0;
  constructor(private proveedorservi:ProveedorService){}
  ngOnInit(): void {
    this.list();
    this.formProveedor=new FormGroup({
      id: new FormControl(''),
      razon_social: new FormControl(''),
      ruc:new  FormControl(''),
      direccion:new FormControl(''),
      telefono:new FormControl(),
      estado: new FormControl(true)
    });
  }
  
  list(){
    this.proveedorservi.getAll().subscribe(resp=>{
      if (resp) {
        this.listProveedor = resp;     
      }
    });
  }
  save(){
    this.formProveedor.controls['estado'].setValue(true);
    this.proveedorservi.save(this.formProveedor.value).subscribe(resp=>{
      this.list();
      this.formProveedor.reset();
     
    });
  }
  update(){
    this.proveedorservi.update(this.formProveedor.value).subscribe(resp=>{
      this.list();
      this.formProveedor.reset();
      
    });
  }
  delete(id:any){
    this.proveedorservi.delete(id).subscribe(resp=>{
      this.list();
      
    });
  }

  newRol(){
    this.isUpdate=false;
    this.formProveedor.reset();
    
  }
  selectItem(item:any){
    this.isUpdate=true;
    this.formProveedor.controls['id'].setValue(item.id);
    this.formProveedor.controls['razon_social'].setValue(item.razon_social);
    this.formProveedor.controls['ruc'].setValue(item.ruc);
    this.formProveedor.controls['direccion'].setValue(item.direccion);
    this.formProveedor.controls['telefono'].setValue(item.telefono);
    this.formProveedor.controls['estado'].setValue(item.estado);

  }

  buscarRolePorId() {
    const id = this.proId; 
    if (!id) {
      alert('Por favor, ingresa un ID válido.');
      return;
    }
    this.proveedorservi.getById(id).subscribe({
      next: (proveedor: ProveedorModel) => {
        this.listProveedor = [proveedor];
      },
      error: (err) => {
        console.error('Error al buscar', err);
        alert('No se encontró  el ID ingresado.');
        this.listProveedor = []; 
      }
    });
  }


}
