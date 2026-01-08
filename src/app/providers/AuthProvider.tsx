import React, {
  createContext,
  useEffect,
  useState,
  useContext,
  type ReactNode,
  useCallback
} from 'react';
import { authService } from '../../services/auth/auth.service';
import type { LoginVariables } from '../../models/auth.types';
import type { GetMeResponse, Usuario } from '../../models/usuario.type';
import { useLazyQuery } from '@apollo/client/react';
import { GET_ME } from '../../graphql/queries/usuario.query';


interface AuthContextType {
  isAuthenticated: boolean;
  user: Usuario | null;
  isLoading: boolean;
  // refetchUser es útil para actualizar los datos del usuario desde otras partes de la app
  // (ej. después de editar el perfil).
  refetchUser: () => void;
  login: (credentials: LoginVariables) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Usuario | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [fetchUser, { loading: userLoading }] = useLazyQuery<GetMeResponse>(GET_ME);

  const loadUserWithPermissions = useCallback(async (userData: Usuario) => {
    // Los permisos ya vienen en userData.rol.permisos gracias a la actualización de la query
    setUser(userData);
  }, []);

  const verifyToken = useCallback(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      // Los callbacks se pasan aquí, al ejecutar la query.
      fetchUser()
        .then(async ({ data }) => {
          // Si la query se completa y devuelve los datos del usuario.
          if (data && data.me) {
            await loadUserWithPermissions(data.me);
            setIsAuthenticated(true);
          } else {
            // Si la query se completa pero no hay datos (token inválido), limpiamos la sesión.
            authService.logout();
            setUser(null);
            setIsAuthenticated(false);
          }
        })
        .catch((error: Error) => {
          // Ignoramos el 'AbortError' que es común en desarrollo con StrictMode
          // debido al doble montaje de componentes. No es un error real de la aplicación.
          if (error.name !== 'AbortError') {
            console.error('Error al verificar el token:', error);
          }
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, [fetchUser, loadUserWithPermissions]);

  useEffect(() => {
    verifyToken();
  }, [verifyToken]);

  const login = async (credentials: LoginVariables) => {
    const response = await authService.login(credentials);

    // Puede venir como response.login (por tu authService)
    const loginData = response.login;

    if (!loginData.success) {
      throw new Error(loginData.message || 'Error de inicio de sesión');
    }

    // 1) Si el backend devuelve el usuario en el login, lo usamos directo
    if (loginData.user) {
      await loadUserWithPermissions(loginData.user);
      setIsAuthenticated(true);
      return;
    }

    // 2) Si NO devuelve user, usamos GET_ME para poblar el contexto
    try {
      const { data } = await fetchUser();
      if (data && data.me) {
        await loadUserWithPermissions(data.me);
        setIsAuthenticated(true);
      } else {
        // Token malo o expirado
        authService.logout();
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch (error: any) {
      if (error?.name !== 'AbortError') {
        console.error('Error al obtener datos del usuario tras login:', error);
      }
      authService.logout();
      setUser(null);
      setIsAuthenticated(false);
    }
  };


  const logout = () => {
    authService.logout();
    setUser(null);
    setIsAuthenticated(false);
  };

  const refetchUser = useCallback(async () => {
    const { data } = await fetchUser();
    if (data && data.me) {
      await loadUserWithPermissions(data.me);
    }
  }, [fetchUser, loadUserWithPermissions]);

  const value = {
    isAuthenticated,
    user,
    isLoading: isLoading || userLoading,
    login,
    logout,
    refetchUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
