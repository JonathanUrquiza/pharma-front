import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import * as authApi from "./auth";

// Conectar DIRECTAMENTE al backend (sin proxy de Next.js)
// Esto requiere que el backend tenga CORS configurado correctamente
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        "Content-Type": "application/json",
    },
    withCredentials: false, // No enviar cookies
});

// Interceptor para agregar el token de autenticación a todas las peticiones
apiClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        // No agregar token a los endpoints de autenticación
        const url = config.url || '';
        if (url.includes('/api/token/') || url.includes('/api/token/refresh/')) {
            return config;
        }
        
        const token = authApi.getAccessToken();
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
            // Log para debugging (solo en desarrollo)
            if (process.env.NODE_ENV === 'development') {
                console.log(`🔑 Token agregado a petición: ${url.substring(0, 50)}...`);
            }
        } else {
            // Log de advertencia si no hay token (solo en desarrollo)
            if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
                console.warn(`⚠️ No hay token disponible para: ${url}`);
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Interceptor para manejar errores de autenticación y refresh token
apiClient.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        // Si el error es 401 y no hemos intentado refrescar el token
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refresh = authApi.getRefreshToken();
                if (refresh) {
                    const response = await authApi.refreshToken(refresh);
                    // Guardar el nuevo access token, mantener el refresh token anterior
                    authApi.saveTokens(response.access, refresh);
                    
                    // Reintentar la petición original con el nuevo token
                    if (originalRequest.headers) {
                        originalRequest.headers.Authorization = `Bearer ${response.access}`;
                    }
                    return apiClient(originalRequest);
                }
            } catch (refreshError) {
                // Si el refresh falla, limpiar tokens y redirigir al login
                authApi.logout();
                if (typeof window !== 'undefined') {
                    window.location.href = '/login';
                }
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default apiClient;