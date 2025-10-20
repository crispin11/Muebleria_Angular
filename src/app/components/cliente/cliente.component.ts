import { Component, OnInit } from '@angular/core';
import { ClienteModel } from '../../model/cliente-model';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ClienteService } from '../../service/cliente/cliente.service';
import { NgFor, NgIf } from '@angular/common';

@Component({
  selector: 'app-cliente',
  standalone: true,
  imports: [ReactiveFormsModule,NgIf,NgFor,FormsModule],
  templateUrl: './cliente.component.html',
  styleUrl: './cliente.component.css'
})
export class ClienteComponent implements OnInit{
  listCliente:ClienteModel[]=[];
  formCliente:FormGroup=new FormGroup({});
  isUpdate:boolean=false;
  cliente: ClienteModel | null = null;
  clienteId: number = 0;
  constructor(private clienteservice:ClienteService){}
  ngOnInit(): void {
    this.list();
    this.formCliente=new FormGroup({
      id: new FormControl(),
      nombre: new FormControl(''),
      apellido_pa:new FormControl(''),
      apellido_ma:new FormControl(''),
      dni:new FormControl(''),
      telefono:new FormControl(''),
      estado: new FormControl(true)
    });
  }
  
  list(){
    this.clienteservice.getAll().subscribe(resp=>{
      if (resp) {
        this.listCliente = resp;     
      }
    });
  }
  save(){
    this.formCliente.controls['estado'].setValue(true);
    this.clienteservice.save(this.formCliente.value).subscribe(resp=>{
      this.list();
      this.formCliente.reset();
     
    });
  }
  update(){
    this.clienteservice.update(this.formCliente.value).subscribe(resp=>{
      this.list();
      this.formCliente.reset();
      
    });
  }
  delete(id:any){
    this.clienteservice.delete(id).subscribe(resp=>{
      this.list();
      
    });
  }

  newRol(){
    this.isUpdate=false;
    this.formCliente.reset();
    
  }
  selectItem(item:any){
    this.isUpdate=true;
    this.formCliente.controls['id'].setValue(item.id);
    this.formCliente.controls['nombre'].setValue(item.nombre);
    this.formCliente.controls['apellido_pa'].setValue(item.apellido_pa);
    this.formCliente.controls['apellido_ma'].setValue(item.apellido_ma);
    this.formCliente.controls['dni'].setValue(item.dni);
    this.formCliente.controls['telefono'].setValue(item.telefono);
    this.formCliente.controls['estado'].setValue(item.estado);

  }

  buscarRolePorId() {
    const id = this.clienteId; 
    if (!id) {
      alert('Por favor, ingresa un ID válido.');
      return;
    }
    this.clienteservice.getById(id).subscribe({
      next: (cliente: ClienteModel) => {
        this.listCliente = [cliente];
      },
      error: (err) => {
        console.error('Error al buscar el Role:', err);
        alert('No se encontró un Role con el ID ingresado.');
        this.listCliente = []; 
      }
    });
  }

}
