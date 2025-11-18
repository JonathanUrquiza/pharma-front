// Datos para egreso FEFO (First-Expire, First-Out)
export interface EgresoFEFO {
  cantidad: number;
  motivo: string;
  documento_ref?: string;
}

// Respuesta del egreso FEFO
export interface EgresoFEFOResponse {
  ok: boolean;
  producto: {
    id: number;
    gtin: string;
    nombre: string;
  };
  lote_usado: {
    id: number;
    numero_lote: string;
    fecha_venc: string;
    stock_actual: number;
  };
}

