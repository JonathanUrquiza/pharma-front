import apiClient from './client';
import { Producto, ProductoInput, EgresoFefoInput, IngresoScanInput } from '@/interfaces/Producto';

/**
 * Listar todos los productos
 * GET /api/productos/
 */
export const listarProductos = async (params?: { search?: string; ordering?: string }): Promise<Producto[]> => {
  const response = await apiClient.get<Producto[]>('/api/productos/', { params });
  return response.data;
};

/**
 * Crear nuevo producto
 * POST /api/productos/
 */
export const crearProducto = async (data: ProductoInput): Promise<Producto> => {
  const response = await apiClient.post<Producto>('/api/productos/', data);
  return response.data;
};

/**
 * Obtener detalle de un producto
 * GET /api/productos/{id}/
 */
export const obtenerProducto = async (id: number): Promise<Producto> => {
  const response = await apiClient.get<Producto>(`/api/productos/${id}/`);
  return response.data;
};

/**
 * Actualizar producto completo
 * PUT /api/productos/{id}/
 */
export const actualizarProducto = async (id: number, data: ProductoInput): Promise<Producto> => {
  const response = await apiClient.put<Producto>(`/api/productos/${id}/`, data);
  return response.data;
};

/**
 * Actualizar producto parcial
 * PATCH /api/productos/{id}/
 */
export const actualizarProductoParcial = async (id: number, data: Partial<ProductoInput>): Promise<Producto> => {
  const response = await apiClient.patch<Producto>(`/api/productos/${id}/`, data);
  return response.data;
};

/**
 * Eliminar producto
 * DELETE /api/productos/{id}/
 */
export const eliminarProducto = async (id: number): Promise<void> => {
  await apiClient.delete(`/api/productos/${id}/`);
};

/**
 * Egreso FEFO - Vender/sacar stock automático
 * POST /api/productos/{id}/egreso-fefo/
 */
export const egresoFefo = async (id: number, data: EgresoFefoInput): Promise<Producto> => {
  const response = await apiClient.post<Producto>(`/api/productos/${id}/egreso-fefo/`, data);
  return response.data;
};

/**
 * Ingreso rápido con scan de código
 * POST /api/productos/ingreso-scan/
 */
export const ingresoScan = async (data: IngresoScanInput): Promise<Producto> => {
  const response = await apiClient.post<Producto>('/api/productos/ingreso-scan/', data);
  return response.data;
};
