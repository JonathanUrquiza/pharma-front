import apiClient from './client';
import { MovimientoStock, MovimientoFilters } from '@/interfaces/Movimiento';

/**
 * Listar todos los movimientos
 * GET /api/movimientos/
 */
export const listarMovimientos = async (filters?: MovimientoFilters): Promise<MovimientoStock[]> => {
  const response = await apiClient.get<MovimientoStock[]>('/api/movimientos/', { params: filters });
  return response.data;
};

/**
 * Obtener detalle de un movimiento
 * GET /api/movimientos/{id}/
 */
export const obtenerMovimiento = async (id: number): Promise<MovimientoStock> => {
  const response = await apiClient.get<MovimientoStock>(`/api/movimientos/${id}/`);
  return response.data;
};
