import React from 'react';
import { usePermissions } from '../../hooks/usePermissions';
import { useAuth } from '../../app/providers/AuthProvider';

interface RequirePermissionProps {
  /**
   * Código del permiso requerido para mostrar el contenido.
   * Puede ser un string único o un array de strings (requiere cualquiera de ellos).
   */
  permission: string | string[];
  /**
   * Si es true, requiere TODOS los permisos especificados.
   * Si es false (default), requiere CUALQUIERA de los permisos.
   */
  requireAll?: boolean;
  /**
   * Contenido a mostrar si el usuario tiene el permiso.
   */
  children: React.ReactNode;
  /**
   * Contenido alternativo a mostrar si el usuario NO tiene el permiso.
   * Si no se especifica, no se muestra nada.
   */
  fallback?: React.ReactNode;
}

/**
 * Componente que muestra su contenido solo si el usuario tiene el permiso requerido.
 * 
 * @example
 * // Mostrar botón solo si tiene permiso de crear usuario
 * <RequirePermission permission="crear_usuario">
 *   <button>Crear Usuario</button>
 * </RequirePermission>
 * 
 * @example
 * // Mostrar contenido si tiene cualquiera de los permisos
 * <RequirePermission permission={['aprobar_reserva', 'rechazar_reserva']}>
 *   <div>Acciones de reserva</div>
 * </RequirePermission>
 * 
 * @example
 * // Requerir todos los permisos
 * <RequirePermission permission={['ver_reservas', 'editar_reserva']} requireAll>
 *   <div>Panel completo</div>
 * </RequirePermission>
 */
export const RequirePermission: React.FC<RequirePermissionProps> = ({
  permission,
  requireAll = false,
  children,
  fallback = null,
}) => {
  const { isLoading } = useAuth();
  const { hasPermission, hasAnyPermission, hasAllPermissions, permissionsLoaded } = usePermissions();

  // Si aún está cargando, no mostrar nada (o el fallback)
  if (isLoading || !permissionsLoaded) {
    return <>{fallback}</>;
  }

  const hasAccess = Array.isArray(permission)
    ? requireAll
      ? hasAllPermissions(permission)
      : hasAnyPermission(permission)
    : hasPermission(permission);

  return hasAccess ? <>{children}</> : <>{fallback}</>;
};

