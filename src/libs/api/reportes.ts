import apiClient from './client';
import { LotePorVencer, ReportePorVencerParams, ReportePorVencerResponse, ScanResult } from '@/interfaces/Reporte';

/**
 * Obtener lotes próximos a vencer
 * GET /api/reportes/por_vencer/
 */
export const obtenerLotesPorVencer = async (params?: ReportePorVencerParams): Promise<LotePorVencer[]> => {
  const response = await apiClient.get<ReportePorVencerResponse>('/api/reportes/por_vencer/', { params });
  // El backend devuelve { hoy, dias, items }, extraemos solo items
  return response.data.items || [];
};

/**
 * Buscar producto por código de barras
 * GET /api/scan/{codigo}/
 */
export const escanearCodigo = async (codigo: string): Promise<ScanResult> => {
  const response = await apiClient.get<ScanResult>(`/api/scan/${codigo}/`);
  return response.data;
};
