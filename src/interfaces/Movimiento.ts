// Tipos de movimiento
export type TipoMovimiento = 'INGRESO' | 'EGRESO' | 'AJUSTE';

// Interfaz para Movimiento de Stock
export interface MovimientoStock {
  id: number;
  tipo: TipoMovimiento;
  lote: number; // ID del lote
  lote_detalle?: {
    id: number;
    lote_fabricante: string;
    producto_nombre?: string;
    fecha_vencimiento: string;
  };
  cantidad: number;
  stock_anterior: number;
  stock_nuevo: number;
  motivo?: string;
  documento_ref?: string;
  usuario?: string;
  aplicado_en: string; // ISO datetime
}

// Alias para compatibilidad
export type Movimiento = MovimientoStock;

// Filtros para consultar movimientos
export interface MovimientoFilters {
  tipo?: TipoMovimiento;
  lote?: number;
  lote__producto?: number;
  ordering?: string;
}
