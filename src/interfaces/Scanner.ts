// Datos para ingreso mediante escaneo
export interface IngresoScan {
  gtin: string;
  lote: string; // Número de lote
  fecha_venc: string; // "YYYY-MM-DD"
  cantidad?: number; // Default: 1
  motivo?: string;
  documento_ref?: string;
}

// Lote básico para respuestas de escaneo
export interface LoteBasico {
  id: number;
  numero_lote: string;
  fecha_venc: string;
  stock: number;
}

// Respuesta del ingreso por escaneo
export interface IngresoScanResponse {
  ok: boolean;
  producto: {
    id: number;
    gtin: string;
    nombre: string;
    laboratorio: string;
    estado: string;
    lotes: LoteBasico[];
  };
  lote: {
    id: number;
    numero_lote: string;
    fecha_venc: string;
    stock: number;
    producto: number;
  };
}

// Respuesta del endpoint de escaneo
export interface ScanResponse {
  id: number;
  gtin: string;
  nombre: string;
  laboratorio: string;
  estado: string;
  lotes: LoteBasico[];
}

