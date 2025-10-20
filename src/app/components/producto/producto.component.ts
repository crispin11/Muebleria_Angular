import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ProductoModel } from '../../model/producto-model';
import { ProductoService } from '../../service/producto/producto.service';
import { NgFor, NgIf } from '@angular/common';

@Component({
  selector: 'app-producto',
  standalone: true,
  imports: [ReactiveFormsModule,NgIf,NgFor,FormsModule],
  templateUrl: './producto.component.html',
  styleUrl: './producto.component.css'
})
export class ProductoComponent implements OnInit {
  listProducto:ProductoModel[]=[];
  formProducto:FormGroup=new FormGroup({});
  isUpdate:boolean=false;
  producto: ProductoModel | null = null;
  proId: number = 0;
  constructor(private productoservice:ProductoService){}
  ngOnInit(): void {
    this.list();
    this.formProducto=new FormGroup({
      id: new FormControl(''),
      nombre: new FormControl(''),
      tipoProducto:new  FormControl(''),
      material:new FormControl(''),
      cantidad:new FormControl(),
      precio:new FormControl(),
      medidas:new FormControl(''),
      descripcion:new FormControl(''),
      estado: new FormControl(true)
    });
  }
  
  list(){
    this.productoservice.getAll().subscribe(resp=>{
      if (resp) {
        this.listProducto = resp;     
      }
    });
  }
  save(){
    this.formProducto.controls['estado'].setValue(true);
    this.productoservice.save(this.formProducto.value).subscribe(resp=>{
      this.list();
      this.formProducto.reset();
     
    });
  }
  update(){
    this.productoservice.update(this.formProducto.value).subscribe(resp=>{
      this.list();
      this.formProducto.reset();
      
    });
  }
  delete(id:any){
    this.productoservice.delete(id).subscribe(resp=>{
      this.list();
      
    });
  }

  newRol(){
    this.isUpdate=false;
    this.formProducto.reset();
    
  }
  selectItem(item:any){
    this.isUpdate=true;
    this.formProducto.controls['id'].setValue(item.id);
    this.formProducto.controls['nombre'].setValue(item.nombre);
    this.formProducto.controls['tipoProducto'].setValue(item.tipoProducto);
    this.formProducto.controls['material'].setValue(item.material);
    this.formProducto.controls['cantidad'].setValue(item.cantidad);
    this.formProducto.controls['precio'].setValue(item.precio);
    this.formProducto.controls['medidas'].setValue(item.medidas);
    this.formProducto.controls['descripcion'].setValue(item.descripcion);
    this.formProducto.controls['estado'].setValue(item.estado);

  }

  buscarRolePorId() {
    const id = this.proId; 
    if (!id) {
      alert('Por favor, ingresa un ID válido.');
      return;
    }
    this.productoservice.getById(id).subscribe({
      next: (producto: ProductoModel) => {
        this.listProducto = [producto];
      },
      error: (err) => {
        console.error('Error al buscar el Role:', err);
        alert('No se encontró un Role con el ID ingresado.');
        this.listProducto = []; 
      }
    });
  }

}
