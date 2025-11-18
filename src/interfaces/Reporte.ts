import { Lote } from './Lote';

// Reporte de lotes por vencer
export interface LotePorVencer extends Lote {
  dias_para_vencer?: number;
  dias_restantes?: number; // Alias para dias_para_vencer
  producto_nombre?: string;
  producto_detalle?: {
    nombre: string;
    gtin: string;
  };
}

// Respuesta completa del endpoint de reportes
export interface ReportePorVencerResponse {
  hoy: string;
  dias: number;
  items: LotePorVencer[];
}

// Parámetros para reporte por vencer
export interface ReportePorVencerParams {
  dias?: number; // Default: 60
}

// Resultado de scan
export interface ScanResult {
  encontrado: boolean;
  producto?: {
    id: number;
    nombre: string;
    codigo_barras: string;
    stock_total: number;
  };
  lotes?: Array<{
    id: number;
    lote_fabricante: string;
    fecha_vencimiento: string;
    stock_actual: number;
  }>;
  mensaje?: string;
}
