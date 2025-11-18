import apiClient from './client';
import { Lote, LoteInput, MovimientoLoteInput } from '@/interfaces/Lote';

/**
 * Listar todos los lotes
 * GET /api/lotes/
 */
export const listarLotes = async (params?: { search?: string; ordering?: string }): Promise<Lote[]> => {
  const response = await apiClient.get<Lote[]>('/api/lotes/', { params });
  return response.data;
};

/**
 * Crear nuevo lote
 * POST /api/lotes/
 */
export const crearLote = async (data: LoteInput): Promise<Lote> => {
  const response = await apiClient.post<Lote>('/api/lotes/', data);
  return response.data;
};

/**
 * Obtener detalle de un lote
 * GET /api/lotes/{id}/
 */
export const obtenerLote = async (id: number): Promise<Lote> => {
  const response = await apiClient.get<Lote>(`/api/lotes/${id}/`);
  return response.data;
};

/**
 * Actualizar lote completo
 * PUT /api/lotes/{id}/
 */
export const actualizarLote = async (id: number, data: LoteInput): Promise<Lote> => {
  const response = await apiClient.put<Lote>(`/api/lotes/${id}/`, data);
  return response.data;
};

/**
 * Actualizar lote parcial
 * PATCH /api/lotes/{id}/
 */
export const actualizarLoteParcial = async (id: number, data: Partial<LoteInput>): Promise<Lote> => {
  const response = await apiClient.patch<Lote>(`/api/lotes/${id}/`, data);
  return response.data;
};

/**
 * Eliminar lote
 * DELETE /api/lotes/{id}/
 */
export const eliminarLote = async (id: number): Promise<void> => {
  await apiClient.delete(`/api/lotes/${id}/`);
};

/**
 * Ingreso de stock al lote
 * POST /api/lotes/{id}/ingreso/
 */
export const ingresoLote = async (id: number, data: MovimientoLoteInput): Promise<Lote> => {
  const response = await apiClient.post<Lote>(`/api/lotes/${id}/ingreso/`, data);
  return response.data;
};

/**
 * Egreso de stock del lote
 * POST /api/lotes/{id}/egreso/
 */
export const egresoLote = async (id: number, data: MovimientoLoteInput): Promise<Lote> => {
  const response = await apiClient.post<Lote>(`/api/lotes/${id}/egreso/`, data);
  return response.data;
};

/**
 * Ajuste manual de stock
 * POST /api/lotes/{id}/ajuste/
 */
export const ajusteLote = async (id: number, data: MovimientoLoteInput): Promise<Lote> => {
  const response = await apiClient.post<Lote>(`/api/lotes/${id}/ajuste/`, data);
  return response.data;
};
