import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import * as authApi from "./auth";

// Conectar DIRECTAMENTE al backend (sin proxy de Next.js)
// Esto requiere que el backend tenga CORS configurado correctamente
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// Log de la URL del backend (solo en desarrollo)
if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
    console.log(`🌐 Backend URL configurada: ${API_URL}`);
}

const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        "Content-Type": "application/json",
    },
    withCredentials: true, // Enviar cookies para sesiones Django
    timeout: 30000, // Timeout de 30 segundos (aumentado para Render que puede ser más lento)
});

// Interceptor para agregar el token de autenticación a todas las peticiones
apiClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        // Log de la petición (solo en desarrollo)
        if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
            const fullUrl = `${config.baseURL}${config.url}`;
            console.log(`📤 Petición: ${config.method?.toUpperCase()} ${fullUrl}`);
            if (config.data && (config.url?.includes('/login') || config.url?.includes('/register'))) {
                console.log('📦 Datos enviados:', { ...config.data, password: '***' });
            }
        }

        // No agregar token a los endpoints de autenticación
        const url = config.url || '';
        if (url.includes('/api/token/') || 
            url.includes('/api/token/refresh/') || 
            url.includes('/api/login/') || 
            url.includes('/api/logout/') ||
            url.includes('/api/register/')) {
            return config;
        }
        
        // Solo agregar token si existe (JWT)
        // Con sesiones Django no hay tokens, las cookies se envían automáticamente
        const token = authApi.getAccessToken();
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
            // Log para debugging (solo en desarrollo)
            if (process.env.NODE_ENV === 'development') {
                console.log(`🔑 Token JWT agregado a petición: ${url.substring(0, 50)}...`);
            }
        } else {
            // Con sesiones Django, no hay token pero las cookies se envían automáticamente
            // Solo log en desarrollo para debugging
            if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
                console.log(`🍪 Usando sesión Django (cookies) para: ${url.substring(0, 50)}...`);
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
    (response) => {
        // Log de respuesta exitosa (solo en desarrollo)
        if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
            const url = response.config.url || '';
            if (url.includes('/login') || url.includes('/register')) {
                console.log(`✅ Respuesta exitosa de ${url}:`, response.status, response.data);
            }
        }
        return response;
    },
    async (error: AxiosError) => {
        // Log de errores (solo en desarrollo)
        if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
            const url = error.config?.url || '';
            console.error(`❌ Error en petición ${url}:`, {
                status: error.response?.status,
                statusText: error.response?.statusText,
                data: error.response?.data,
                message: error.message,
                code: error.code,
            });
        }

        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        // No intentar refresh en endpoints de autenticación
        const url = originalRequest?.url || '';
        if (url.includes('/api/login/') || 
            url.includes('/api/register/') || 
            url.includes('/api/logout/') ||
            url.includes('/api/token/')) {
            return Promise.reject(error);
        }

        // Si el error es 401 y tenemos refresh token, intentar refrescar
        if (error.response?.status === 401 && !originalRequest?._retry) {
            const refresh = authApi.getRefreshToken();
            
            // Solo intentar refresh si tenemos refresh token (JWT)
            // Con sesiones Django no hay tokens, así que no intentamos refresh
            if (!refresh) {
                // Sin refresh token = sesión Django, redirigir al login directamente
                if (typeof window !== 'undefined') {
                    authApi.logoutLocal();
                    window.location.href = '/login';
                }
                return Promise.reject(error);
            }

            originalRequest._retry = true;

            try {
                const response = await authApi.refreshToken(refresh);
                // Guardar el nuevo access token, mantener el refresh token anterior
                authApi.saveTokens(response.access, refresh);
                
                // Reintentar la petición original con el nuevo token
                if (originalRequest.headers) {
                    originalRequest.headers.Authorization = `Bearer ${response.access}`;
                }
                return apiClient(originalRequest);
            } catch (refreshError) {
                // Si el refresh falla, limpiar tokens y redirigir al login
                authApi.logoutLocal();
                if (typeof window !== 'undefined') {
                    window.location.href = '/login';
                }
                return Promise.reject(refreshError);
            }
        }

        // Manejar errores de timeout específicamente
        if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
            console.error('⏱️ Timeout en petición:', url);
            return Promise.reject(new Error('La petición tardó demasiado. Verifica tu conexión o que el servidor esté disponible.'));
        }

        return Promise.reject(error);
    }
);

export default apiClient;