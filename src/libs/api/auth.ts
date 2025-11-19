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
   * Maneja errores y verifica que localStorage esté disponible
   */
  export const saveTokens = (access: string, refresh: string): void => {
    if (typeof window === 'undefined') {
      console.warn('Intento de guardar tokens en el servidor (SSR)');
      return;
    }
    try {
      localStorage.setItem('accessToken', access);
      localStorage.setItem('refreshToken', refresh);
      console.log('✅ Tokens guardados correctamente');
    } catch (error) {
      console.error('Error guardando tokens:', error);
      throw new Error('No se pudieron guardar los tokens');
    }
  };
  
  /**
   * Obtener token de acceso del localStorage
   * Maneja el caso cuando se ejecuta en el servidor (SSR)
   */
  export const getAccessToken = (): string | null => {
    if (typeof window === 'undefined') {
      return null;
    }
    try {
      return localStorage.getItem('accessToken');
    } catch (error) {
      console.error('Error obteniendo access token:', error);
      return null;
    }
  };
  
  /**
   * Obtener token de refresh del localStorage
   * Maneja el caso cuando se ejecuta en el servidor (SSR)
   */
  export const getRefreshToken = (): string | null => {
    if (typeof window === 'undefined') {
      return null;
    }
    try {
      return localStorage.getItem('refreshToken');
    } catch (error) {
      console.error('Error obteniendo refresh token:', error);
      return null;
    }
  };
  
  /**
   * Verificar si el usuario está autenticado
   */
  export const isAuthenticated = (): boolean => {
    const token = getAccessToken();
    return !!token;
  };

  /**
   * Verificar el estado del token (útil para debugging)
   */
  export const verifyTokenStatus = (): {
    hasAccessToken: boolean;
    hasRefreshToken: boolean;
    accessTokenLength: number;
    refreshTokenLength: number;
  } => {
    const accessToken = getAccessToken();
    const refreshToken = getRefreshToken();
    
    return {
      hasAccessToken: !!accessToken,
      hasRefreshToken: !!refreshToken,
      accessTokenLength: accessToken?.length || 0,
      refreshTokenLength: refreshToken?.length || 0,
    };
  };