export class VentaModel {
    id: number;
    cliente: { id: number };
    usuario: { id: number };
    metodoPago: { id: number };
    fecha: string;
    total: number;
    estado: boolean;

    constructor() {
        this.id = 0;
        this.cliente = { id: 0 };
        this.usuario = { id: 0 };
        this.metodoPago = { id: 0 };
        this.fecha = '';
        this.total = 0;
        this.estado = true;
    }
}

export class VentaDto {
    id: number;
    cliente: string;
    usuario: string;
    metodoPago: string;
    fecha: string;
    total: number;
    estado: boolean;

    constructor() {
        this.id = 0;
        this.cliente = '';
        this.usuario = '';
        this.metodoPago = '';
        this.fecha = '';
        this.total = 0;
        this.estado = true;
    }
}