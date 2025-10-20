import { Component, OnInit } from '@angular/core';
import { tipoproductoModel } from '../../model/tipo-producto-model';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TipoProductoService } from '../../service/tipo_producto/tipo-producto.service';
import { NgFor, NgIf } from '@angular/common';

@Component({
  selector: 'app-tipo-producto',
  standalone: true,
  imports: [ReactiveFormsModule,NgIf,NgFor,FormsModule],
  templateUrl: './tipo-producto.component.html',
  styleUrl: './tipo-producto.component.css'
})
export class TipoProductoComponent implements OnInit {
  listTipo:tipoproductoModel[]=[];
  formTipo:FormGroup=new FormGroup({});
  isUpdate:boolean=false;
  tipo: tipoproductoModel | null = null;
  tipoId: number = 0;
  constructor(private tipopservice:TipoProductoService){}
  ngOnInit(): void {
    this.list();
    this.formTipo=new FormGroup({
      id: new FormControl(),
      nombre: new FormControl(''),
      estado: new FormControl(true)
    });
  }
  
  list(){
    this.tipopservice.getAll().subscribe(resp=>{
      if (resp) {
        this.listTipo = resp;     
      }
    });
  }
  save(){
    this.formTipo.controls['estado'].setValue(true);
    this.tipopservice.save(this.formTipo.value).subscribe(resp=>{
      this.list();
      this.formTipo.reset();
     
    });
  }
  update(){
    this.tipopservice.update(this.formTipo.value).subscribe(resp=>{
      this.list();
      this.formTipo.reset();
      
    });
  }
  delete(id:any){
    this.tipopservice.delete(id).subscribe(resp=>{
      this.list();
      
    });
  }

  newRol(){
    this.isUpdate=false;
    this.formTipo.reset();
    
  }
  selectItem(item:any){
    this.isUpdate=true;
    this.formTipo.controls['id'].setValue(item.id);
    this.formTipo.controls['nombre'].setValue(item.nombre);
    this.formTipo.controls['estado'].setValue(item.estado);

  }

  buscarRolePorId() {
    const id = this.tipoId; 
    if (!id) {
      alert('Por favor, ingresa un ID válido.');
      return;
    }
    this.tipopservice.getById(id).subscribe({
      next: (tipo: tipoproductoModel) => {
        this.listTipo = [tipo];
      },
      error: (err) => {
        console.error('Error al buscar el Role:', err);
        alert('No se encontró un Role con el ID ingresado.');
        this.listTipo = []; 
      }
    });
  }
  
}
