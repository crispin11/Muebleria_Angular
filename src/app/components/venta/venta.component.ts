import { Component, OnInit, AfterViewInit, OnDestroy, Inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { VentaService } from '../../service/venta/venta.service';
import { DetalleVentaService } from '../../service/detalle-venta/detalle-venta.service';
import { ClienteService } from '../../service/cliente/cliente.service';
import { UsuarioService } from '../../service/usuario/usuario.service';
import { ProductoService } from '../../service/producto/producto.service';
import { MetodoPagoService } from '../../service/metodo_pago/metodo-pago.service';
import { forkJoin } from 'rxjs';

declare var $: any;
declare var bootstrap: any;

interface DetalleVentaItem {
  producto: any;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

@Component({
  selector: 'app-venta',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './venta.component.html',
  styleUrls: ['./venta.component.css']
})  
export class VentaComponent implements OnInit, AfterViewInit, OnDestroy {
  
  listVenta: any[] = [];
  listCliente: any[] = [];
  listUsuario: any[] = [];
  listMetodoPago: any[] = [];
  listProducto: any[] = [];
  detallesVenta: DetalleVentaItem[] = [];
  
  // Variables para el modal de detalles
  ventaSeleccionada: any = null;
  detallesVentaSeleccionada: any[] = [];
  
  formVenta!: FormGroup;
  formDetalleVenta!: FormGroup;
  
  private dataTable: any = null;
  private isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private ventaService: VentaService,
    private detalleVentaService: DetalleVentaService,
    private clienteService: ClienteService,
    private usuarioService: UsuarioService,
    private metodoPagoService: MetodoPagoService,
    private productoService: ProductoService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    this.initForms();
  }

  ngOnInit() {
    this.cargarCatalogos();
    this.list();
  }

  ngAfterViewInit() {
  }

  ngOnDestroy() {
    this.destroyDataTable();
  }

  initForms() {
    this.formVenta = this.fb.group({
      id: [0],
      clienteId: [null, Validators.required],
      usuarioId: [null, Validators.required],
      metodoPagoId: [null, Validators.required],
      fecha: ['', Validators.required],
      total: [0],
      estado: [true]
    });

    this.formDetalleVenta = this.fb.group({
      productoId: [null, Validators.required],
      cantidad: [1, [Validators.required, Validators.min(1)]],
      precioUnitario: [0]
    });
  }

  cargarCatalogos() {
    this.clienteService.getAll().subscribe({
      next: (clientes) => {
        this.listCliente = clientes.filter((c: any) => c.estado);
      },
      error: (err) => console.error('Error al cargar clientes:', err)
    });

    this.usuarioService.getUsuario().subscribe({
      next: (usuarios) => {
        this.listUsuario = usuarios.filter((u: any) => u.estado);
      },
      error: (err) => console.error('Error al cargar usuarios:', err)
    });

    this.metodoPagoService.getAll().subscribe({
      next: (metodos) => {
        this.listMetodoPago = metodos.filter((m: any) => m.estado);
      },
      error: (err) => console.error('Error al cargar métodos de pago:', err)
    });

    this.productoService.getAll().subscribe({
      next: (productos) => {
        this.listProducto = productos.filter((p: any) => p.estado && p.cantidad > 0);
      },
      error: (err) => console.error('Error al cargar productos:', err)
    });
  }

  onProductoChange() {
    const productoId = this.formDetalleVenta.get('productoId')?.value;
    if (productoId) {
      const producto = this.listProducto.find(p => p.id === parseInt(productoId));
      if (producto) {
        this.formDetalleVenta.patchValue({
          precioUnitario: producto.precio
        });
      }
    }
  }

  agregarDetalle() {
    if (this.formDetalleVenta.valid) {
      const productoId = this.formDetalleVenta.get('productoId')?.value;
      const cantidad = this.formDetalleVenta.get('cantidad')?.value;
      const precioUnitario = this.formDetalleVenta.get('precioUnitario')?.value;

      const producto = this.listProducto.find(p => p.id === parseInt(productoId));
      
      if (producto && cantidad <= producto.cantidad) {
        const subtotal = cantidad * precioUnitario;

        this.detallesVenta.push({
          producto: producto,
          cantidad: cantidad,
          precioUnitario: precioUnitario,
          subtotal: subtotal
        });

        this.calcularTotal();
        this.formDetalleVenta.reset({ cantidad: 1, precioUnitario: 0 });
      } else {
        alert('Cantidad no disponible en stock');
      }
    } else {
      alert('Por favor complete los datos del detalle');
    }
  }

  eliminarDetalle(index: number) {
    this.detallesVenta.splice(index, 1);
    this.calcularTotal();
  }

  calcularTotal() {
    const total = this.detallesVenta.reduce((sum, item) => sum + item.subtotal, 0);
    this.formVenta.patchValue({ total: total });
  }

  private formToBackendFormat(): any {
    const formValue = this.formVenta.value;
    
    let fechaFormateada = '';
    if (formValue.fecha) {
      const fecha = new Date(formValue.fecha);
      
      const year = fecha.getFullYear();
      const month = String(fecha.getMonth() + 1).padStart(2, '0');
      const day = String(fecha.getDate()).padStart(2, '0');
      const hours = String(fecha.getHours()).padStart(2, '0');
      const minutes = String(fecha.getMinutes()).padStart(2, '0');
      const seconds = String(fecha.getSeconds()).padStart(2, '0');
      
      fechaFormateada = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.000`;
    }
    
    return {
      id: formValue.id || 0,
      cliente: { id: parseInt(formValue.clienteId) },
      usuario: { id: parseInt(formValue.usuarioId) },
      metodoPago: { id: parseInt(formValue.metodoPagoId) },
      fecha: fechaFormateada,
      total: parseFloat(formValue.total),
      estado: formValue.estado
    };
  }

  destroyDataTable() {
    if (!this.isBrowser) return;

    try {
      if (this.dataTable) {
        this.dataTable.destroy();
        this.dataTable = null;
      } else if ($.fn.DataTable && $.fn.DataTable.isDataTable('#ventaTable')) {
        $('#ventaTable').DataTable().destroy();
      }
    } catch (error) {
      console.warn('Error al destruir DataTable:', error);
    }
  }

  initDataTable() {
    if (!this.isBrowser) return;

    const tableSelector = '#ventaTable';

    if ($.fn.DataTable.isDataTable(tableSelector)) {
      this.dataTable.clear();
      this.dataTable.rows.add(this.listVenta);
      this.dataTable.draw();
      return;
    }

    this.dataTable = $(tableSelector).DataTable({
      data: this.listVenta,
      columns: [
        { data: 'id', title: 'ID' },
        { data: 'cliente', title: 'CLIENTE' },
        { data: 'usuario', title: 'USUARIO' },
        { data: 'metodoPago', title: 'MÉTODO PAGO' },
        { 
          data: 'fecha', 
          title: 'FECHA',
          render: (data: any) => {
            if (data) {
              const fecha = new Date(data);
              return fecha.toLocaleDateString('es-PE') + ' ' + fecha.toLocaleTimeString('es-PE');
            }
            return '';
          }
        },
        { 
          data: 'total', 
          title: 'TOTAL',
          render: (data: any) => `S/. ${parseFloat(data).toFixed(2)}`
        },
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
            <button class="btn btn-sm btn-info btn-ver" data-id="${row.id}" title="Ver detalles">
              <i class="fas fa-eye"></i>
            </button>
          `
        }
      ],
      responsive: true,
      language: {
        url: '//cdn.datatables.net/plug-ins/1.13.7/i18n/es-ES.json'
      },
      pageLength: 10,
      order: [[0, 'desc']],
      initComplete: () => {
        const table = $('#ventaTable');
        table.on('click', '.btn-ver', (event: any) => {
          const id = $(event.currentTarget).data('id');
          const venta = this.listVenta.find(v => v.id === id);
          if (venta) {
            this.verDetalles(venta);
          }
        });
      }
    });
  }

  recargarTabla() {
    this.ventaService.getAll().subscribe({
      next: (resp) => {
        if (resp) {
          this.listVenta = resp;
          this.cdr.detectChanges();

          if (this.dataTable) {
            this.dataTable.clear();
            this.dataTable.rows.add(this.listVenta);
            this.dataTable.draw();
          } else {
            setTimeout(() => this.initDataTable(), 300);
          }
        }
      },
      error: (err) => {
        console.error('Error al recargar ventas:', err);
        alert('Error al recargar ventas');
      }
    });
  }

  list() {
    this.ventaService.getAll().subscribe({
      next: (resp) => {
        if (resp) {
          this.listVenta = resp;
          this.cdr.detectChanges();

          if (!this.dataTable && this.isBrowser) {
            setTimeout(() => this.initDataTable(), 300);
          }
        }
      },
      error: (err) => {
        console.error('Error al obtener ventas:', err);
        alert('Error al cargar ventas');
      }
    });
  }

  newVenta() {
    this.formVenta.reset({
      id: 0,
      estado: true,
      total: 0,
      fecha: new Date().toISOString().slice(0, 16)
    });
    this.detallesVenta = [];
  }

  save() {
    if (this.formVenta.valid && this.detallesVenta.length > 0) {
      console.log('💾 Iniciando guardado de venta...');
      
      const ventaData = this.formToBackendFormat();
      console.log('📤 Datos enviados al backend:', JSON.stringify(ventaData, null, 2));
      
      this.ventaService.save(ventaData).subscribe({
        next: (ventaGuardada) => {
          console.log('✅ Venta guardada:', ventaGuardada);
          
          const ventaId = ventaGuardada.id || ventaGuardada;
          console.log('🔑 ID de venta:', ventaId);
          
          const detallesObservables = this.detallesVenta.map(detalle => {
            const detalleData = {
              id: 0,
              venta: { id: ventaId },
              producto: { id: detalle.producto.id },
              cantidad: detalle.cantidad,
              precioUnitario: detalle.precioUnitario,
              subtotal: detalle.subtotal,
              estado: true
            };
            console.log(detalleData);
            
            return this.detalleVentaService.save(detalleData);
          });
          
          forkJoin(detallesObservables).subscribe({
            next: (resultados) => {
              console.log('✅ Detalles guardados:', resultados);
              alert('✅ Venta registrada exitosamente');
              this.closeModal();
              this.recargarTabla();
            },
            error: (err) => {
              console.error('❌ Error al guardar detalles:', err);
              alert('⚠️ Venta guardada pero error al guardar detalles: ' + err.message);
              this.closeModal();
              this.recargarTabla();
            }
          });

        },
        error: (err) => {
          console.error('❌ Error completo:', err);
          console.error('📋 Status:', err.status);
          console.error('📋 Mensaje:', err.error);
          
          let mensaje = 'Error al guardar la venta';
          if (err.status === 403) {
            mensaje = 'Error de permisos. Verifica la configuración de seguridad.';
          } else if (err.error?.message) {
            mensaje = err.error.message;
          } else if (err.message) {
            mensaje = err.message;
          }
          
          alert('❌ ' + mensaje);
        }
      });
    } else {
      if (!this.formVenta.valid) {
        alert('⚠️ Complete todos los campos requeridos');
        Object.keys(this.formVenta.controls).forEach(key => {
          const control = this.formVenta.get(key);
          if (control?.invalid) {
            console.log(`Campo inválido: ${key}`, control.errors);
          }
        });
      } else {
        alert('⚠️ Debe agregar al menos un producto');
      }
    }
  }

  verDetalles(item: any) {
    this.ventaSeleccionada = item;
    
    this.detalleVentaService.getByVentaIdAlternativo(item.id).subscribe({
      next: (detalles) => {
        this.detallesVentaSeleccionada = detalles;
        this.openDetalleModal();
      },
      error: (err) => {
        console.error('Error al cargar detalles:', err);
        alert('Error al cargar los detalles de la venta');
      }
    });
  }

  openDetalleModal() {
    if (!this.isBrowser) return;
    const modalElement = document.getElementById('detalleModal');
    if (modalElement) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    }
  }

  getTotalProductos(): number {
    return this.detallesVentaSeleccionada.reduce((sum, d) => sum + d.cantidad, 0);
  }

  imprimirDetalle() {
    window.print();
  }

  closeModal() {
    if (!this.isBrowser) return;
    const modalElement = document.getElementById('ventaModal');
    if (modalElement) {
      const modal = bootstrap.Modal.getInstance(modalElement);
      if (modal) modal.hide();
    }
  }

  getTotalVentas(): number {
    return this.listVenta.reduce((sum, v) => sum + v.total, 0);
  }

  getVentasHoy(): number {
    const hoy = new Date().toDateString();
    return this.listVenta.filter(v => {
      const fechaVenta = new Date(v.fecha).toDateString();
      return fechaVenta === hoy;
    }).length;
  }
}