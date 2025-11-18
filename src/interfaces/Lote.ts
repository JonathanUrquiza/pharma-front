// Interfaz para Lote (nombres reales del backend)
export interface Lote {
  id: number;
  producto: number; // ID del producto
  producto_detalle?: {
    id: number;
    nombre: string;
    gtin?: string;
  };
  numero_lote: string; // Nombre real del campo en el backend
  fecha_venc: string; // Nombre real del campo en el backend (ISO date string)
  stock: number; // Nombre real del campo en el backend
}

// Para crear/actualizar lote
export interface LoteInput {
  producto: number;
  numero_lote: string;
  fecha_venc: string;
  stock: number;
}

// Para movimientos de stock en lote (ingreso/egreso)
export interface MovimientoStock {
  cantidad: number;
  motivo: string;
  documento_ref?: string;
}

// Para movimientos de stock en lote
export interface MovimientoLoteInput {
  cantidad: number;
  motivo?: string;
  nuevo_stock?: number; // Solo para ajuste
}
