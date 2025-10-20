import { Component, OnInit } from '@angular/core';
import { MaterialModel } from '../../model/material-model';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialService } from '../../service/material/material.service';
import { NgFor, NgIf } from '@angular/common';

@Component({
  selector: 'app-material',
  standalone: true,
  imports: [ReactiveFormsModule,NgIf,NgFor,FormsModule],
  templateUrl: './material.component.html',
  styleUrl: './material.component.css'
})
export class MaterialComponent implements OnInit{
  listMaterial:MaterialModel[]=[];
  formMaterial:FormGroup=new FormGroup({});
  isUpdate:boolean=false;
  material: MaterialModel | null = null;
  materialId: number = 0;
  constructor(private materialservice:MaterialService){}
  ngOnInit(): void {
    this.list();
    this.formMaterial=new FormGroup({
      id: new FormControl(),
      nombre: new FormControl(''),
      estado: new FormControl(true)
    });
  }
  
  list(){
    this.materialservice.getAll().subscribe(resp=>{
      if (resp) {
        this.listMaterial = resp;     
      }
    });
  }
  save(){
    this.formMaterial.controls['estado'].setValue(true);
    this.materialservice.save(this.formMaterial.value).subscribe(resp=>{
      this.list();
      this.formMaterial.reset();
     
    });
  }
  update(){
    this.materialservice.update(this.formMaterial.value).subscribe(resp=>{
      this.list();
      this.formMaterial.reset();
      
    });
  }
  delete(id:any){
    this.materialservice.delete(id).subscribe(resp=>{
      this.list();
      
    });
  }

  newRol(){
    this.isUpdate=false;
    this.formMaterial.reset();
    
  }
  selectItem(item:any){
    this.isUpdate=true;
    this.formMaterial.controls['id'].setValue(item.id);
    this.formMaterial.controls['nombre'].setValue(item.nombre);
    this.formMaterial.controls['estado'].setValue(item.estado);

  }

  buscarRolePorId() {
    const id = this.materialId; 
    if (!id) {
      alert('Por favor, ingresa un ID válido.');
      return;
    }
    this.materialservice.getById(id).subscribe({
      next: (material: MaterialModel) => {
        this.listMaterial = [material];
      },
      error: (err) => {
        console.error('Error al buscar el Role:', err);
        alert('No se encontró un Role con el ID ingresado.');
        this.listMaterial = []; 
      }
    });
  }
}
