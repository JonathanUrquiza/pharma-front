'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { User } from '@/interfaces/User';
import { AuthState } from '@/interfaces/AuthState';
import { LoginCredentials } from '@/interfaces/LoginCredentials';
import * as authApi from '@/libs/api/auth';

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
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
    const accessToken = authApi.getAccessToken();
    const refreshToken = authApi.getRefreshToken();
    const userStr = localStorage.getItem('user');

    if (accessToken && refreshToken && userStr) {
      const user: User = JSON.parse(userStr);
      setState({
        user,
        accessToken,
        refreshToken,
        isAuthenticated: true,
        isLoading: false,
      });
    } else {
      setState({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  };

  // Función de login
  const login = async (credentials: LoginCredentials) => {
    try {
      setState((prev) => ({ ...prev, isLoading: true }));

      // Llamar al endpoint de login
      const response = await authApi.login(credentials);

      // Guardar tokens
      authApi.saveTokens(response.access, response.refresh);

      // Por ahora, crear un usuario básico
      // TODO: En el futuro, hacer una petición para obtener los datos del usuario
      const user: User = {
        id: 1,
        username: credentials.username,
        email: '',
        first_name: '',
        last_name: '',
      };

      // Guardar usuario en localStorage
      localStorage.setItem('user', JSON.stringify(user));

      // Actualizar estado
      setState({
        user,
        accessToken: response.access,
        refreshToken: response.refresh,
        isAuthenticated: true,
        isLoading: false,
      });

      // Redirigir al dashboard
      router.push('/dashboard');
    } catch (error) {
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

  // Función de logout
  const logout = () => {
    authApi.logout();
    setState({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
    });
    router.push('/login');
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        logout,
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