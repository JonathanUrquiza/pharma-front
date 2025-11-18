import apiClient from "./client";
import { LoginCredentials } from "@/interfaces/LoginCredentials";
import { LoginResponse } from "@/interfaces/LoginResponse";
import { RefreshResponse } from "@/interfaces/RefreshResponse";

export const login = async (credentials: LoginCredentials): Promise<LoginResponse> => {
    const response = await apiClient.post("/api/token/", credentials);
    return response.data;
};

export const refreshToken = async (refreshToken: string): Promise<RefreshResponse> => {
    const response = await apiClient.post("/api/token/refresh/", { refresh: refreshToken });
    return response.data;
};
/**
 * Logout - Cerrar sesión (limpiar tokens del localStorage)
 */
export const logout = (): void => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  };
  
  /**
   * Guardar tokens en localStorage
   */
  export const saveTokens = (access: string, refresh: string): void => {
    localStorage.setItem('accessToken', access);
    localStorage.setItem('refreshToken', refresh);
  };
  
  /**
   * Obtener token de acceso del localStorage
   */
  export const getAccessToken = (): string | null => {
    return localStorage.getItem('accessToken');
  };
  
  /**
   * Obtener token de refresh del localStorage
   */
  export const getRefreshToken = (): string | null => {
    return localStorage.getItem('refreshToken');
  };
  
  /**
   * Verificar si el usuario está autenticado
   */
  export const isAuthenticated = (): boolean => {
    const token = getAccessToken();
    return !!token;
  };