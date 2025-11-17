import { Component, OnInit, AfterViewInit, OnDestroy, Inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProductoService } from '../../service/producto/producto.service';
import { MaterialService } from '../../service/material/material.service';
import { TipoProductoService } from '../../service/tipo_producto/tipo-producto.service';
import * as XLSX from 'xlsx-js-style';
declare var $: any;
declare var bootstrap: any;

@Component({
  selector: 'app-producto',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './producto.component.html',
  styleUrls: ['./producto.component.css']
})  
export class ProductoComponent implements OnInit, AfterViewInit, OnDestroy {
  
  listProducto: any[] = [];
  listTipoProducto: any[] = [];
  listMaterial: any[] = [];
  formProducto!: FormGroup;
  isUpdate: boolean = false;
  private dataTable: any = null;
  private isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private productoservice: ProductoService,
    private tipoProductoService: TipoProductoService,
    private materialService: MaterialService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    this.initForm();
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

  initForm() {
    this.formProducto = this.fb.group({
      id: [0],
      nombre: ['', Validators.required],
      tipoProductoId: [null, Validators.required],
      materialId: [null, Validators.required],
      cantidad: [0, [Validators.required, Validators.min(0)]],
      precio: [0, [Validators.required, Validators.min(0)]],
      medidas: [''],
      descripcion: [''],
      estado: [true]
    });
  }

  cargarCatalogos() {
    this.tipoProductoService.getAll().subscribe({
      next: (tipos) => {
        this.listTipoProducto = tipos.filter((t: any) => t.estado);
        console.log('Tipos de producto cargados:', this.listTipoProducto.length);
      },
      error: (err) => {
        console.error('Error al cargar tipos de producto:', err);
      }
    });

    this.materialService.getAll().subscribe({
      next: (materiales) => {
        this.listMaterial = materiales.filter((m: any) => m.estado);
        console.log('Materiales cargados:', this.listMaterial.length);
      },
      error: (err) => {
        console.error('Error al cargar materiales:', err);
      }
    });
  }

  private formToBackendFormat(): any {
    const formValue = this.formProducto.value;
    
    return {
      id: formValue.id || 0,
      nombre: formValue.nombre,
      tipoProducto: { id: formValue.tipoProductoId },
      material: { id: formValue.materialId },
      cantidad: formValue.cantidad,
      precio: formValue.precio,
      medidas: formValue.medidas,
      descripcion: formValue.descripcion,
      estado: formValue.estado
    };
  }

  destroyDataTable() {
    if (!this.isBrowser) return;

    try {
      console.log('Destruyendo DataTable...');
      
      if (this.dataTable) {
        this.dataTable.destroy();
        this.dataTable = null;
        console.log('DataTable destruido correctamente');
      } else if ($.fn.DataTable && $.fn.DataTable.isDataTable('#productosTable')) {
        $('#productosTable').DataTable().destroy();
        console.log('DataTable destruido via jQuery');
      }

    } catch (error) {
      console.warn('Error al destruir DataTable:', error);
    }
  }

