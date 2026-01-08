import { useMemo } from 'react';
import { useAuth } from '../app/providers/AuthProvider';

/**
 * Hook personalizado para verificar permisos del usuario actual.
 * 
 * @returns Objeto con funciones para verificar permisos
 */
export const usePermissions = () => {
  const { user, isLoading } = useAuth();

  // Obtener todos los códigos de permisos del usuario
  const userPermissions = useMemo(() => {
    // Si aún está cargando o no hay usuario, retornar Set vacío
    if (isLoading || !user) {
      return new Set<string>();
    }
    // Si hay usuario pero no hay permisos definidos aún, retornar Set vacío
    // (esto indica que aún están cargando)
    if (!user.rol?.permisos) {
      return new Set<string>();
    }
    return new Set(
      user.rol.permisos
        .filter(p => p && p.codename) // Filtrar nulos y sin codename
        .map(p => p.codename.toLowerCase())
    );
  }, [user, isLoading]);

  // Indicador de si los permisos están cargados
  // Los permisos están cargados cuando:
  // 1. No está cargando
  // 2. Hay un usuario
  // 3. El usuario tiene un rol con permisos definidos (puede ser array vacío, pero debe existir)
  const permissionsLoaded = !isLoading && !!user && user.rol !== undefined && user.rol.permisos !== undefined;

  /**
   * Verifica si el usuario tiene un permiso específico.
   * 
   * @param codigoPermiso - Código del permiso a verificar (ej: 'ver_usuarios', 'crear_reserva')
   * @returns true si el usuario tiene el permiso, false en caso contrario
   */
  const hasPermission = (codigoPermiso: string): boolean => {
    if (!codigoPermiso) return false;
    return userPermissions.has(codigoPermiso.toLowerCase());
  };

  /**
   * Verifica si el usuario tiene al menos uno de los permisos especificados.
   * Útil para casos donde se necesita cualquiera de varios permisos.
   * 
   * @param codigosPermisos - Array de códigos de permisos a verificar
   * @returns true si el usuario tiene al menos uno de los permisos
   */
  const hasAnyPermission = (codigosPermisos: string[]): boolean => {
    if (!codigosPermisos || codigosPermisos.length === 0) return false;
    return codigosPermisos.some(codigo => hasPermission(codigo));
  };

  /**
   * Verifica si el usuario tiene todos los permisos especificados.
   * Útil para casos donde se requieren múltiples permisos simultáneamente.
   * 
   * @param codigosPermisos - Array de códigos de permisos a verificar
   * @returns true si el usuario tiene todos los permisos
   */
  const hasAllPermissions = (codigosPermisos: string[]): boolean => {
    if (!codigosPermisos || codigosPermisos.length === 0) return false;
    return codigosPermisos.every(codigo => hasPermission(codigo));
  };

  /**
   * Verifica si el usuario es administrador.
   * Asume que el rol de administrador se llama 'admin' (case insensitive).
   * 
   * @returns true si el usuario es administrador
   */
  const isAdmin = (): boolean => {
    return user?.rol?.nombre?.toLowerCase() === 'admin';
  };

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    isAdmin,
    userPermissions: Array.from(userPermissions),
    permissionsLoaded, // Indica si los permisos ya están cargados
  };
};

