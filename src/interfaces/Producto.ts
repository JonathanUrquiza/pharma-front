import { Lote } from './Lote';

// Interfaz para Producto (nombres reales del backend)
export interface Producto {
  id: number;
  gtin: string; // Código de barras (campo real del backend)
  nombre: string;
  laboratorio: string;
  estado: string; // activo, inactivo, etc.
  creado_en?: string;
  actualizado_en?: string;
  lotes?: Lote[]; // Lotes asociados al producto (cuando se obtiene detalle)
}

// Para crear/actualizar producto
export interface ProductoInput {
  gtin: string; // Código de barras (obligatorio, único)
  nombre: string;
  laboratorio: string;
  estado: string;
}

// Para egreso FEFO
export interface EgresoFefoInput {
  cantidad: number;
  motivo?: string;
}

// Para ingreso por scan
export interface IngresoScanInput {
  codigo_barras: string;
  fecha_vencimiento?: string;
  cantidad?: number;
  lote_fabricante?: string;
}
