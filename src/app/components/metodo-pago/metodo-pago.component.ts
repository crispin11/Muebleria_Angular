import { Component, OnInit, AfterViewInit, OnDestroy, Inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MetodoPagoService } from '../../service/metodo_pago/metodo-pago.service';


declare var $: any;
declare var bootstrap: any;

@Component({
  selector: 'app-metodo-pago',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './metodo-pago.component.html',
  styleUrls: ['./metodo-pago.component.css']
})  
export class MetodoPagoComponent implements OnInit, AfterViewInit, OnDestroy {
  
  listMetodoPago: any[] = [];
  formMetodoPago!: FormGroup;
  isUpdate: boolean = false;
  private dataTable: any = null;
  private isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private metodoPagoService: MetodoPagoService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    this.initForm();
  }

  ngOnInit() {
    this.list();
  }

  ngAfterViewInit() {
    // Se inicializa después de cargar los datos
  }

  ngOnDestroy() {
    this.destroyDataTable();
  }

  initForm() {
    this.formMetodoPago = this.fb.group({
      id: [0],
      nombre: ['', Validators.required],
      estado: [true]
    });
  }

  destroyDataTable() {
    if (!this.isBrowser) return;

    try {
      console.log('Destruyendo DataTable...');
      
      if (this.dataTable) {
        this.dataTable.destroy();
        this.dataTable = null;
        console.log('DataTable destruido correctamente');
      } else if ($.fn.DataTable && $.fn.DataTable.isDataTable('#metodoPagoTable')) {
        $('#metodoPagoTable').DataTable().destroy();
        console.log('DataTable destruido via jQuery');
      }

    } catch (error) {
      console.warn('Error al destruir DataTable:', error);
    }
  }

  initDataTable() {
    if (!this.isBrowser) return;

    const tableSelector = '#metodoPagoTable';

    if ($.fn.DataTable.isDataTable(tableSelector)) {
      console.log('DataTable existe, actualizando datos...');
      this.dataTable.clear();
      this.dataTable.rows.add(this.listMetodoPago);
      this.dataTable.draw();
      return;
    }

    console.log('Inicializando DataTable por primera vez con', this.listMetodoPago.length, 'métodos de pago');
    
    this.dataTable = $(tableSelector).DataTable({
      data: this.listMetodoPago,
      columns: [
        { data: 'id', title: 'ID' },
        { data: 'nombre', title: 'NOMBRE' },
        { 
          data: 'estado', 
          title: 'ESTADO',
          className: 'text-center',
          render: (data: any) => data ? 
            '<span class="badge bg-success"><i class="fas fa-check-circle me-1"></i>Activo</span>' : 
            '<span class="badge bg-danger"><i class="fas fa-times-circle me-1"></i>Inactivo</span>'
        },
        {
          data: null,
          title: 'ACCIONES',
          orderable: false,
          className: 'text-center',
          render: (data: any, type: any, row: any) => `
            <button class="btn btn-sm btn-warning btn-editar" data-id="${row.id}" title="Editar">
              <i class="fas fa-edit"></i>
            </button>
            <button class="btn btn-sm btn-danger btn-eliminar" data-id="${row.id}" title="Eliminar">
              <i class="fas fa-trash"></i>
            </button>
          `
        }
      ],
      responsive: true,
      language: {
        url: '//cdn.datatables.net/plug-ins/1.13.7/i18n/es-ES.json',
        loadingRecords: 'Cargando...',
        processing: 'Procesando...'
      },
      pageLength: 10,
      lengthMenu: [[5, 10, 25, 50, -1], [5, 10, 25, 50, "Todos"]],
      order: [[0, 'desc']],
      dom: '<"row"<"col-sm-12 col-md-6"l><"col-sm-12 col-md-6"f>>rtip',
      initComplete: () => {
        console.log('DataTable inicializado completamente');
        const table = $('#metodoPagoTable');

        table.on('click', '.btn-editar', (event: any) => {
          const id = $(event.currentTarget).data('id');
          const metodoPago = this.listMetodoPago.find(m => m.id === id);
          if (metodoPago) {
            this.selectItem(metodoPago);
            const modal = new bootstrap.Modal(document.getElementById('metodoPagoModal'));
            modal.show();
          }
        });

        table.on('click', '.btn-eliminar', (event: any) => {
          const id = $(event.currentTarget).data('id');
          this.delete(id);
        });
      }
    });
  }

  recargarTabla() {
    console.log('Recargando datos de la tabla...');
    
    this.metodoPagoService.getAll().subscribe({
      next: (resp) => {
        if (resp) {
          this.listMetodoPago = resp;
          console.log('Datos actualizados:', this.listMetodoPago.length, 'métodos de pago');
          
          this.cdr.detectChanges();

          if (this.dataTable) {
            console.log('Actualizando DataTable existente');
            this.dataTable.clear();
            this.dataTable.rows.add(this.listMetodoPago);
            this.dataTable.draw();
          } else {
            console.log('Inicializando nuevo DataTable');
            setTimeout(() => this.initDataTable(), 300);
          }
        }
      },
      error: (err) => {
        console.error('Error al recargar métodos de pago:', err);
        alert('Error al recargar métodos de pago');
      }
    });
  }

  list() {
    console.log('Cargando lista inicial de métodos de pago...');
    
    this.metodoPagoService.getAll().subscribe({
      next: (resp) => {
        if (resp) {
          this.listMetodoPago = resp;
          console.log('Métodos de pago cargados:', this.listMetodoPago.length);
          
          this.cdr.detectChanges();

          if (!this.dataTable && this.isBrowser) {
            setTimeout(() => {
              this.initDataTable();
            }, 300);
          } else if (this.dataTable) {
            this.dataTable.clear();
            this.dataTable.rows.add(this.listMetodoPago);
            this.dataTable.draw();
          }
        }
      },
      error: (err) => {
        console.error('Error al obtener métodos de pago:', err);
        alert('Error al cargar métodos de pago');
      }
    });
  }

  newRol() {
    this.isUpdate = false;
    this.formMetodoPago.reset({
      id: 0,
      estado: true
    });
  }

  selectItem(item: any) {
    this.isUpdate = true;
    this.formMetodoPago.patchValue({
      id: item.id,
      nombre: item.nombre,
      estado: item.estado
    });
  }

  save() {
    if (this.formMetodoPago.valid) {
      console.log('Guardando método de pago...');
      
      const metodoPagoData = this.formMetodoPago.value;
      
      this.metodoPagoService.save(metodoPagoData).subscribe({
        next: (resp) => {
          console.log('Método de pago guardado exitosamente');
          this.closeModal();
          alert('Método de pago guardado exitosamente');
          
          setTimeout(() => {
            this.recargarTabla();
          }, 400);
        },
        error: (err) => {
          console.error('Error al guardar:', err);
          alert('Error al guardar el método de pago');
        }
      });
    } else {
      alert('Por favor complete todos los campos requeridos');
      this.markFormGroupTouched(this.formMetodoPago);
    }
  }

  update() {
    if (this.formMetodoPago.valid) {
      console.log('Actualizando método de pago...');
      
      const metodoPagoData = this.formMetodoPago.value;
      
      this.metodoPagoService.update(metodoPagoData).subscribe({
        next: (resp) => {
          console.log('Método de pago actualizado exitosamente');
          this.closeModal();
          alert('Método de pago actualizado exitosamente');
          
          setTimeout(() => {
            this.recargarTabla();
          }, 400);
        },
        error: (err) => {
          console.error('Error al actualizar:', err);
          alert('Error al actualizar el método de pago');
        }
      });
    } else {
      alert('Por favor complete todos los campos requeridos');
      this.markFormGroupTouched(this.formMetodoPago);
    }
  }

  delete(id: number) {
    if (confirm('¿Está seguro de eliminar este método de pago?')) {
      this.metodoPagoService.delete(id).subscribe({
        next: (resp) => {
          console.log('Método de pago eliminado');
          alert('Método de pago eliminado exitosamente');
          
          setTimeout(() => {
            this.recargarTabla();
          }, 200);
        },
        error: (err) => {
          console.error('Error al eliminar:', err);
          alert('Error al eliminar el método de pago');
        }
      });
    }
  }

  exportarExcel() {
    // Implementar exportación si es necesario
  }

  closeModal() {
    if (!this.isBrowser) return;

    const modalElement = document.getElementById('metodoPagoModal');
    if (modalElement) {
      const modal = bootstrap.Modal.getInstance(modalElement);
      if (modal) {
        modal.hide();
      }
    }
  }

  markFormGroupTouched(formGroup: FormGroup) {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  getMetodosActivos(): number {
    return this.listMetodoPago.filter(m => m.estado === true).length;
  }

  getMetodosInactivos(): number {
    return this.listMetodoPago.filter(m => m.estado === false).length;
  }
}