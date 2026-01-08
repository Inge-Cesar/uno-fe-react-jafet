import React from 'react';
import { Navigate } from 'react-router-dom';
import { usePermissions } from '../../hooks/usePermissions';
import { useAuth } from '../../app/providers/AuthProvider';

interface ProtectedRouteWithPermissionProps {
  children: React.ReactNode;
  /**
   * Código del permiso requerido para acceder a la ruta.
   * Puede ser un string único o un array de strings (requiere cualquiera de ellos).
   */
  permission?: string | string[];
  /**
   * Si es true, requiere TODOS los permisos especificados.
   * Si es false (default), requiere CUALQUIERA de los permisos.
   */
  requireAll?: boolean;
  /**
   * Ruta a la que redirigir si el usuario no tiene el permiso.
   * Por defecto redirige al dashboard.
   */
  redirectTo?: string;
}

/**
 * Componente que protege una ruta verificando tanto autenticación como permisos.
 * 
 * @example
 * <ProtectedRouteWithPermission permission="ver_usuarios">
 *   <UsuariosPage />
 * </ProtectedRouteWithPermission>
 * 
 * @example
 * <ProtectedRouteWithPermission permission={['ver_reservas', 'aprobar_reserva']}>
 *   <ReservasPage />
 * </ProtectedRouteWithPermission>
 */
export const ProtectedRouteWithPermission: React.FC<ProtectedRouteWithPermissionProps> = ({
  children,
  permission,
  requireAll = false,
  redirectTo = '/dashboard',
}) => {
  const { isAuthenticated, isLoading } = useAuth();
  const { hasPermission, hasAnyPermission, hasAllPermissions, permissionsLoaded } = usePermissions();

  // Esperar a que termine la carga de autenticación y permisos
  if (isLoading || !permissionsLoaded) {
    return <div>Cargando...</div>;
  }

  // Verificar autenticación
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Si no se especifica permiso, solo verifica autenticación
  if (!permission) {
    return <>{children}</>;
  }

  // Verificar permisos solo después de que estén cargados
  const hasAccess = Array.isArray(permission)
    ? requireAll
      ? hasAllPermissions(permission)
      : hasAnyPermission(permission)
    : hasPermission(permission);

  if (!hasAccess) {
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children}</>;
};

