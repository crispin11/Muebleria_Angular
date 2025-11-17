export class DetalleVentaModel {
    id: number;
    venta: { id: number };
    producto: { id: number };
    cantidad: number;
    precioUnitario: number;
    subtotal: number;
    estado: boolean;

    constructor() {
        this.id = 0;
        this.venta = { id: 0 };
        this.producto = { id: 0 };
        this.cantidad = 0;
        this.precioUnitario = 0;
        this.subtotal = 0;
        this.estado = true;
    }
}

export class DetalleVentaDto {
    id: number;
    venta: string;
    producto: string;
    cantidad: number;
    precioUnitario: number;
    subtotal: number;
    estado: boolean;

    constructor() {
        this.id = 0;
        this.venta = '';
        this.producto = '';
        this.cantidad = 0;
        this.precioUnitario = 0;
        this.subtotal = 0;
        this.estado = true;
    }
}