import { Component, OnInit } from '@angular/core';
import { UsuarioModel } from '../../model/usuario-model';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgFor, NgIf } from '@angular/common';
import { UsuarioService } from '../../service/usuario/usuario.service';


@Component({
  selector: 'app-usuario',
  standalone: true,
  imports: [ ReactiveFormsModule,NgIf,NgFor,FormsModule],
  templateUrl: './usuario.component.html',
  styleUrl: './usuario.component.css'
})
export class UsuarioComponent implements OnInit {
  listUsuario:UsuarioModel[]=[];
  formUsuario:FormGroup=new FormGroup({});
  isUpdate:boolean=false;
  usuario: UsuarioModel | null = null;
  usuarioId: number = 0;
  constructor(private usuarioservice:UsuarioService){}
  ngOnInit(): void {
    this.list();
    this.formUsuario=new FormGroup({
      id: new FormControl(''),
      nombre: new FormControl(''),
      apellido_pa: new FormControl(''),
      apellido_ma: new FormControl(''),
      correo: new FormControl(''),
      password: new FormControl(''),
      role: new FormControl(''),
      estado: new FormControl(true)
    })
  }
  
  list(){
   
    this.usuarioservice.getUsuario().subscribe(resp=>{
        if(resp){
          this.listUsuario=resp;
        }
    });
  }
  save(){
    this.formUsuario.controls['estado'].setValue(true);
    this.usuarioservice.saveUsuario(this.formUsuario.value).subscribe(resp=>{
      this.list();
      this.formUsuario.reset();
    })
  }
  update(){
    this.usuarioservice.updateUsuario(this.formUsuario.value).subscribe(resp=>{
      this.list();
      this.formUsuario.reset();
      this.isUpdate=false;
    })
  }
  delete(id:any){
    this.usuarioservice.deleteUsuario(id).subscribe(resp=>{
      this.list();
    })
  }

  newUsuario(){
    this.isUpdate=false;
    this.formUsuario.reset();

  }
  selectItem(item:any){
    this.isUpdate=true;
    this.formUsuario.controls['id'].setValue(item.id);
    this.formUsuario.controls['nombre'].setValue(item.nombre);
    this.formUsuario.controls['apellido_pa'].setValue(item.apellido_pa);
    this.formUsuario.controls['apellido_ma'].setValue(item.apellido_ma);
    this.formUsuario.controls['correo'].setValue(item.correo);
    this.formUsuario.controls['password'].setValue(item.password);
    this.formUsuario.controls['role'].setValue(item.role);
    this.formUsuario.controls['estado'].setValue(item.estado);

  }

  buscarUsuarioPorId() {
    const id = this.usuarioId; 
    if (!id) {
      alert('Por favor, ingresa un ID válido.');
      return;
    }
    this.usuarioservice.getUsuarioById(id).subscribe({
      next: (usuario: UsuarioModel) => {
        this.listUsuario = [usuario];
      },
      error: (err) => {
        console.error('Error al buscar el Role:', err);
        alert('No se encontró un Role con el ID ingresado.');
        this.listUsuario = []; 
      }
    });
  }

}
