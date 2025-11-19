import apiClient from "./client";
import { LoginCredentials } from "@/interfaces/LoginCredentials";
import { LoginResponse } from "@/interfaces/LoginResponse";
import { LoginResponseSession } from "@/interfaces/LoginResponseSession";
import { RefreshResponse } from "@/interfaces/RefreshResponse";
import { RegisterCredentials } from "@/interfaces/RegisterCredentials";
import { RegisterResponse } from "@/interfaces/RegisterResponse";
import { LogoutResponse } from "@/interfaces/LogoutResponse";

/**
 * Login - Iniciar sesión con sesión Django
 * POST /api/login/
 * Si falla, intenta con JWT /api/token/
 */
export const login = async (credentials: LoginCredentials): Promise<LoginResponseSession> => {
    try {
        console.log('🔐 Intentando login con sesión Django:', { username: credentials.username });
        const response = await apiClient.post<LoginResponseSession>("/api/login/", credentials);
        console.log('✅ Login exitoso (sesión Django):', response.data);
        return response.data;
    } catch (error: any) {
        console.warn('⚠️ Login con sesión Django falló, intentando con JWT...', error.response?.status);
        
        // Si el endpoint /api/login/ no existe (404) o falla, intentar con JWT
        if (error.response?.status === 404 || error.code === 'ERR_NETWORK') {
            try {
                console.log('🔄 Intentando login con JWT...');
                const jwtResponse = await apiClient.post<LoginResponse>("/api/token/", credentials);
                console.log('✅ Login exitoso (JWT):', jwtResponse.data);
                
                // Convertir respuesta JWT a formato de sesión
                // Necesitamos obtener el usuario del token o hacer otra petición
                // Por ahora, creamos una respuesta compatible
                const sessionResponse: LoginResponseSession = {
                    success: true,
                    message: 'Login exitoso',
                    user: {
                        id: 0, // Se actualizará después
                        username: credentials.username,
                        email: '',
                        is_staff: false,
                        is_superuser: false,
                        first_name: '',
                        last_name: '',
                    },
                };
                
                // Guardar tokens JWT
                saveTokens(jwtResponse.data.access, jwtResponse.data.refresh);
                
                return sessionResponse;
            } catch (jwtError) {
                console.error('❌ Error en login JWT:', jwtError);
                throw jwtError;
            }
        }
        
        console.error('❌ Error en login:', error);
        throw error;
    }
};

/**
 * Login JWT - Iniciar sesión con JWT tokens (alternativa)
 * POST /api/token/
 */
export const loginJWT = async (credentials: LoginCredentials): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>("/api/token/", credentials);
    return response.data;
};

/**
 * Register - Registrar nuevo usuario
 * POST /api/register/
 */
export const register = async (credentials: RegisterCredentials): Promise<RegisterResponse> => {
    try {
        console.log('📝 Intentando registro con:', { username: credentials.username, email: credentials.email });
        const response = await apiClient.post<RegisterResponse>("/api/register/", credentials);
        console.log('✅ Registro exitoso:', response.data);
        return response.data;
    } catch (error) {
        console.error('❌ Error en registro:', error);
        throw error;
    }
};

/**
 * Refresh Token - Renovar token de acceso JWT
 * POST /api/token/refresh/
 */
export const refreshToken = async (refreshToken: string): Promise<RefreshResponse> => {
    const response = await apiClient.post<RefreshResponse>("/api/token/refresh/", { refresh: refreshToken });
    return response.data;
};
/**
 * Logout - Cerrar sesión en el backend
 * POST /api/logout/
 */
export const logout = async (): Promise<LogoutResponse> => {
    const response = await apiClient.post<LogoutResponse>("/api/logout/");
    // Limpiar tokens del localStorage después de logout exitoso
    clearLocalStorage();
    return response.data;
};

/**
 * Logout local - Solo limpiar tokens del localStorage (sin llamar al backend)
 */
export const logoutLocal = (): void => {
    clearLocalStorage();
};

/**
 * Limpiar datos de autenticación del localStorage
 */
const clearLocalStorage = (): void => {
    if (typeof window === 'undefined') {
        return;
    }
    try {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
    } catch (error) {
        console.error('Error limpiando localStorage:', error);
    }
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
   * Verifica tanto tokens JWT como sesiones Django (usuario en localStorage)
   */
  export const isAuthenticated = (): boolean => {
    if (typeof window === 'undefined') {
      return false;
    }
    
    // Verificar si hay usuario guardado (sesión Django)
    try {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        const user = JSON.parse(userStr);
        if (user && user.username) {
          return true; // Sesión Django activa
        }
      }
    } catch (error) {
      console.error('Error verificando usuario:', error);
    }
    
    // Verificar si hay tokens JWT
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