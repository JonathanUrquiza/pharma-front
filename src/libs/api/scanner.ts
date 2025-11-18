import apiClient from './client';
import { IngresoScan, IngresoScanResponse, ScanResponse } from '@/interfaces/Scanner';

/**
 * Escanear código de barras (ingreso rápido)
 * POST /api/productos/ingreso-scan/
 */
export const ingresoScan = async (data: IngresoScan): Promise<IngresoScanResponse> => {
  const response = await apiClient.post<IngresoScanResponse>('/api/productos/ingreso-scan/', data);
  return response.data;
};

/**
 * Buscar producto por código
 * GET /api/scan/{codigo}/
 */
export const scanProducto = async (codigo: string): Promise<ScanResponse> => {
  const response = await apiClient.get<ScanResponse>(`/api/scan/${codigo}/`);
  return response.data;
};

