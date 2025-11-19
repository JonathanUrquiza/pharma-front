'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { User } from '@/interfaces/User';
import { AuthState } from '@/interfaces/AuthState';
import { LoginCredentials } from '@/interfaces/LoginCredentials';
import { RegisterCredentials } from '@/interfaces/RegisterCredentials';
import * as authApi from '@/libs/api/auth';

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  checkAuth: () => void;
}

// Crear el contexto
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider del contexto
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<AuthState>({
    user: null,
    accessToken: null,
    refreshToken: null,
    isAuthenticated: false,
    isLoading: true,
  });
    // Verificar autenticación al cargar la aplicación
  useEffect(() => {
    checkAuth();
  }, []);

  // Función para verificar si hay una sesión activa
  const checkAuth = () => {
    const userStr = localStorage.getItem('user');
    const accessToken = authApi.getAccessToken();
    const refreshToken = authApi.getRefreshToken();

    // Con sesiones Django, solo verificamos si hay usuario guardado
    // Con JWT, verificamos tokens
    if (userStr) {
      try {
        const user: User = JSON.parse(userStr);
        setState({
          user,
          accessToken: accessToken, // Puede ser null con sesiones Django
          refreshToken: refreshToken, // Puede ser null con sesiones Django
          isAuthenticated: true,
          isLoading: false,
        });
        return;
      } catch (error) {
        console.error('Error parseando usuario:', error);
      }
    }
    
    // Si hay tokens pero no usuario, también consideramos autenticado (JWT)
    if (accessToken && refreshToken) {
      setState({
        user: null,
        accessToken,
        refreshToken,
        isAuthenticated: true,
        isLoading: false,
      });
      return;
    }

    // No hay sesión activa
    setState({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
    });
  };

  // Función de login
  const login = async (credentials: LoginCredentials) => {
    try {
      setState((prev) => ({ ...prev, isLoading: true }));

      // Llamar al endpoint de login (sesión Django o JWT)
      const response = await authApi.login(credentials);

      // Validar que la respuesta tenga el formato esperado
      if (!response || !response.user) {
        throw new Error('Respuesta inválida del servidor');
      }

      // El backend devuelve el usuario directamente en la respuesta
      const user: User = {
        id: response.user.id || 0,
        username: response.user.username,
        email: response.user.email || '',
        first_name: response.user.first_name || '',
        last_name: response.user.last_name || '',
      };

      // Guardar usuario en localStorage
      localStorage.setItem('user', JSON.stringify(user));

      // Verificar si hay tokens JWT guardados (para compatibilidad)
      const accessToken = authApi.getAccessToken();
      const refreshToken = authApi.getRefreshToken();

      // Actualizar estado
      setState({
        user,
        accessToken: accessToken, // Puede ser null con sesiones Django
        refreshToken: refreshToken, // Puede ser null con sesiones Django
        isAuthenticated: true,
        isLoading: false,
      });

      // Redirigir al dashboard
      router.push('/dashboard');
    } catch (error) {
      console.error('Error en login del contexto:', error);
      setState({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: false,
      });
      throw error; // Propagar el error para mostrarlo en el formulario
    }
  };

  // Función de registro
  const register = async (credentials: RegisterCredentials) => {
    try {
      setState((prev) => ({ ...prev, isLoading: true }));

      // Llamar al endpoint de registro
      const response = await authApi.register(credentials);

      // El registro puede iniciar sesión automáticamente según la documentación
      // Guardar usuario en localStorage
      const user: User = {
        id: response.user.id,
        username: response.user.username,
        email: response.user.email || '',
        first_name: response.user.first_name || '',
        last_name: response.user.last_name || '',
      };

      localStorage.setItem('user', JSON.stringify(user));

      // Actualizar estado
      setState({
        user,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: true,
        isLoading: false,
      });

      // Redirigir al dashboard
      router.push('/dashboard');
    } catch (error) {
      setState((prev) => ({ ...prev, isLoading: false }));
      throw error; // Propagar el error para mostrarlo en el formulario
    }
  };

  // Función de logout
  const logout = async () => {
    try {
      // Llamar al endpoint de logout del backend
      await authApi.logout();
    } catch (error) {
      // Si falla el logout del backend, hacer logout local de todas formas
      console.error('Error en logout del backend:', error);
      authApi.logoutLocal();
    }
    
    // Limpiar estado
    setState({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
    });
    
    // Redirigir al login
    router.push('/login');
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        logout,
        register,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Hook personalizado para usar el contexto
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
}