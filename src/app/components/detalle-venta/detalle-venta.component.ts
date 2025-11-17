import { Component, OnInit, AfterViewInit, OnDestroy, Inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DetalleVentaService } from '../../service/detalle-venta/detalle-venta.service';

declare var $: any;

@Component({
  selector: 'app-detalle-venta',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './detalle-venta.component.html',
  styleUrls: ['./detalle-venta.component.css']
})  
export class DetalleVentaComponent implements OnInit, AfterViewInit, OnDestroy {
  
  listDetalleVenta: any[] = [];
  private dataTable: any = null;
  private isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private detalleVentaService: DetalleVentaService,
    private cdr: ChangeDetectorRef
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit() {
    this.list();
  }

  ngAfterViewInit() {
  }

  ngOnDestroy() {
    this.destroyDataTable();
  }

  destroyDataTable() {
    if (!this.isBrowser) return;

    try {
      if (this.dataTable) {
        this.dataTable.destroy();
        this.dataTable = null;
      } else if ($.fn.DataTable && $.fn.DataTable.isDataTable('#detalleVentaTable')) {
        $('#detalleVentaTable').DataTable().destroy();
      }
    } catch (error) {
      console.warn('Error al destruir DataTable:', error);
    }
  }

  initDataTable() {
    if (!this.isBrowser) return;

    const tableSelector = '#detalleVentaTable';

    if ($.fn.DataTable.isDataTable(tableSelector)) {
      this.dataTable.clear();
      this.dataTable.rows.add(this.listDetalleVenta);
      this.dataTable.draw();
      return;
    }

    this.dataTable = $(tableSelector).DataTable({
      data: this.listDetalleVenta,
      columns: [
        { data: 'id', title: 'ID' },
        { data: 'venta', title: 'VENTA' },
        { data: 'producto', title: 'PRODUCTO' },
        { 
          data: 'cantidad', 
          title: 'CANTIDAD',
          className: 'text-center'
        },
        { 
          data: 'precioUnitario', 
          title: 'PRECIO UNIT.',
          render: (data: any) => `S/. ${parseFloat(data).toFixed(2)}`
        },
        { 
          data: 'subtotal', 
          title: 'SUBTOTAL',
          render: (data: any) => `<strong>S/. ${parseFloat(data).toFixed(2)}</strong>`
        },
        { 
          data: 'estado', 
          title: 'ESTADO',
          className: 'text-center',
          render: (data: any) => data ? 
            '<span class="badge bg-success"><i class="fas fa-check-circle me-1"></i>Activo</span>' : 
            '<span class="badge bg-danger"><i class="fas fa-times-circle me-1"></i>Inactivo</span>'
        }
      ],
      responsive: true,
      language: {
        url: '//cdn.datatables.net/plug-ins/1.13.7/i18n/es-ES.json'
      },
      pageLength: 10,
      order: [[0, 'desc']],
      footerCallback: function(row: any, data: any, start: any, end: any, display: any) {
        const api = this.api();
        
        // Calcular el total de la página actual
        const pageTotal = api
          .column(5, { page: 'current' })
          .data()
          .reduce((a: number, b: any) => a + parseFloat(b), 0);

        // Calcular el total de todas las páginas
        const total = api
          .column(5)
          .data()
          .reduce((a: number, b: any) => a + parseFloat(b), 0);

        // Actualizar el footer
        $(api.column(5).footer()).html(
          `<strong>Página: S/. ${pageTotal.toFixed(2)}<br>Total: S/. ${total.toFixed(2)}</strong>`
        );
      }
    });
  }

  list() {
    this.detalleVentaService.getAll().subscribe({
      next: (resp) => {
        if (resp) {
          this.listDetalleVenta = resp;
          console.log('Detalles de venta cargados:', this.listDetalleVenta.length);
          
          this.cdr.detectChanges();

          if (!this.dataTable && this.isBrowser) {
            setTimeout(() => this.initDataTable(), 300);
          } else if (this.dataTable) {
            this.dataTable.clear();
            this.dataTable.rows.add(this.listDetalleVenta);
            this.dataTable.draw();
          }
        }
      },
      error: (err) => {
        console.error('Error al obtener detalles de venta:', err);
        alert('Error al cargar detalles de venta');
      }
    });
  }

  getTotalVendido(): number {
    return this.listDetalleVenta.reduce((sum, item) => sum + item.subtotal, 0);
  }

  getProductosVendidos(): number {
    return this.listDetalleVenta.reduce((sum, item) => sum + item.cantidad, 0);
  }

  getDetallesActivos(): number {
    return this.listDetalleVenta.filter(d => d.estado === true).length;
  }
}