  initDataTable() {
    if (!this.isBrowser) return;

    const tableSelector = '#productosTable';

    if ($.fn.DataTable.isDataTable(tableSelector)) {
      console.log('DataTable existe, actualizando datos...');
      this.dataTable.clear();
      this.dataTable.rows.add(this.listProducto);
      this.dataTable.draw();
      return;
    }

    console.log('Inicializando DataTable por primera vez con', this.listProducto.length, 'productos');
    
    this.dataTable = $(tableSelector).DataTable({
      data: this.listProducto,
      columns: [
        { data: 'id', title: 'ID' },
        { data: 'nombre', title: 'NOMBRE' },
        { data: 'tipoProducto', title: 'TIPO' },
        { data: 'material', title: 'MATERIAL' },
        { 
          data: 'cantidad', 
          title: 'CANTIDAD',
          className: 'text-center'
        },
        { 
          data: 'precio', 
          title: 'PRECIO',
          render: (data: any) => `S/. ${data}`
        },
        { data: 'medidas', title: 'MEDIDAS' },
        { data: 'descripcion', title: 'DESCRIPCIÓN' },
        { 
          data: 'estado', 
          title: 'ESTADO',
          className: 'text-center',
          render: (data: any) => data ? 
            '<span class="badge bg-success">Activo</span>' : 
            '<span class="badge bg-danger">Inactivo</span>'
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
        const table = $('#productosTable');

        table.on('click', '.btn-ver', (event: any) => {
          const id = $(event.currentTarget).data('id');
          const producto = this.listProducto.find(p => p.id === id);
          if (producto) {
            this.verDetalles(producto);
          }
        });

        table.on('click', '.btn-editar', (event: any) => {
          const id = $(event.currentTarget).data('id');
          const producto = this.listProducto.find(p => p.id === id);
          if (producto) {
            this.selectItem(producto);
            const modal = new bootstrap.Modal(document.getElementById('productoModal'));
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
    
    this.productoservice.getAll().subscribe({
      next: (resp) => {
        if (resp) {
          this.listProducto = resp;
          console.log('Datos actualizados:', this.listProducto.length, 'productos');
          
          this.cdr.detectChanges();

          if (this.dataTable) {
            console.log('Actualizando DataTable existente');
            this.dataTable.clear();
            this.dataTable.rows.add(this.listProducto);
            this.dataTable.draw();
          } else {
            console.log('Inicializando nuevo DataTable');
            setTimeout(() => this.initDataTable(), 300);
          }
        }
      },
      error: (err) => {
        console.error('Error al recargar productos:', err);
        alert('Error al recargar productos');
      }
    });
  }

  list() {
    console.log('Cargando lista inicial de productos...');
    
    this.productoservice.getAll().subscribe({
      next: (resp) => {
        if (resp) {
          this.listProducto = resp;
          console.log('Productos cargados:', this.listProducto.length);
          
          this.cdr.detectChanges();

          if (!this.dataTable && this.isBrowser) {
            setTimeout(() => {
              this.initDataTable();
            }, 300);
          } else if (this.dataTable) {
            this.dataTable.clear();
            this.dataTable.rows.add(this.listProducto);
            this.dataTable.draw();
          }
        }
      },
      error: (err) => {
        console.error('Error al obtener productos:', err);
        alert('Error al cargar productos');
      }
    });
  }

  newRol() {
    this.isUpdate = false;
    this.formProducto.reset({
      id: 0,
      estado: true,
      cantidad: 0,
      precio: 0,
      tipoProductoId: null,
      materialId: null
    });
  }

  selectItem(item: any) {
    this.isUpdate = true;
    
    const tipoProducto = this.listTipoProducto.find(t => t.nombre === item.tipoProducto);
    const material = this.listMaterial.find(m => m.nombre === item.material);
    
    this.formProducto.patchValue({
      id: item.id,
      nombre: item.nombre,
      tipoProductoId: tipoProducto?.id,
      materialId: material?.id,
      cantidad: item.cantidad,
      precio: item.precio,
      medidas: item.medidas,
      descripcion: item.descripcion,
      estado: item.estado
    });
  }

  save() {
    if (this.formProducto.valid) {
      console.log('Guardando producto...');
      
      const productoData = this.formToBackendFormat();
      
      this.productoservice.save(productoData).subscribe({
        next: (resp) => {
          console.log('Producto guardado exitosamente');
          this.closeModal();
          alert('Producto guardado exitosamente');
          
          setTimeout(() => {
            this.recargarTabla();
          }, 400);
        },
        error: (err) => {
          console.error('Error al guardar:', err);
          alert('Error al guardar el producto');
        }
      });
    } else {
      alert('Por favor complete todos los campos requeridos');
      this.markFormGroupTouched(this.formProducto);
    }
  }

  update() {
    if (this.formProducto.valid) {
      console.log('Actualizando producto...');
      
      const productoData = this.formToBackendFormat();
      
      this.productoservice.update(productoData).subscribe({
        next: (resp) => {
          console.log('Producto actualizado exitosamente');
          this.closeModal();
          alert('Producto actualizado exitosamente');
          
          setTimeout(() => {
            this.recargarTabla();
          }, 400);
        },
        error: (err) => {
          console.error('Error al actualizar:', err);
          alert('Error al actualizar el producto');
        }
      });
    } else {
      alert('Por favor complete todos los campos requeridos');
      this.markFormGroupTouched(this.formProducto);
    }
  }

  delete(id: number) {
    if (confirm('¿Está seguro de eliminar este producto?')) {
      this.productoservice.delete(id).subscribe({
        next: (resp) => {
          console.log('Producto eliminado');
          alert('Producto eliminado exitosamente');
          
          setTimeout(() => {
            this.recargarTabla();
          }, 200);
        },
        error: (err) => {
          console.error('Error al eliminar:', err);
          alert('Error al eliminar el producto');
        }
      });
    }
  }

  verDetalles(item: any) {
    const detalles = `
      Detalles del Producto
      =====================
      ID: ${item.id}
      Nombre: ${item.nombre}
      Tipo: ${item.tipoProducto}
      Material: ${item.material}
      Cantidad: ${item.cantidad}
      Precio: S/. ${item.precio}
      Medidas: ${item.medidas || 'No especificadas'}
      Descripción: ${item.descripcion || 'Sin descripción'}
      Estado: ${item.estado ? 'Activo' : 'Inactivo'}
          `;
    alert(detalles);
  }

  exportarExcel() {
  try {
    console.log('Iniciando exportación a Excel con formato...');

    // Crear un nuevo workbook
    const wb = XLSX.utils.book_new();

    // Preparar datos
    const datosProductos = this.listProducto.map((producto, index) => [
      index + 1,
      producto.id,
      producto.nombre,
      producto.tipoProducto,
      producto.material,
      producto.cantidad,
      parseFloat(producto.precio).toFixed(2),
      producto.medidas || 'N/A',
      producto.descripcion || 'Sin descripción',
      producto.estado ? 'Activo' : 'Inactivo'
    ]);

    // Crear array de datos completo
    const datos: any[][] = [
      // TÍTULO
      ['REPORTE DE PRODUCTOS', '', '', '', '', '', '', '', '', ''],
      [`Generado: ${new Date().toLocaleString('es-PE')}`, '', '', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', '', '', ''],
      
      // ESTADÍSTICAS
      ['ESTADÍSTICAS GENERALES', '', '', '', '', '', '', '', '', ''],
      ['Total de Productos:', this.listProducto.length, '', '', '', '', '', '', '', ''],
      ['Productos Activos:', this.getProductosActivos(), '', '', '', '', '', '', '', ''],
      ['Productos Inactivos:', this.getProductosInactivos(), '', '', '', '', '', '', '', ''],
      ['Stock Bajo (<10):', this.getStockBajo(), '', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', '', '', ''],
      
      // ENCABEZADOS
      ['N°', 'ID', 'Nombre', 'Tipo', 'Material', 'Cant.', 'Precio (S/.)', 'Medidas', 'Descripción', 'Estado'],
      
      // DATOS
      ...datosProductos
    ];

    // Crear worksheet
    const ws = XLSX.utils.aoa_to_sheet(datos);

    // Configurar anchos de columnas
    ws['!cols'] = [
      { wch: 5 },   // N°
      { wch: 8 },   // ID
      { wch: 25 },  // Nombre
      { wch: 18 },  // Tipo
      { wch: 18 },  // Material
      { wch: 8 },   // Cantidad
      { wch: 13 },  // Precio
      { wch: 18 },  // Medidas
      { wch: 35 },  // Descripción
      { wch: 10 }   // Estado
    ];

    // ESTILOS

    // Estilo del TÍTULO (Fila 0)
    const tituloStyle = {
      font: { bold: true, sz: 18, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: "4e73df" } },
      alignment: { horizontal: "center", vertical: "center" },
      border: {
        top: { style: "thin", color: { rgb: "000000" } },
        bottom: { style: "thin", color: { rgb: "000000" } },
        left: { style: "thin", color: { rgb: "000000" } },
        right: { style: "thin", color: { rgb: "000000" } }
      }
    };

    // Aplicar estilo al título (merge A1:J1)
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 9 } }, // Título
      { s: { r: 1, c: 0 }, e: { r: 1, c: 9 } }, // Fecha
      { s: { r: 3, c: 0 }, e: { r: 3, c: 9 } }  // Estadísticas título
    ];

    ws['A1'].s = tituloStyle;

    // Estilo de la fecha (Fila 1)
    ws['A2'].s = {
      font: { italic: true, sz: 10, color: { rgb: "666666" } },
      alignment: { horizontal: "center" }
    };

    // Estilo de ESTADÍSTICAS (Fila 3)
    ws['A4'].s = {
      font: { bold: true, sz: 14, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: "858796" } },
      alignment: { horizontal: "center", vertical: "center" }
    };

    // Estilo de las estadísticas (Filas 4-7)
    const estadisticasStyle = {
      font: { bold: true, sz: 11 },
      fill: { fgColor: { rgb: "f8f9fc" } },
      alignment: { horizontal: "left", vertical: "center" },
      border: {
        bottom: { style: "thin", color: { rgb: "e3e6f0" } }
      }
    };

    ['A5', 'A6', 'A7', 'A8'].forEach(cell => {
      if (ws[cell]) ws[cell].s = estadisticasStyle;
    });

    ['B5', 'B6', 'B7', 'B8'].forEach(cell => {
      if (ws[cell]) {
        ws[cell].s = {
          font: { bold: true, sz: 11, color: { rgb: "4e73df" } },
          fill: { fgColor: { rgb: "f8f9fc" } },
          alignment: { horizontal: "left", vertical: "center" },
          border: {
            bottom: { style: "thin", color: { rgb: "e3e6f0" } }
          }
        };
      }
    });

    // Estilo de ENCABEZADOS de tabla (Fila 9)
    const headerStyle = {
      font: { bold: true, sz: 11, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: "5a5c69" } },
      alignment: { horizontal: "center", vertical: "center" },
      border: {
        top: { style: "medium", color: { rgb: "000000" } },
        bottom: { style: "medium", color: { rgb: "000000" } },
        left: { style: "thin", color: { rgb: "000000" } },
        right: { style: "thin", color: { rgb: "000000" } }
      }
    };

    ['A10', 'B10', 'C10', 'D10', 'E10', 'F10', 'G10', 'H10', 'I10', 'J10'].forEach(cell => {
      if (ws[cell]) ws[cell].s = headerStyle;
    });

    // Estilo de las FILAS DE DATOS (a partir de la fila 10)
    const dataCellStyle = {
      font: { sz: 10 },
      alignment: { horizontal: "left", vertical: "center", wrapText: true },
      border: {
        top: { style: "thin", color: { rgb: "e3e6f0" } },
        bottom: { style: "thin", color: { rgb: "e3e6f0" } },
        left: { style: "thin", color: { rgb: "e3e6f0" } },
        right: { style: "thin", color: { rgb: "e3e6f0" } }
      }
    };

    // Aplicar estilos a todas las celdas de datos
    for (let row = 10; row < datos.length; row++) {
      for (let col = 0; col < 10; col++) {
        const cellRef = XLSX.utils.encode_cell({ r: row, c: col });
        if (!ws[cellRef]) continue;

        // Estilo base
        ws[cellRef].s = { ...dataCellStyle };

        // Alineación especial para números
        if (col === 0 || col === 1 || col === 5 || col === 6) {
          ws[cellRef].s.alignment = { horizontal: "center", vertical: "center" };
        }

        // Color para el estado
        if (col === 9) {
          const valor = ws[cellRef].v;
          if (valor === 'Activo') {
            ws[cellRef].s.fill = { fgColor: { rgb: "d1fae5" } };
            ws[cellRef].s.font = { bold: true, color: { rgb: "065f46" } };
          } else {
            ws[cellRef].s.fill = { fgColor: { rgb: "fee2e2" } };
            ws[cellRef].s.font = { bold: true, color: { rgb: "991b1b" } };
          }
          ws[cellRef].s.alignment = { horizontal: "center", vertical: "center" };
        }

        // Alternar colores de filas
        if (row % 2 === 0) {
          ws[cellRef].s.fill = { fgColor: { rgb: "f8f9fa" } };
        }
      }
    }

    // Agregar worksheet al workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Productos');

    // Generar nombre del archivo
    const fecha = new Date();
    const nombreArchivo = `Productos_${fecha.getFullYear()}${String(fecha.getMonth() + 1).padStart(2, '0')}${String(fecha.getDate()).padStart(2, '0')}_${String(fecha.getHours()).padStart(2, '0')}${String(fecha.getMinutes()).padStart(2, '0')}.xlsx`;

    // Escribir el archivo
    XLSX.writeFile(wb, nombreArchivo);

    console.log('✅ Excel exportado correctamente');
    alert('✅ Excel exportado exitosamente con formato profesional');

  } catch (error) {
    console.error('❌ Error al exportar:', error);
    alert('❌ Error al exportar a Excel: ' + error);
  }
}

  closeModal() {
    if (!this.isBrowser) return;

    const modalElement = document.getElementById('productoModal');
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

  getProductosActivos(): number {
    return this.listProducto.filter(p => p.estado === true).length;
  }

  getProductosInactivos(): number {
    return this.listProducto.filter(p => p.estado === false).length;
  }

  getStockBajo(): number {
    return this.listProducto.filter(p => p.cantidad < 10).length;
  }
}